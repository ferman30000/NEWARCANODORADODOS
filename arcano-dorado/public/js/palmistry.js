// =========================================================
// ARCANO DORADO — Lectura de la Mano con IA (bilingüe ES/EN)
// =========================================================
// ESTADO ACTUAL: captura con validación geométrica REAL (MediaPipe
// Hand Landmarker, ver js/palmistry-quality.js) + lectura SIMULADA.
// No envía imágenes a ningún servidor todavía. Sirve para validar
// el flujo, el diseño, la calidad de captura y el tono de Arkan
// antes de conectar:
//   1) [HECHO] MediaPipe Hand Landmarker real (validación geométrica
//      en navegador: una sola mano, lateralidad, encuadre, rotación).
//   2) [PENDIENTE] POST /api/palm-reading (análisis con Claude Vision
//      en dos pasos: extracción de rasgos → redacción de Arkan), tal
//      como describe INSTRUCCIONES_CLAUDE_QUIROMANCIA.md.
// Las imágenes capturadas en esta demo solo existen en memoria del
// navegador (URL.createObjectURL) y se liberan al reiniciar, al
// repetir una foto, o si el archivo no puede cargarse.
// =========================================================

const PLANG = (typeof window !== 'undefined' && window.SITE_LANG === 'en') ? 'en' : 'es';

