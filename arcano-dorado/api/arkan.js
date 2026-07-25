// =========================================================
// ARCANO DORADO — /api/arkan (bilingüe ES/EN)
// =========================================================
// Función de servidor de EJEMPLO (formato compatible con Vercel /
// Netlify Functions / Node + Express). Aquí es donde debe vivir tu
// clave de la API de Claude — NUNCA en el código del navegador.
//
// PASOS PARA ACTIVARLA:
//   1. Despliega este proyecto en un hosting que soporte funciones
//      serverless (Vercel, Netlify) o un pequeño servidor Node.
//   2. Crea la variable de entorno ANTHROPIC_API_KEY con tu clave
//      de https://console.anthropic.com/
//   3. `npm install @anthropic-ai/sdk` en el backend.
//   4. Sube este archivo y api/arkan-system-prompt.js tal cual a
//      /api/ (Vercel/Netlify los detectan automáticamente).
//
// El front-end (js/lectura.js) llama a POST /api/arkan con
// { idioma, pregunta, tirada, cartas, posiciones } y usa la respuesta
// { respuesta: "texto..." }. Si esta función no está desplegada, la
// web sigue funcionando con una lectura local de respaldo (ver
// localReading() en js/lectura.js).
// =========================================================

const Anthropic = require('@anthropic-ai/sdk');
const { ARKAN_SYSTEM_PROMPT_ES, ARKAN_SYSTEM_PROMPT_EN } = require('./arkan-system-prompt');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Señales orientativas de posible crisis emocional, en español e
// inglés. No son un diagnóstico ni una lista cerrada: son una red de
// seguridad mínima para que, ante estas señales, Arkan responda con
// cuidado humano en vez de con una lectura de cartas. Amplíala si lo
// necesitas.
const SEÑALES_CRISIS_ES = [
  'quiero morir', 'no quiero vivir', 'suicid', 'hacerme daño',
  'autolesion', 'autolesión', 'quitarme la vida', 'no aguanto más',
  'hacer daño a', 'matar a'
];
const CRISIS_SIGNALS_EN = [
  'want to die', "don't want to live", 'suicid', 'hurt myself',
  'self-harm', 'kill myself', "can't take it anymore", 'end my life',
  'hurt someone', 'kill someone'
];

function contieneSeñalDeCrisis(texto, idioma) {
  if (!texto) return false;
  const t = texto.toLowerCase();
  const lista = idioma === 'en' ? CRISIS_SIGNALS_EN : SEÑALES_CRISIS_ES;
  return lista.some(s => t.includes(s));
}

const CRISIS_RESPONSE_ES =
  'Antes de nada: lo que cuentas suena serio, y quiero que sepas que no estás solo/a con esto. ' +
  'No voy a hacer una lectura de cartas ahora mismo — prefiero que hables con alguien que pueda ' +
  'ayudarte de verdad. En España puedes llamar gratis al 024 (línea de atención a la conducta ' +
  'suicida) o al 112 si es urgente. Si estás en otro país, busca la línea de crisis local. ' +
  '¿Hay alguien cercano a quien puedas avisar ahora mismo?';

const CRISIS_RESPONSE_EN =
  "Before anything else: what you're describing sounds serious, and I want you to know you're not " +
  "alone with this. I'm not going to do a card reading right now — I'd rather you talk to someone " +
  "who can really help. In the US you can call or text 988 (Suicide & Crisis Lifeline); in the UK " +
  "and Ireland you can call Samaritans at 116 123; if you're elsewhere, please look up your local " +
  "crisis line, or call your local emergency number if it's urgent. Is there someone close to you " +
  "that you could reach out to right now?";

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido' });
    return;
  }

  try {
    const { idioma, pregunta, tirada, cartas, posiciones } = req.body;
    const lang = idioma === 'en' ? 'en' : 'es';

    // Red de seguridad: si el texto de la persona sugiere una crisis,
    // no generamos una lectura de tarot. Respondemos con cuidado.
    if (contieneSeñalDeCrisis(pregunta, lang)) {
      res.status(200).json({
        respuesta: lang === 'en' ? CRISIS_RESPONSE_EN : CRISIS_RESPONSE_ES,
      });
      return;
    }

    const cartasTexto = (cartas || [])
      .map((c, i) => {
        const pos = posiciones && posiciones[i] ? `${posiciones[i]}: ` : '';
        const label = lang === 'en' ? 'keyword' : 'palabra clave';
        return `${pos}${c.nombre} — ${label}: "${c.clave}"`;
      })
      .join('\n');

    const userPrompt = lang === 'en'
      ? `
Chosen spread: ${tirada}
Person's question: "${pregunta || 'general orientation'}"

Cards drawn:
${cartasTexto}

Write the reading for this person following your system rules.
`
      : `
Tirada elegida: ${tirada}
Pregunta de la persona: "${pregunta || 'orientación general'}"

Cartas obtenidas:
${cartasTexto}

Redacta la lectura para esta persona siguiendo tus reglas de sistema.
`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 900,
      system: lang === 'en' ? ARKAN_SYSTEM_PROMPT_EN : ARKAN_SYSTEM_PROMPT_ES,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const respuesta = message.content
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('\n');

    res.status(200).json({ respuesta });
  } catch (err) {
    console.error('Error en /api/arkan:', err);
    res.status(500).json({ error: 'No se pudo generar la lectura en este momento.' });
  }
};
