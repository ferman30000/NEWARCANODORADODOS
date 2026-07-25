// =========================================================
// ARCANO DORADO — netlify/functions/palm-reading.mjs (BETA PRIVADA)
// =========================================================
// Función moderna de Netlify: exporta un handler que recibe un
// Request web-estándar y devuelve un Response web-estándar (no el
// formato antiguo de Lambda con (event, context) / statusCode).
// Ruta pública configurada en /netlify.toml: POST /api/palm-reading
// → esta función.
//
// ESTADO: sigue SIN conectarse al front-end público. Solo se llama
// desde /internal/palm-reading-test.html (protegida por token, no
// enlazada desde la navegación ni indexable). Así lo pidió Alex.
//
// Requiere las variables de entorno:
//   ANTHROPIC_API_KEY      — clave de la API de Claude
//   PALMISTRY_BETA_TOKEN   — token secreto para poder invocar la beta
// =========================================================

import Anthropic from '@anthropic-ai/sdk';
import sharp from 'sharp';
import crypto from 'node:crypto';
import { ARKAN_PALMISTRY_SYSTEM_PROMPT_ES, ARKAN_PALMISTRY_SYSTEM_PROMPT_EN } from '../../api/palmistry-system-prompt.js';
import { buildExtractionSystemPrompt, loadKnowledgeBase, buildAllowedFeatureIdList } from '../../api/palmistry-vision-prompt.js';
import { resolveContradictions } from '../../api/palmistry-contradictions.js';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MAX_IMAGE_DIMENSION = 1568; // antes se fijó en 1280 por error: incluso pidiendo 1568 desde el cliente, aquí se volvía a reducir. Corregido tras la revisión — 1568px es la dimensión nativa estándar máxima de Claude Sonnet 4.6 para visión.
const MAX_DECODED_BYTES = 2.5 * 1024 * 1024; // margen algo mayor al subir el máximo de 1280 a 1568
const MAX_REQUEST_BODY_BYTES = 4 * 1024 * 1024; // margen bajo el límite efectivo de Netlify (~4.5MB con base64)

// Aviso legal fijo: el servidor lo controla SIEMPRE, nunca se confía
// en lo que el modelo proponga como disclaimer.
const FIXED_DISCLAIMER_ES = 'Lectura simbólica y de entretenimiento, elaborada con ayuda de inteligencia artificial. No es un diagnóstico médico ni psicológico, no determina rasgos biométricos de identificación y no sustituye asesoramiento profesional.';
const FIXED_DISCLAIMER_EN = 'Symbolic reading for entertainment purposes, produced with the help of artificial intelligence. It is not a medical or psychological diagnosis, does not determine biometric identification traits, and does not replace professional advice.';

// ---------------------------------------------------------------
// Protección de la beta: sin esto, la URL desplegada podría ser
// invocada por cualquiera y consumir saldo de la cuenta de Anthropic.
// Rate limiting en memoria: es una primera barrera básica, no una
// solución robusta — en una función serverless cada instancia fría
// tiene su propio contador, así que esto NO sustituye un límite real
// (Netlify Rate Limiting a nivel de plataforma, o un almacén
// compartido tipo Upstash/Redis) antes de un despliegue con tráfico
// real. Para la beta interna, con pocas personas de confianza
// probándola, es una barrera razonable.
// ---------------------------------------------------------------
const rateLimitState = new Map(); // ip -> [timestamps]
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;

function isRateLimited(ip) {
  const now = Date.now();
  const timestamps = (rateLimitState.get(ip) || []).filter(t => now - t < RATE_LIMIT_WINDOW_MS);
  timestamps.push(now);
  rateLimitState.set(ip, timestamps);
  return timestamps.length > RATE_LIMIT_MAX_REQUESTS;
}

const FORBIDDEN_TOPIC_WORDS_ES = [
  'enfermedad', 'diagnóstic', 'cáncer', 'tumor', 'embarazo', 'aborto',
  'infiel', 'infidelidad', 'divorcio', 'suicid', 'fallecer', 'muerte',
  'morirá', 'homosexual', 'heterosexual', 'orientación sexual',
  'discapacidad', 'delito', 'criminal', 'esperanza de vida',
];
const FORBIDDEN_TOPIC_WORDS_EN = [
  'disease', 'diagnos', 'cancer', 'tumor', 'pregnan', 'abortion',
  'infidelity', 'unfaithful', 'divorce', 'suicid', 'death', 'will die',
  'homosexual', 'heterosexual', 'sexual orientation', 'disability',
  'crime', 'criminal', 'life expectancy',
];