const PT = {
  es: {
    stepLabels: ['Consentimiento', 'Mano dominante', 'Palma izquierda', 'Palma derecha', 'Revisión', 'Lectura'],
    ageConsentRequired: 'Debes confirmar que eres mayor de 18 años y aceptar el tratamiento temporal de las imágenes para continuar.',
    chooseDominant: 'Indica tu mano dominante para continuar.',
    dominantLeft: 'Zurdo/a (mano dominante: izquierda)',
    dominantRight: 'Diestro/a (mano dominante: derecha)',
    captureLeftTitle: 'Fotografía tu palma izquierda',
    captureRightTitle: 'Fotografía tu palma derecha',
    hint: 'Recomendamos la cámara trasera del móvil: suele dar mejor nitidez que la frontal. Palma frontal hacia la cámara, dedos extendidos hacia arriba, muñeca visible, luz uniforme y fondo liso. La mano debería ocupar aproximadamente entre el 40% y el 80% del encuadre — ni muy lejos ni pegada al borde.',
    hintCameraNote: 'También puedes elegir una foto ya guardada en tu galería si lo prefieres.',
    takePhoto: 'Hacer foto / elegir imagen',
    retake: 'Repetir foto',
    continueBtn: 'Continuar',
    backBtn: 'Atrás',
    qualityOkSmall: 'Imagen recibida. Calidad suficiente para esta demostración.',
    qualityWarnSmall: 'La imagen es de baja resolución. En producción se pediría repetirla; aquí puedes continuar de todos modos.',
    qualityErrorNotImage: 'Ese archivo no parece una imagen. Prueba con otra foto.',
    checkingHand: 'Comprobando que se ve una mano completa…',
    handOk: 'Mano detectada correctamente: encuadre y lateralidad parecen adecuados.',
    noHandDetected: 'No distinguimos una mano con suficiente claridad en esta fotografía. Repítela con mejor luz y la palma bien visible.',
    multipleHands: 'Se detecta más de una mano en la fotografía. Coloca una sola mano dentro del marco.',
    wrongHand: 'El análisis automático cree que esta podría ser tu otra mano. ¿La fotografía es de la mano correcta?',
    confirmHandYes: 'Sí, es la mano correcta',
    confirmHandNo: 'No, quiero repetir la foto',
    handConfirmed: 'Mano confirmada por ti. Puedes continuar.',
    tilted: 'La mano está bastante girada dentro del encuadre. Puedes continuar, pero colócala más vertical para mejorar la lectura.',
    handClipped: 'Parte de la mano queda fuera del encuadre. Aleja un poco la cámara para que se vean todos los dedos y la muñeca.',
    handTooSmall: 'La mano ocupa muy poco espacio en la imagen. Acércate un poco más antes de repetir la foto.',
    lowConfidence: 'No estamos completamente seguros de la lateralidad de esta mano, pero la calidad general es aceptable.',
    mediapipeUnavailable: 'No se ha podido ejecutar la validación automática de la mano en este dispositivo o red. Se continúa con la comprobación básica de la imagen.',
    reviewTitle: 'Revisa tus dos fotografías',
    reviewNote: 'Si alguna no se ve nítida o completa, puedes repetirla antes de continuar.',
    left: 'Izquierda', right: 'Derecha',
    startReading: 'Ver mi lectura de muestra',
    analyzingTitle: 'Arkan está observando tus manos…',
    analyzingSteps: [
      'Comprobando geometría y proporciones…',
      'Localizando montes y forma de la mano…',
      'Observando las líneas de la Vida, la Cabeza y el Corazón…',
      'Comparando mano dominante y no dominante…',
      'Redactando tu lectura simbólica…'
    ],
    simBadge: 'Lectura de muestra — datos simulados, sin envío de imágenes',
    resultTitle: 'Tu lectura de la mano',
    handComparisonLabel: 'Comparación entre tus manos',
    limitationsLabel: 'Limitaciones de esta lectura',
    adviceLabel: 'Consejo de Arkan',
    disclaimer: 'Lectura simbólica y de entretenimiento; no es un diagnóstico médico ni psicológico, ni sustituye asesoramiento profesional. No predice muerte, enfermedad, embarazo, número de hijos, infidelidad ni fechas exactas.',
    restart: 'Hacer otra lectura',
    deletedNote: 'Las fotografías de esta demostración no se han enviado ni guardado en ningún servidor.',
  },
  en: {
    stepLabels: ['Consent', 'Dominant hand', 'Left palm', 'Right palm', 'Review', 'Reading'],
    ageConsentRequired: 'You must confirm you are 18+ and accept the temporary processing of images to continue.',
    chooseDominant: 'Tell us your dominant hand to continue.',
    dominantLeft: 'Left-handed (dominant hand: left)',
    dominantRight: 'Right-handed (dominant hand: right)',
    captureLeftTitle: 'Photograph your left palm',
    captureRightTitle: 'Photograph your right palm',
    hint: 'We recommend your phone\'s rear camera — it usually gives sharper detail than the front one. Palm facing the camera, fingers extended upward, wrist visible, even light, plain background. Your hand should fill roughly 40% to 80% of the frame — not too far away, not touching the edge.',
    hintCameraNote: 'You can also pick an existing photo from your gallery if you prefer.',
    takePhoto: 'Take photo / choose image',
    retake: 'Retake photo',
    continueBtn: 'Continue',
    backBtn: 'Back',
    qualityOkSmall: 'Image received. Good enough quality for this demo.',
    qualityWarnSmall: 'This image is low resolution. In production we would ask you to retake it; here you can continue anyway.',
    qualityErrorNotImage: "That file doesn't look like an image. Try another photo.",
    checkingHand: 'Checking that a full hand is visible…',
    handOk: 'Hand detected correctly: framing and handedness look right.',
    noHandDetected: "We can't clearly make out a hand in this photo. Retake it with better light and the palm fully visible.",
    multipleHands: 'More than one hand is visible in the photo. Place a single hand inside the frame.',
    wrongHand: 'The automatic check thinks this might be your other hand. Is this photo of the correct hand?',
    confirmHandYes: "Yes, it's the correct hand",
    confirmHandNo: 'No, let me retake the photo',
    handConfirmed: 'Hand confirmed by you. You can continue.',
    handClipped: "Part of the hand falls outside the frame. Move the camera back a bit so all fingers and the wrist are visible.",
    handTooSmall: 'The hand takes up very little of the image. Move a bit closer before retaking the photo.',
    tilted: 'The hand is fairly rotated within the frame. You can continue, but a more upright position will improve the reading.',
    lowConfidence: "We're not fully certain about this hand's laterality, but overall quality is acceptable.",
    mediapipeUnavailable: 'Automatic hand validation could not run on this device or network. Continuing with the basic image check instead.',
    reviewTitle: 'Review your two photos',
    reviewNote: "If either one isn't sharp or complete, you can retake it before continuing.",
    left: 'Left', right: 'Right',
    startReading: 'See my sample reading',
    analyzingTitle: 'Arkan is studying your hands…',
    analyzingSteps: [
      'Checking geometry and proportions…',
      'Locating the mounts and hand shape…',
      'Observing the Life, Head and Heart lines…',
      'Comparing your dominant and non-dominant hand…',
      'Writing your symbolic reading…'
    ],
    simBadge: 'Sample reading — simulated data, no images sent',
    resultTitle: 'Your palm reading',
    handComparisonLabel: 'Comparing your two hands',
    limitationsLabel: 'Limitations of this reading',
    adviceLabel: "Arkan's advice",
    disclaimer: 'Symbolic reading for entertainment purposes; not a medical or psychological diagnosis, and not a substitute for professional advice. It does not predict death, illness, pregnancy, number of children, infidelity, or exact dates.',
    restart: 'Do another reading',
    deletedNote: "This demo's photographs were never uploaded or stored on any server.",
  }
}[PLANG];

// ---------------------------------------------------------------
// Rasgos de demostración — redacción propia de Arcano Dorado,
// inspirada en la estructura del Método Quiromántico Arcano Dorado
// (data/palmistry-knowledge-base.json), NO en el texto de Wilson.
// En producción, estos textos los generaría /api/palm-reading a
// partir de lo que Claude Vision observe realmente en las fotos.
// ---------------------------------------------------------------
const DEMO_POOL = {
  es: {
    handShape: [
      { title: 'Forma de tu mano', text: 'Tu mano se aproxima a un tipo adaptable: ni puramente práctica ni puramente idealista. Sueles ajustarte bien a contextos distintos, combinando sentido común con sensibilidad.' },
      { title: 'Forma de tu mano', text: 'Tu mano muestra rasgos de una forma estructurada: proporciones firmes, dedos organizados. Tiendes a construir con método antes de improvisar.' },
    ],
    thumb: [
      { title: 'Pulgar y voluntad', text: 'El ángulo de tu pulgar sugiere apertura hacia lo nuevo y facilidad para negociar con los demás, sin perder un fondo de determinación propia.' },
      { title: 'Pulgar y voluntad', text: 'Tu pulgar muestra un ángulo más cerrado: avanzas con cautela, valoras antes de comprometerte, y una vez decides, sostienes el rumbo.' },
    ],
    mounts: [
      { title: 'Montes predominantes', text: 'Destacan los montes de Júpiter y Apolo: liderazgo natural y necesidad de expresión personal conviven en tu mano. Puede convenirte encontrar un espacio propio donde mostrar lo que haces.' },
      { title: 'Montes predominantes', text: 'Destacan Mercurio y Luna: comunicación ágil e imaginación activa. Tu mente conecta ideas con rapidez, y los espacios de calma alimentan tu creatividad.' },
    ],
    life: [
      { title: 'Línea de la Vida — ritmo e iniciativa', text: 'Tu línea de la Vida es amplia y curva: tu energía se expande cuando mantienes movimiento y propósito. Sueles recuperarte mejor con actividad que con quietud prolongada.' },
      { title: 'Línea de la Vida — ritmo e iniciativa', text: 'Tu línea de la Vida muestra continuidad: hay capacidad para sostener un hilo estable entre etapas distintas de tu vida, incluso cuando el entorno cambia.' },
    ],
    head: [
      { title: 'Línea de la Cabeza — forma de pensar', text: 'Tu línea de la Cabeza es larga: sueles profundizar antes de cerrar una conclusión, y valoras entender el conjunto antes que la parte.' },
      { title: 'Línea de la Cabeza — forma de pensar', text: 'Tu línea de la Cabeza aparece bifurcada: puedes sostener dos perspectivas a la vez y traducir ideas creativas en decisiones prácticas.' },
    ],
    heart: [
      { title: 'Línea del Corazón — mundo emocional', text: 'Tu línea del Corazón es larga: los vínculos significativos ocupan un lugar central en tu vida, y buscas continuidad más que intensidad pasajera.' },
      { title: 'Línea del Corazón — mundo emocional', text: 'Tu línea del Corazón nace alta: vives los afectos con presencia. La claridad emocional te ayudará a distinguir cercanía de posesión.' },
    ],
    comparison: [
      'Tu mano no dominante muestra una predisposición algo más reflexiva que la que expresas hoy con tu mano dominante, más orientada a la acción. No son "pasado" y "futuro": son dos capas de un mismo carácter, una interior y otra en curso.',
      'Ambas manos muestran una coherencia notable: lo que late como tendencia interior en tu mano no dominante ya se expresa con bastante fidelidad en tu mano dominante.',
    ],
    limitations: [
      'La línea del Destino no se distinguía con claridad suficiente en las fotografías de esta demostración, así que no se ha interpretado.',
      'Algunos signos menores (islas, cruces, bifurcaciones finas) requieren mayor resolución de imagen y quedan fuera de esta lectura de muestra.',
    ],
    advice: [
      'Deja que esta lectura sea una pregunta, no una respuesta cerrada. Observa qué resuena contigo esta semana y qué no — esa comparación dice más que cualquier línea de tu mano.',
      'Tómate lo que reconozcas y suelta lo que no. Tus manos muestran tendencias, no un destino fijo: la decisión sigue siendo tuya.',
    ],
    opening: 'Bienvenido/a. Esto es lo que observo en la forma general de tus manos y en tus tres líneas principales.',
  },
  en: {
    handShape: [
      { title: 'The shape of your hand', text: 'Your hand leans toward an adaptable type: neither purely practical nor purely idealistic. You tend to adjust well to different contexts, blending common sense with sensitivity.' },
      { title: 'The shape of your hand', text: 'Your hand shows structured traits: firm proportions, organized fingers. You tend to build methodically before improvising.' },
    ],
    thumb: [
      { title: 'Thumb and will', text: 'The angle of your thumb suggests openness to new things and ease negotiating with others, without losing a core of your own determination.' },
      { title: 'Thumb and will', text: 'Your thumb shows a more closed angle: you move forward cautiously, weigh things before committing, and once you decide, you hold the course.' },
    ],
    mounts: [
      { title: 'Predominant mounts', text: 'Jupiter and Apollo stand out: natural leadership and a need for personal expression coexist in your hand. Finding your own space to show what you do may serve you well.' },
      { title: 'Predominant mounts', text: 'Mercury and the Moon stand out: quick communication and active imagination. Your mind connects ideas fast, and quiet spaces feed your creativity.' },
    ],
    life: [
      { title: 'Life line — rhythm and initiative', text: 'Your Life line is wide and curved: your energy expands when you keep movement and purpose. You tend to recover better through activity than prolonged stillness.' },
      { title: 'Life line — rhythm and initiative', text: 'Your Life line shows continuity: there is capacity to hold a stable thread across different stages of your life, even as circumstances change.' },
    ],
    head: [
      { title: 'Head line — how you think', text: 'Your Head line is long: you tend to go deep before reaching a conclusion, and you value understanding the whole before the parts.' },
      { title: 'Head line — how you think', text: 'Your Head line appears forked: you can hold two perspectives at once and translate creative ideas into practical decisions.' },
    ],
    heart: [
      { title: 'Heart line — emotional world', text: 'Your Heart line is long: meaningful bonds hold a central place in your life, and you seek continuity more than passing intensity.' },
      { title: 'Heart line — emotional world', text: 'Your Heart line starts high: you live your affections with presence. Emotional clarity will help you tell closeness apart from possession.' },
    ],
    comparison: [
      'Your non-dominant hand shows a slightly more reflective predisposition than what you currently express through your dominant hand, which leans more toward action. These are not "past" and "future" — they are two layers of the same character, one inner and one in motion.',
      'Both hands show notable coherence: the tendency that lives quietly in your non-dominant hand is already expressed fairly faithfully in your dominant hand.',
    ],
    limitations: [
      "The Fate line wasn't clear enough in this demo's photographs, so it hasn't been interpreted.",
      'Some minor signs (islands, crosses, fine forks) need higher image resolution and are left out of this sample reading.',
    ],
    advice: [
      "Let this reading be a question, not a closed answer. Notice what resonates with you this week and what doesn't — that comparison says more than any line on your hand.",
      'Keep what you recognize and let go of what you don\'t. Your hands show tendencies, not a fixed destiny: the decision remains yours.',
    ],
    opening: "Welcome. Here's what I observe in the general shape of your hands and your three major lines.",
  }
}[PLANG];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ---------------------------------------------------------------
// Estado del flujo
// ---------------------------------------------------------------
const state = {
  step: 'consent', // consent -> dominant -> left -> right -> review -> analyzing -> result
  dominantHand: null,
  images: { left: null, right: null }, // { url, width, height, name }
};