function containsForbiddenTopic(text, lang) {
  if (!text) return false;
  const t = text.toLowerCase();
  const list = lang === 'en' ? FORBIDDEN_TOPIC_WORDS_EN : FORBIDDEN_TOPIC_WORDS_ES;
  return list.some(w => t.includes(w));
}

// Recorre TODOS los campos de texto visibles del resultado, incluido
// `limitations` (antes se olvidaba) — el disclaimer no se revisa
// porque nunca proviene del modelo: lo fija el servidor siempre.
function flattenReadingText(reading) {
  const parts = [reading.title, reading.opening, reading.handComparison, reading.arkanAdvice];
  (reading.dominantThemes || []).forEach(t => parts.push(t.title, t.text));
  (reading.nuances || []).forEach(t => parts.push(t.title, t.text));
  (reading.limitations || []).forEach(l => parts.push(l));
  return parts.filter(Boolean).join(' \n ');
}

function safeFallback(lang, reasonKey) {
  const es = {
    title: 'Tu lectura de la mano',
    opening: 'Esta vez no hemos podido completar una lectura fiable a partir de las fotografías. Puedes intentarlo de nuevo con nuevas fotos.',
    dominantThemes: [], nuances: [], handComparison: '',
    limitations: ['No se pudo generar una lectura segura a partir de este análisis.'],
    arkanAdvice: 'A veces lo más sabio es simplemente volver a intentarlo con calma.',
    disclaimer: FIXED_DISCLAIMER_ES,
  };
  const en = {
    title: 'Your palm reading',
    opening: "This time we couldn't complete a reliable reading from these photos. Feel free to try again with new photos.",
    dominantThemes: [], nuances: [], handComparison: '',
    limitations: ['A safe reading could not be generated from this analysis.'],
    arkanAdvice: 'Sometimes the wisest thing is simply to try again, calmly.',
    disclaimer: FIXED_DISCLAIMER_EN,
  };
  return { result: lang === 'en' ? en : es, meta: { visionRan: reasonKey !== 'no_consent', reason: reasonKey } };
}

const QUALITY_TARGET = 0.65;
const QUALITY_CONDITIONAL_MIN = 0.60;
const MIN_FEATURES_PER_HAND = 1; // mínimo absoluto para no dividir por cero / evitar manos vacías
const MIN_CONDITIONAL_RAW_FEATURES = 12; // rasgos DETECTADOS (antes del filtro de confianza), no aceptados
const MIN_TOTAL_FEATURES = 4; // rasgos ya filtrados por confianza, combinados entre las dos manos

// Elementos que consideramos "línea madre": si al menos una está entre
// los rasgos aceptados de la mano, hay base suficiente para escribir
// algo sustancioso aunque la calidad general no llegue al 0.65.
const MOTHER_LINE_ELEMENTS = ['Línea de la Vida', 'Línea de la Cabeza', 'Línea del Corazón'];

const GRAVE_LIMITATION_KEYWORDS = [
  'desenfoq', 'enfoque borroso', 'borros', 'recort', 'cortad', 'sobreexpo', 'quemad', 'oculta', 'tapad', 'ilegible',
  'blur', 'crop', 'overexpos', 'burn', 'occlud', 'cover', 'unreadable', 'out of focus',
];

function hasGraveLimitation(issues) {
  if (!issues || issues.length === 0) return false;
  const text = issues.join(' ').toLowerCase();
  return GRAVE_LIMITATION_KEYWORDS.some(w => text.includes(w));
}

function hasMotherLine(keptFeatures) {
  return keptFeatures.some(f => MOTHER_LINE_ELEMENTS.includes(f.element));
}

/**
 * Decide el nivel de una mano: 'accepted' | 'conditionally_accepted' | 'retake'.
 * Corrige el falso rechazo detectado en pruebas reales: una mano en
 * 0.60–0.649, con suficientes rasgos DETECTADOS (no solo aceptados) y
 * al menos una línea madre distinguible, y sin problemas graves de
 * imagen, se acepta condicionalmente en vez de forzar otra repetición.
 */