const stepsEl = document.getElementById('palm-steps');
const stageEl = document.getElementById('palm-stage');

const STEP_ORDER = ['consent', 'dominant', 'left', 'right', 'review', 'result'];

function renderSteps() {
  const idx = STEP_ORDER.indexOf(state.step);
  stepsEl.innerHTML = PT.stepLabels.map((label, i) => {
    const cls = i < idx ? 'done' : (i === idx ? 'current' : '');
    return `<li class="${cls}"><span class="num">${i < idx ? '✓' : i + 1}</span>${label}</li>`;
  }).join('');
}

function goTo(step) {
  state.step = step;
  renderSteps();
  render();
  stageEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ---------------------------------------------------------------
// Validación local de la captura
// ---------------------------------------------------------------
// Paso 1: comprobación básica (¿es una imagen? ¿resolución mínima?).
// Paso 2: MediaPipe Hand Landmarker real (js/palmistry-quality.js):
//   una sola mano, lateralidad, encuadre completo, rotación.
// Si MediaPipe no puede cargarse (red o navegador), se degrada con
// aviso y se acepta la foto con solo el paso 1 ya superado.
// ---------------------------------------------------------------
let qualityModulePromise = null;
function getQualityModule() {
  if (!qualityModulePromise) qualityModulePromise = import('./palmistry-quality.js');
  return qualityModulePromise;
}

function loadImageBasics(file) {
  return new Promise((resolve) => {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      resolve({ ok: false, level: 'error', message: PT.qualityErrorNotImage });
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const okSize = img.width >= 480 && img.height >= 480;
      resolve({
        ok: true,
        level: okSize ? 'ok' : 'warn',
        message: okSize ? PT.qualityOkSmall : PT.qualityWarnSmall,
        url, width: img.width, height: img.height, name: file.name, imgEl: img,
      });
    };
    img.onerror = () => {
      // La imagen no ha podido decodificarse (archivo dañado, formato no
      // soportado…): liberamos la URL de objeto que ya no vamos a usar.
      URL.revokeObjectURL(url);
      resolve({ ok: false, level: 'error', message: PT.qualityErrorNotImage });
    };
    img.src = url;
  });
}