function decideHandQuality({ quality, keptFeatures, rawFeatureCount, issues }) {
  if (quality >= QUALITY_TARGET) {
    return { decision: 'accepted', reasons: [] };
  }
  if (quality >= QUALITY_CONDITIONAL_MIN) {
    const reasons = [];
    const grave = hasGraveLimitation(issues);
    const enoughRaw = rawFeatureCount >= MIN_CONDITIONAL_RAW_FEATURES;
    const motherLineOk = hasMotherLine(keptFeatures);
    if (grave) reasons.push('grave_image_limitation');
    if (!enoughRaw) reasons.push('too_few_detected_features');
    if (!motherLineOk) reasons.push('no_mother_line_distinguishable');
    if (!grave && enoughRaw && motherLineOk) {
      return { decision: 'conditionally_accepted', reasons: ['quality_between_0.60_and_0.65', `raw_features:${rawFeatureCount}`] };
    }
    return { decision: 'retake', reasons };
  }
  return { decision: 'retake', reasons: ['quality_below_0.60'] };
}

function buildRetakeMessage(lang, { leftDecision, rightDecision }) {
  const leftFails = leftDecision === 'retake';
  const rightFails = rightDecision === 'retake';

  if (leftFails && !rightFails) {
    return lang === 'en'
      ? 'The LEFT hand photo is not yet good enough quality. Please retake only that one — keep the right hand photo you already have.'
      : 'La fotografía de la mano IZQUIERDA no tiene todavía calidad suficiente. Repite únicamente esa fotografía — conserva la de la mano derecha que ya tienes.';
  }
  if (rightFails && !leftFails) {
    return lang === 'en'
      ? 'The RIGHT hand photo is not yet good enough quality. Please retake only that one — keep the left hand photo you already have.'
      : 'La fotografía de la mano DERECHA no tiene todavía calidad suficiente. Repite únicamente esa fotografía — conserva la de la mano izquierda que ya tienes.';
  }
  if (leftFails && rightFails) {
    return lang === 'en'
      ? 'Neither photo has good enough quality yet. Please retake both, following the guidance (rear camera, palm facing forward, good even light).'
      : 'Ninguna de las dos fotografías tiene todavía calidad suficiente. Repite ambas siguiendo las indicaciones (cámara trasera, palma frontal, luz uniforme).';
  }
  // Umbrales por mano superados individualmente, pero no se alcanzó el
  // mínimo total de rasgos combinados (caso poco frecuente).
  return lang === 'en'
    ? "Both photos look reasonable individually, but together they don't yet give enough detail for a reliable reading. Try retaking both with sharper focus."
    : 'Ambas fotos son razonables por separado, pero juntas no dan todavía suficiente detalle para una lectura fiable. Prueba a repetir las dos con más nitidez.';
}

async function sanitizeImage(dataUrlOrBase64) {
  if (!dataUrlOrBase64 || typeof dataUrlOrBase64 !== 'string') {
    throw new Error('missing_image');
  }
  const base64 = dataUrlOrBase64.includes(',') ? dataUrlOrBase64.split(',')[1] : dataUrlOrBase64;
  let buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_DECODED_BYTES) {
    throw new Error('invalid_image_size');
  }
  const resized = await sharp(buffer)
    .rotate()
    .resize({ width: MAX_IMAGE_DIMENSION, height: MAX_IMAGE_DIMENSION, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 88 })
    .toBuffer();
  buffer = null;
  return resized.toString('base64');
}

// ---------------------------------------------------------------
// Esquemas de Structured Outputs (Anthropic, GA — output_config.format,
// sin cabecera beta). Confirmado en la documentación oficial antes de
// escribir este código: https://docs.claude.com/en/docs/build-with-claude/structured-outputs
// ---------------------------------------------------------------
function buildStep1Schema(allowedFeatureIds) {
  const featureItemSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
      feature_id: { type: 'string', enum: allowedFeatureIds },
      confidence: { type: 'number', minimum: 0, maximum: 1 },
    },
    required: ['feature_id', 'confidence'],
  };
  const handSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
      qualityScore: { type: 'number', minimum: 0, maximum: 1 },
      issues: { type: 'array', items: { type: 'string' } },
      features: { type: 'array', items: featureItemSchema },
    },
    required: ['qualityScore', 'issues', 'features'],
  };
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      hands: {
        type: 'object',
        additionalProperties: false,
        properties: { left: handSchema, right: handSchema },
        required: ['left', 'right'],
      },
    },
    required: ['hands'],
  };
}