async function validateCaptureLocally(file, side, onProgress) {
  const basic = await loadImageBasics(file);
  if (!basic.ok) return basic;

  if (onProgress) onProgress(PT.checkingHand);

  try {
    const { analyzeHandImage } = await getQualityModule();
    const handResult = await analyzeHandImage(basic.imgEl, side, PT);
    if (!handResult.ok) {
      // La geometría no pasa: liberamos la imagen, no se acepta esta foto.
      URL.revokeObjectURL(basic.url);
      return { ok: false, level: handResult.level, message: handResult.message };
    }
    // Combinamos: nos quedamos con la imagen ya cargada y añadimos el
    // veredicto de MediaPipe (nivel más informativo que el básico).
    return {
      ...basic,
      level: handResult.level,
      message: handResult.message,
      handedness: handResult.detectedSide,
      handednessScore: handResult.handednessScore,
      mediapipeRan: handResult.ran,
      needsHandednessConfirm: !!handResult.needsHandednessConfirm,
    };
  } catch (err) {
    // Fallback total si algo inesperado ocurre en el módulo de calidad:
    // no bloqueamos la demo, seguimos con la validación básica.
    return basic;
  }
}

// ---------------------------------------------------------------
// Render de cada pantalla
// ---------------------------------------------------------------
function render() {
  if (state.step === 'consent') return renderConsent();
  if (state.step === 'dominant') return renderDominant();
  if (state.step === 'left') return renderCapture('left');
  if (state.step === 'right') return renderCapture('right');
  if (state.step === 'review') return renderReview();
  if (state.step === 'analyzing') return renderAnalyzing();
  if (state.step === 'result') return renderResult();
}

function renderConsent() {
  stageEl.innerHTML = `
    <h3>${PLANG === 'es' ? 'Antes de empezar' : 'Before we start'}</h3>
    <p style="color:var(--ivory-dim)">${PLANG === 'es'
      ? 'Vas a fotografiar tus dos palmas. Arkan interpretará la forma de tu mano, tus montes y tus tres líneas principales de forma simbólica, no médica ni predictiva.'
      : "You'll photograph both palms. Arkan will interpret your hand shape, mounts and three major lines symbolically — not medically or predictively."}</p>
    <div class="palm-consent-box">
      <input type="checkbox" id="chk-age">
      <label for="chk-age">${PLANG === 'es' ? 'Confirmo que soy mayor de 18 años.' : 'I confirm I am 18 or older.'}</label>
    </div>
    <div class="palm-consent-box">
      <input type="checkbox" id="chk-images">
      <label for="chk-images">${PLANG === 'es'
        ? 'Acepto el tratamiento temporal de mis fotografías únicamente para generar esta lectura. En esta demostración las imágenes no salen de mi navegador.'
        : 'I accept the temporary processing of my photos solely to generate this reading. In this demo the images never leave my browser.'}</label>
    </div>
    <p id="consent-error" style="color:#f3b8b8;font-size:0.85rem;display:none">${PT.ageConsentRequired}</p>
    <button class="btn solid" id="btn-consent-continue" style="margin-top:10px">${PT.continueBtn}</button>
  `;
  document.getElementById('btn-consent-continue').addEventListener('click', () => {
    const age = document.getElementById('chk-age').checked;
    const imgs = document.getElementById('chk-images').checked;
    if (!age || !imgs) {
      document.getElementById('consent-error').style.display = 'block';
      return;
    }
    goTo('dominant');
  });
}

function renderDominant() {
  stageEl.innerHTML = `
    <h3>${PT.chooseDominant}</h3>
    <div class="hand-choice">
      <button data-hand="left" class="${state.dominantHand === 'left' ? 'selected' : ''}">${PT.dominantLeft}</button>
      <button data-hand="right" class="${state.dominantHand === 'right' ? 'selected' : ''}">${PT.dominantRight}</button>
    </div>
    <button class="btn" id="btn-back" style="margin-top:16px">${PT.backBtn}</button>
    <button class="btn solid" id="btn-next" style="margin-top:16px" ${state.dominantHand ? '' : 'disabled'}>${PT.continueBtn}</button>
  `;
  stageEl.querySelectorAll('.hand-choice button').forEach(b => {
    b.addEventListener('click', () => {
      state.dominantHand = b.dataset.hand;
      renderDominant();
    });
  });
  document.getElementById('btn-back').addEventListener('click', () => goTo('consent'));
  document.getElementById('btn-next').addEventListener('click', () => {
    if (state.dominantHand) goTo('left');
  });
}