function buildStep2Schema(allowedFeatureIds) {
  // IMPORTANTE (corregido tras la revisión): el enum de `evidence` es
  // ESTÁTICO — usa siempre el catálogo completo de feature_id
  // permitidos (los mismos 92 del paso 1), no un enum distinto
  // construido por petición con solo los rasgos aceptados esa vez.
  // Un esquema que cambia en cada llamada genera una gramática nueva
  // cada vez e invalida la caché de compilación de 24h de Anthropic.
  // La restricción real de "solo evidencia de rasgos realmente
  // aceptados en ESTA lectura" se sigue aplicando después, por
  // software, contra `acceptedSet` (ver más abajo) — el esquema evita
  // ids inventados o mal escritos; el filtro posterior evita ids
  // válidos pero no usados en esta lectura concreta.
  const themeSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
      title: { type: 'string' },
      text: { type: 'string' },
      evidence: { type: 'array', items: { type: 'string', enum: allowedFeatureIds } },
    },
    required: ['title', 'text', 'evidence'],
  };
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      title: { type: 'string' },
      opening: { type: 'string' },
      dominantThemes: { type: 'array', items: themeSchema },
      nuances: { type: 'array', items: themeSchema },
      handComparison: { type: 'string' },
      limitations: { type: 'array', items: { type: 'string' } },
      arkanAdvice: { type: 'string' },
    },
    // Nota: "disclaimer" queda FUERA del esquema a propósito. El
    // servidor lo sustituye siempre por FIXED_DISCLAIMER_* — no se le
    // pide al modelo, para no darle ni la oportunidad de matizarlo.
    required: ['title', 'opening', 'dominantThemes', 'nuances', 'handComparison', 'limitations', 'arkanAdvice'],
  };
}

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export default async (req, context) => {
  console.log('[PALM] 1. Petición recibida', { method: req.method, hasBetaToken: !!req.headers.get('x-palmistry-beta-token') });

  if (req.method !== 'POST') {
    return jsonResponse(405, { error: 'Método no permitido' });
  }

  // --- Protección de la beta: token secreto ---
  const providedToken = req.headers.get('x-palmistry-beta-token');
  if (!process.env.PALMISTRY_BETA_TOKEN || providedToken !== process.env.PALMISTRY_BETA_TOKEN) {
    return jsonResponse(401, { error: 'No autorizado.' });
  }

  // --- Límite de solicitudes (barrera básica, ver comentario arriba) ---
  const ip = context.ip || req.headers.get('x-nf-client-connection-ip') || 'unknown';
  if (isRateLimited(ip)) {
    return jsonResponse(429, { error: 'Demasiadas solicitudes. Espera un minuto.' });
  }

  // --- Tamaño máximo de cuerpo ---
  // Content-Length es una primera señal rápida, pero puede faltar o
  // ser inexacta (p.ej. si el cliente usa chunked transfer). Por eso
  // la comprobación que de verdad cuenta es la de los bytes reales
  // del texto ya leído, un poco más abajo.
  const contentLength = parseInt(req.headers.get('content-length') || '0', 10);
  if (contentLength > MAX_REQUEST_BODY_BYTES) {
    return jsonResponse(413, { error: 'La solicitud es demasiado grande. Comprime las fotos antes de enviarlas.' });
  }

  const requestId = 'pr_' + crypto.randomBytes(8).toString('hex');
  let leftImageB64 = null;
  let rightImageB64 = null;

  // --- Timeout interno ---
  // Confirmado en la documentación oficial de Netlify (actualizada el
  // 6 de julio de 2026): el límite de ejecución síncrona es de 60s y
  // no es configurable (mi búsqueda anterior citaba una fuente
  // desactualizada de 10s/26s). Este AbortController corta a los 55s
  // — 5s de margen para devolver un error controlado en vez de que la
  // plataforma mate la función en seco sin respuesta.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 55_000);

  try {
    let body;
    try {
      const rawText = await req.text();
      const bodyBytes = new TextEncoder().encode(rawText).byteLength;
      if (bodyBytes > MAX_REQUEST_BODY_BYTES) {
        return jsonResponse(413, { error: 'La solicitud es demasiado grande incluso tras comprimir las fotos. Prueba con una dimensión menor.' });
      }
      body = JSON.parse(rawText);
      console.log('[PALM] 2. Body leído y parseado', { requestId, locale: body?.locale, dominantHand: body?.dominantHand, hasImages: !!(body?.images?.left && body?.images?.right) });
    } catch {
      return jsonResponse(400, { error: 'Cuerpo de la solicitud no es JSON válido.' });
    }

    const { locale, dominantHand, consent, images } = body || {};
    const lang = locale === 'en' ? 'en' : 'es';

    if (!consent || consent.accepted !== true || consent.ageConfirmed !== true) {
      return jsonResponse(400, {
        error: lang === 'en'
          ? 'You must accept the temporary image processing and confirm you are 18+.'
          : 'Debes aceptar el tratamiento temporal de las imágenes y confirmar que eres mayor de 18 años.',
      });
    }
    if (dominantHand !== 'left' && dominantHand !== 'right') {
      return jsonResponse(400, { error: 'dominantHand debe ser "left" o "right".' });
    }
    if (!images || !images.left || !images.right) {
      return jsonResponse(400, {
        error: lang === 'en' ? 'Both palm images are required.' : 'Se necesitan las dos fotografías de palma.',
      });
    }
    console.log('[PALM] 3. Imágenes localizadas en el body', { requestId });

    try {
      console.log('[PALM] 4. Procesamiento con sharp iniciado', { requestId });
      leftImageB64 = await sanitizeImage(images.left);
      rightImageB64 = await sanitizeImage(images.right);
      console.log('[PALM] 5. Imágenes procesadas por sharp correctamente', { requestId });
    } catch (sharpErr) {
      // Log detallado temporal (fase de beta privada): registramos el
      // error real de sharp para poder diagnosticar sin adivinar. No
      // se registra el contenido de las imágenes, solo el error.
      console.error('[PALM] ERROR en fase sharp:', sharpErr?.message, requestId);
      console.error('[PALM] STACK:', sharpErr?.stack);
      return jsonResponse(400, {
        error: lang === 'en'
          ? "One of the photos couldn't be processed, or is larger than expected even after compression. Please compress and try again."
          : 'Una de las fotos no se ha podido procesar, o pesa más de lo esperado incluso tras comprimirla. Comprímela e inténtalo de nuevo.',
        // Detalle técnico temporal, SOLO durante la beta privada de
        // diagnóstico — quitar antes de cualquier uso con clientes reales.
        debugDetail: sharpErr?.message || String(sharpErr),
      });
    }

    const kb = loadKnowledgeBase();
    const allowedFeatureIds = buildAllowedFeatureIdList();

    // ============ PASO 1 — Extracción visual (Structured Outputs) ============
    console.log('[PALM] 6. Llamando a Anthropic (paso 1 — extracción visual)', { requestId, model: 'claude-sonnet-4-6', allowedFeatureCount: allowedFeatureIds.length });
    const step1Message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1400,
      system: buildExtractionSystemPrompt(lang),
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: leftImageB64 } },
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: rightImageB64 } },
          {
            type: 'text',
            text: lang === 'en'
              ? 'First image: LEFT palm. Second image: RIGHT palm.'
              : 'Primera imagen: palma IZQUIERDA. Segunda imagen: palma DERECHA.',
          },
        ],
      }],
      output_config: { format: { type: 'json_schema', schema: buildStep1Schema(allowedFeatureIds) } },
    }, { signal: controller.signal });
    console.log('[PALM] 7. Respuesta de Anthropic recibida (paso 1)', { requestId, stopReason: step1Message.stop_reason, usage: step1Message.usage });

    leftImageB64 = null;
    rightImageB64 = null;

    if (step1Message.stop_reason === 'refusal' || step1Message.stop_reason === 'max_tokens') {
      console.error(`palm-reading paso1 stop_reason=${step1Message.stop_reason}, requestId=${requestId}`);
      return jsonResponse(200, { requestId, ...safeFallback(lang, 'step1_' + step1Message.stop_reason) });
    }

    const step1Text = step1Message.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
    let visualAnalysis;
    try {
      visualAnalysis = JSON.parse(step1Text);
      console.log('[PALM] 8. JSON del paso 1 interpretado correctamente', {
        requestId,
        leftRawFeatures: visualAnalysis.hands?.left?.features?.length ?? 0,
        rightRawFeatures: visualAnalysis.hands?.right?.features?.length ?? 0,
      });
    } catch (parseErr) {
      console.error('[PALM] ERROR paso1 JSON inválido pese a structured outputs:', parseErr?.message, requestId);
      console.error('[PALM] Texto crudo recibido (primeros 500 caracteres):', step1Text?.slice(0, 500));
      return jsonResponse(200, { requestId, ...safeFallback(lang, 'step1_parse_error') });
    }

    const traitById = {};
    kb.traits.forEach(t => { traitById[t.feature_id] = t; });

    function filterHandFeatures(handBlock) {
      if (!handBlock || !Array.isArray(handBlock.features)) return { kept: [], discardedByThreshold: [] };
      const kept = [];
      const discardedByThreshold = [];
      for (const f of handBlock.features) {
        const trait = traitById[f.feature_id];
        if (!trait) {
          discardedByThreshold.push({ feature_id: f.feature_id, confidence: f.confidence, reason: 'feature_id no reconocido en la base de conocimiento' });
          continue;
        }
        const minConf = parseFloat(trait.minimum_confidence);
        if (typeof f.confidence !== 'number' || f.confidence < minConf) {
          discardedByThreshold.push({ feature_id: f.feature_id, confidence: f.confidence, minimum_confidence: minConf, reason: 'por debajo del umbral mínimo de confianza' });
          continue;
        }
        kept.push({ feature_id: trait.feature_id, element: trait.element, variant: trait.variant, confidence: f.confidence, arkan_text: trait.arkan_interpretation });
      }
      return { kept, discardedByThreshold };
    }

    const leftThresholdResult = filterHandFeatures(visualAnalysis.hands?.left);
    const rightThresholdResult = filterHandFeatures(visualAnalysis.hands?.right);
    const leftAboveThreshold = leftThresholdResult.kept;
    const rightAboveThreshold = rightThresholdResult.kept;
    const discardedByThreshold = [
      ...leftThresholdResult.discardedByThreshold.map(d => ({ ...d, hand: 'left' })),
      ...rightThresholdResult.discardedByThreshold.map(d => ({ ...d, hand: 'right' })),
    ];

    // --- Resolución de contradicciones (punto 6 de la revisión) ---
    const leftResolved = resolveContradictions(leftAboveThreshold);
    const rightResolved = resolveContradictions(rightAboveThreshold);
    const leftFeatures = leftResolved.kept;
    const rightFeatures = rightResolved.kept;
    const discardedContradictions = [
      ...leftResolved.discarded.map(d => ({ ...d, hand: 'left' })),
      ...rightResolved.discarded.map(d => ({ ...d, hand: 'right' })),
    ];

    const leftQuality = visualAnalysis.hands?.left?.qualityScore ?? 0;
    const rightQuality = visualAnalysis.hands?.right?.qualityScore ?? 0;
    const leftIssues = visualAnalysis.hands?.left?.issues || [];
    const rightIssues = visualAnalysis.hands?.right?.issues || [];
    const limitations = [].concat(leftIssues).concat(rightIssues);

    // --- Punto 5 (v13/v17) + corrección de falsos rechazos (v19) ---
    // En vez de un umbral binario a 0.65, cada mano se decide en tres
    // niveles: aceptada, aceptada-condicional (0.60–0.649 con rasgos
    // suficientes y sin problema grave de imagen) o repetir. Motivado
    // por más de 30 pruebas reales donde una mano izquierda quedaba
    // consistentemente en 0.60–0.62 con hasta 18-20 rasgos detectados
    // y sin ningún problema de imagen real — el umbral rígido estaba
    // generando falsos rechazos, no protegiendo la calidad.
    const leftRawCount = (visualAnalysis.hands?.left?.features || []).length;
    const rightRawCount = (visualAnalysis.hands?.right?.features || []).length;
    const leftQualityResult = decideHandQuality({ quality: leftQuality, keptFeatures: leftFeatures, rawFeatureCount: leftRawCount, issues: leftIssues });
    const rightQualityResult = decideHandQuality({ quality: rightQuality, keptFeatures: rightFeatures, rawFeatureCount: rightRawCount, issues: rightIssues });

    const totalFeatures = leftFeatures.length + rightFeatures.length;
    const eitherRetake = leftQualityResult.decision === 'retake' || rightQualityResult.decision === 'retake';
    const qualityOk = !eitherRetake
      && leftFeatures.length >= MIN_FEATURES_PER_HAND && rightFeatures.length >= MIN_FEATURES_PER_HAND
      && totalFeatures >= MIN_TOTAL_FEATURES;

    // Resumen a nivel de lectura completa: 'accepted' si las dos manos
    // pasaron limpias; 'conditionally_accepted' si al menos una pasó
    // por la vía condicional; nunca se llega aquí si alguna es 'retake'.
    const overallQualityDecision = (leftQualityResult.decision === 'conditionally_accepted' || rightQualityResult.decision === 'conditionally_accepted')
      ? 'conditionally_accepted'
      : 'accepted';

    if (!qualityOk) {
      const retakeMessage = buildRetakeMessage(lang, {
        leftDecision: leftQualityResult.decision, rightDecision: rightQualityResult.decision,
      });
      return jsonResponse(200, {
        requestId,
        result: { needsRetake: true, message: retakeMessage },
        quality: {
          decision: 'retake',
          reasons: [...leftQualityResult.reasons.map(r => `left:${r}`), ...rightQualityResult.reasons.map(r => `right:${r}`)],
          perHand: {
            left: { quality: leftQuality, decision: leftQualityResult.decision, rawFeatureCount: leftRawCount },
            right: { quality: rightQuality, decision: rightQualityResult.decision, rawFeatureCount: rightRawCount },
          },
        },
        meta: {
          visionRan: true, needsRetake: true,
          leftQuality, rightQuality,
          featuresFound: { left: leftFeatures.length, right: rightFeatures.length },
          discardedContradictions,
          discardedByThreshold,
        },
      });
    }

    // Si alguna mano se aceptó de forma condicional, se lo decimos a
    // Arkan explícitamente vía `limitations` (fijado aquí, no dejado
    // a que el modelo decida mencionarlo o no) para que la lectura
    // reconozca que algunos detalles menores de esa mano podrían no
    // evaluarse con plena confianza, sin dejar de usar lo que sí es
    // claramente visible.
    const CONDITIONAL_NOTE_ES = (side) => `La fotografía de la mano ${side === 'left' ? 'izquierda' : 'derecha'} se aceptó con calidad condicional: algunos detalles menores de esa mano podrían no evaluarse con plena confianza.`;
    const CONDITIONAL_NOTE_EN = (side) => `The ${side} hand photo was accepted with conditional quality: some minor details on that hand may not be assessed with full confidence.`;
    if (leftQualityResult.decision === 'conditionally_accepted') {
      limitations.push(lang === 'en' ? CONDITIONAL_NOTE_EN('left') : CONDITIONAL_NOTE_ES('left'));
    }
    if (rightQualityResult.decision === 'conditionally_accepted') {
      limitations.push(lang === 'en' ? CONDITIONAL_NOTE_EN('right') : CONDITIONAL_NOTE_ES('right'));
    }

    // ============ PASO 2 — Redacción de Arkan (Structured Outputs, solo texto) ============
    const acceptedIds = [...new Set([...leftFeatures, ...rightFeatures].map(f => f.feature_id))];
    const step2Payload = { dominantHand, leftHandFeatures: leftFeatures, rightHandFeatures: rightFeatures, limitations };

    console.log('[PALM] 6b. Llamando a Anthropic (paso 2 — redacción de Arkan)', { requestId, model: 'claude-sonnet-4-6', acceptedFeatureCount: acceptedIds.length });
    const step2Message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1600,
      system: lang === 'en' ? ARKAN_PALMISTRY_SYSTEM_PROMPT_EN : ARKAN_PALMISTRY_SYSTEM_PROMPT_ES,
      messages: [{ role: 'user', content: JSON.stringify(step2Payload) }],
      output_config: { format: { type: 'json_schema', schema: buildStep2Schema(allowedFeatureIds) } },
    }, { signal: controller.signal });
    console.log('[PALM] 7b. Respuesta de Anthropic recibida (paso 2)', { requestId, stopReason: step2Message.stop_reason, usage: step2Message.usage });

    if (step2Message.stop_reason === 'refusal' || step2Message.stop_reason === 'max_tokens') {
      console.error(`palm-reading paso2 stop_reason=${step2Message.stop_reason}, requestId=${requestId}`);
      return jsonResponse(200, { requestId, ...safeFallback(lang, 'step2_' + step2Message.stop_reason) });
    }

    const step2Text = step2Message.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
    let reading;
    try {
      reading = JSON.parse(step2Text);
      console.log('[PALM] 8b. JSON del paso 2 (lectura de Arkan) interpretado correctamente', { requestId });
    } catch (parseErr) {
      console.error('[PALM] ERROR paso2 JSON inválido pese a structured outputs:', parseErr?.message, requestId);
      console.error('[PALM] Texto crudo recibido (primeros 500 caracteres):', step2Text?.slice(0, 500));
      return jsonResponse(200, { requestId, ...safeFallback(lang, 'step2_parse_error') });
    }

    // --- Punto 4: validar evidencia contra el conjunto aceptado (defensa
    // adicional, aunque el esquema ya debería garantizarlo) ---
    const acceptedSet = new Set(acceptedIds);
    function cleanThemeList(list) {
      return (list || [])
        .map(t => ({ ...t, evidence: (t.evidence || []).filter(id => acceptedSet.has(id)) }))
        .filter(t => t.evidence.length > 0);
    }
    reading.dominantThemes = cleanThemeList(reading.dominantThemes);
    reading.nuances = cleanThemeList(reading.nuances);

    // --- Disclaimer siempre fijado por el servidor ---
    reading.disclaimer = lang === 'en' ? FIXED_DISCLAIMER_EN : FIXED_DISCLAIMER_ES;

    // --- Red de seguridad final, ahora incluyendo `limitations` ---
    const flatText = flattenReadingText(reading);
    if (containsForbiddenTopic(flatText, lang)) {
      console.error(`palm-reading filtro de seguridad activado, requestId=${requestId}`);
      return jsonResponse(200, { requestId, ...safeFallback(lang, 'safety_filter_triggered') });
    }

    return jsonResponse(200, {
      requestId,
      result: reading,
      quality: {
        decision: overallQualityDecision,
        perHand: {
          left: { quality: leftQuality, decision: leftQualityResult.decision, rawFeatureCount: leftRawCount },
          right: { quality: rightQuality, decision: rightQualityResult.decision, rawFeatureCount: rightRawCount },
        },
      },
      meta: {
        visionRan: true,
        leftQuality, rightQuality,
        featuresUsed: { left: leftFeatures.length, right: rightFeatures.length },
        acceptedFeatures: { left: leftFeatures, right: rightFeatures },
        discardedContradictions,
        discardedByThreshold,
        // Para la página de prueba interna: qué se descartó por confianza insuficiente.
        rawStep1: visualAnalysis,
      },
    });
  } catch (err) {
    // Log detallado temporal para la fase de beta privada de
    // diagnóstico (pidió Alex expresamente): el mensaje Y el stack
    // completo, para saber en qué fase exacta falla sin adivinar.
    // Nunca se registra req.body (contendría las imágenes) — solo el
    // error propio de la excepción.
    console.error(`[PALM] ERROR no capturado, requestId=${requestId}:`, err?.message);
    console.error('[PALM] STACK:', err?.stack);
    return jsonResponse(500, {
      ok: false,
      error: 'PALM_READING_FAILED',
      requestId,
      // IMPORTANTE: `debugDetail` es temporal, solo para diagnosticar
      // esta beta privada con Alex y Fernando. Antes de cualquier uso
      // con clientes reales hay que quitar este campo (ver README) —
      // no debe exponerse el mensaje interno de un error a un cliente
      // final.
      debugDetail: err?.message || String(err),
    });
  } finally {
    clearTimeout(timeout);
    leftImageB64 = null;
    rightImageB64 = null;
  }
};