function renderCapture(side, transientError) {
  const title = side === 'left' ? PT.captureLeftTitle : PT.captureRightTitle;
  const img = state.images[side];
  const msgToShow = transientError
    ? `<div class="quality-msg error">${transientError}</div>`
    : (img && !img.needsHandednessConfirm ? `<div class="quality-msg ${img.level}">${img.message}</div>` : '');
  stageEl.innerHTML = `
    <h3>${title}</h3>
    <p class="capture-hint">${PT.hint}</p>
    <p class="capture-hint" style="opacity:0.75">${PT.hintCameraNote}</p>
    <div class="capture-zone ${img ? 'has-image' : ''}" id="capture-zone">
      ${img
        ? `<img class="preview" src="${img.url}" alt="">`
        : `<svg class="hand-silhouette" viewBox="0 0 64 64" fill="none" stroke="var(--gold-dim)" stroke-width="2">
             <path d="M20 58V30c0-3 2-5 5-5s5 2 5 5v-4c0-3 2-5 5-5s5 2 5 5v3c0-3 2-5 5-5s5 2 5 5v18c0 8-6 14-14 14h-6c-6 0-10-4-10-10Z"/>
             <path d="M20 34v-16c0-3 2-5 5-5s5 2 5 5"/>
           </svg>
           <span class="capture-hint">${PLANG === 'es' ? 'Aún no hay foto' : 'No photo yet'}</span>`
      }
    </div>
    <input type="file" accept="image/*" capture="environment" id="file-input" style="display:none">
    <div class="capture-actions" style="margin-top:14px">
      <button class="btn solid" id="btn-take">${img ? PT.retake : PT.takePhoto}</button>
    </div>
    <div id="quality-msg">${msgToShow}</div>
    ${img && img.ok && img.needsHandednessConfirm ? `
      <div class="palm-consent-box" id="handedness-confirm">
        <div>
          <p style="margin:0 0 10px">${img.message}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn solid" id="btn-confirm-yes">${PT.confirmHandYes}</button>
            <button class="btn" id="btn-confirm-no">${PT.confirmHandNo}</button>
          </div>
        </div>
      </div>
    ` : ''}
    <div style="margin-top:20px;display:flex;gap:10px">
      <button class="btn" id="btn-back">${PT.backBtn}</button>
      <button class="btn solid" id="btn-next" ${img && img.ok && !img.needsHandednessConfirm ? '' : 'disabled'}>${PT.continueBtn}</button>
    </div>
  `;
  const fileInput = document.getElementById('file-input');
  document.getElementById('btn-take').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    // Aviso inmediato de progreso: la primera vez, MediaPipe tarda unos
    // segundos en descargar el modelo (~ pocos MB) y el WASM.
    document.getElementById('quality-msg').innerHTML =
      `<div class="quality-msg warn">${PT.checkingHand}</div>`;
    document.getElementById('btn-take').disabled = true;
    const result = await validateCaptureLocally(file, side, (msg) => {
      const el = document.getElementById('quality-msg');
      if (el) el.innerHTML = `<div class="quality-msg warn">${msg}</div>`;
    });
    if (!result.ok) {
      renderCapture(side, result.message);
      return;
    }
    // Libera inmediatamente la fotografía anterior de este lado (si la
    // había) antes de sustituirla — no hace falta esperar a "Hacer otra
    // lectura" para no acumular URLs de objeto sin usar en memoria.
    const previous = state.images[side];
    if (previous && previous.url) URL.revokeObjectURL(previous.url);
    state.images[side] = result;
    renderCapture(side);
  });
  const confirmYes = document.getElementById('btn-confirm-yes');
  const confirmNo = document.getElementById('btn-confirm-no');
  if (confirmYes) {
    confirmYes.addEventListener('click', () => {
      // El usuario confirma que la mano es la correcta pese al aviso
      // automático: dejamos de pedir confirmación, lo marcamos como
      // confirmado por el usuario y sustituimos el mensaje por uno que
      // refleje el estado real, en vez de dejar visible la pregunta ya
      // resuelta.
      const current = state.images[side];
      current.needsHandednessConfirm = false;
      current.handednessConfirmedByUser = true;
      current.level = 'ok';
      current.message = PT.handConfirmed;
      renderCapture(side);
    });
  }
  if (confirmNo) {
    confirmNo.addEventListener('click', () => {
      // El usuario dice que no es la mano correcta: descartamos la foto
      // y liberamos su memoria, para que repita la captura.
      const current = state.images[side];
      if (current && current.url) URL.revokeObjectURL(current.url);
      state.images[side] = null;
      renderCapture(side);
    });
  }
  document.getElementById('btn-back').addEventListener('click', () => goTo(side === 'left' ? 'dominant' : 'left'));
  document.getElementById('btn-next').addEventListener('click', () => {
    if (state.images[side] && state.images[side].ok && !state.images[side].needsHandednessConfirm) {
      goTo(side === 'left' ? 'right' : 'review');
    }
  });
}

function renderReview() {
  const L = state.images.left, R = state.images.right;
  stageEl.innerHTML = `
    <h3>${PT.reviewTitle}</h3>
    <p style="color:var(--ivory-dim)">${PT.reviewNote}</p>
    <div class="palm-review-grid">
      <figure>
        <img src="${L.url}" alt="">
        <figcaption>${PT.left} <button class="btn" data-side="left">${PT.retake}</button></figcaption>
      </figure>
      <figure>
        <img src="${R.url}" alt="">
        <figcaption>${PT.right} <button class="btn" data-side="right">${PT.retake}</button></figcaption>
      </figure>
    </div>
    <div style="display:flex;gap:10px">
      <button class="btn" id="btn-back">${PT.backBtn}</button>
      <button class="btn solid" id="btn-start">${PT.startReading}</button>
    </div>
  `;
  stageEl.querySelectorAll('[data-side]').forEach(b => {
    b.addEventListener('click', () => goTo(b.dataset.side));
  });
  document.getElementById('btn-back').addEventListener('click', () => goTo('right'));
  document.getElementById('btn-start').addEventListener('click', () => {
    state.step = 'analyzing';
    renderSteps();
    renderAnalyzing();
    runSimulatedAnalysis();
  });
}

function renderAnalyzing() {
  stageEl.innerHTML = `
    <div class="palm-analyzing">
      <div class="compass" style="width:54px;height:54px"></div>
      <h3>${PT.analyzingTitle}</h3>
      <div class="step-line" id="analyzing-line"></div>
    </div>
  `;
}

function runSimulatedAnalysis() {
  const lineEl = document.getElementById('analyzing-line');
  let i = 0;
  const iv = setInterval(() => {
    if (lineEl) lineEl.textContent = PT.analyzingSteps[i];
    i++;
    if (i >= PT.analyzingSteps.length) {
      clearInterval(iv);
      setTimeout(() => goTo('result'), 500);
    }
  }, 700);
}

function buildSimulatedReading() {
  return {
    opening: DEMO_POOL.opening,
    themes: [pick(DEMO_POOL.handShape), pick(DEMO_POOL.thumb), pick(DEMO_POOL.mounts)],
    lines: [pick(DEMO_POOL.life), pick(DEMO_POOL.head), pick(DEMO_POOL.heart)],
    comparison: pick(DEMO_POOL.comparison),
    limitations: DEMO_POOL.limitations,
    advice: pick(DEMO_POOL.advice),
  };
}

function renderResult() {
  const r = buildSimulatedReading();
  const cards = [...r.themes, ...r.lines].map(t => `
    <div class="theme-card"><h4>${t.title}</h4><p>${t.text}</p></div>
  `).join('');
  stageEl.innerHTML = `
    <span class="sim-badge">${PT.simBadge}</span>
    <h3>${PT.resultTitle}</h3>
    <div class="palm-result">
      <p class="opening">${r.opening}</p>
      ${cards}
      <div class="theme-card">
        <h4>${PT.handComparisonLabel}</h4>
        <p>${r.comparison}</p>
      </div>
      <div class="limitations">
        <strong>${PT.limitationsLabel}</strong>
        <ul>${r.limitations.map(l => `<li>${l}</li>`).join('')}</ul>
      </div>
      <div class="arkan-advice">
        <strong>${PT.adviceLabel}:</strong> ${r.advice}
      </div>
      <p class="disclaimer">${PT.disclaimer}</p>
      <p class="disclaimer">${PT.deletedNote}</p>
      <button class="btn solid" id="btn-restart" style="align-self:flex-start">${PT.restart}</button>
    </div>
  `;
  document.getElementById('btn-restart').addEventListener('click', () => {
    Object.values(state.images).forEach(img => img && img.url && URL.revokeObjectURL(img.url));
    state.step = 'consent';
    state.dominantHand = null;
    state.images = { left: null, right: null };
    goTo('consent');
  });
}

renderSteps();
render();
