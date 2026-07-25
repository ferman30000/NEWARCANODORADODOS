// =========================================================
// ARCANO DORADO — Validación geométrica real con MediaPipe
// =========================================================
// Módulo ES independiente (se importa dinámicamente desde
// palmistry.js con `await import('./palmistry-quality.js')`, así
// que funciona aunque palmistry.js se cargue como script clásico).
//
// Usa el paquete oficial @mediapipe/tasks-vision servido por CDN.
// No requiere `npm install` ni descargar nada en el servidor: el
// WASM y el modelo .task los descarga el NAVEGADOR DEL USUARIO la
// primera vez que visita la página (y los cachea).
//
// Fuente oficial: https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js
//
// Lo que SÍ hace este módulo (según lo acordado):
//   - Detecta si hay una mano y si hay más de una.
//   - Da la lateralidad (izquierda/derecha) que reporta el modelo.
//   - Comprueba que los 21 puntos caben dentro del encuadre.
//   - Estima si la mano está razonablemente frontal (rotación).
// Lo que NO hace (y no debe fingir hacer):
//   - No detecta las líneas de la palma. Eso queda para la Fase 2
//     con Claude Vision sobre la imagen ya validada aquí.
// =========================================================

const TASKS_VISION_VERSION = '0.10.0';
const WASM_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${TASKS_VISION_VERSION}/wasm`;
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

let landmarkerPromise = null;

async function getLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const { HandLandmarker, FilesetResolver } = await import(
        `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${TASKS_VISION_VERSION}`
      );
      const vision = await FilesetResolver.forVisionTasks(WASM_BASE);
      return HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL },
        runningMode: 'IMAGE',
        numHands: 2, // hasta 2, para poder avisar si hay más de una mano en el encuadre
      });
    })();
  }
  return landmarkerPromise;
}

function boundingBoxOf(landmarks) {
  let minX = 1, maxX = 0, minY = 1, maxY = 0;
  for (const p of landmarks) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, maxX, minY, maxY, width: maxX - minX, height: maxY - minY };
}

function estimateTiltDeg(landmarks) {
  // Vector muñeca (0) -> base del dedo corazón (9), comparado con la
  // vertical. OJO: esto mide cuánto está GIRADA la mano dentro del
  // plano de la fotografía (rotación en X/Y), no si la palma está
  // inclinada hacia delante/atrás respecto a la cámara — para eso
  // haría falta usar la coordenada z (profundidad relativa a la
  // muñeca) que también devuelve MediaPipe, y queda fuera de esta
  // primera versión. El mensaje al usuario debe hablar de "mano
  // girada en el encuadre", nunca de "paralela a la cámara".
  const wrist = landmarks[0];
  const middleMcp = landmarks[9];
  const dx = middleMcp.x - wrist.x;
  const dy = middleMcp.y - wrist.y;
  return Math.atan2(dx, -dy) * (180 / Math.PI);
}

/**
 * Analiza una imagen ya cargada (<img>) y devuelve un veredicto de
 * calidad geométrica orientado al usuario. `expectedSide` es 'left'
 * o 'right' (la mano que el usuario dijo estar fotografiando).
 */
export async function analyzeHandImage(imgEl, expectedSide, messages) {
  let landmarker;
  try {
    landmarker = await getLandmarker();
  } catch (err) {
    // Si el CDN de MediaPipe no está accesible (red bloqueada, adblock,
    // navegador muy antiguo…), no bloqueamos al usuario: degradamos con
    // aviso y dejamos pasar la foto con la validación básica ya hecha
    // antes en validateCaptureLocally().
    return { ran: false, ok: true, level: 'warn', message: messages.mediapipeUnavailable };
  }

  let result;
  try {
    result = landmarker.detect(imgEl);
  } catch (err) {
    return { ran: false, ok: true, level: 'warn', message: messages.mediapipeUnavailable };
  }

  const hands = result && result.landmarks ? result.landmarks : [];

  if (hands.length === 0) {
    return { ran: true, ok: false, level: 'error', message: messages.noHandDetected };
  }
  if (hands.length > 1) {
    return { ran: true, ok: false, level: 'error', message: messages.multipleHands };
  }

  const landmarks = hands[0];
  const handedness = result.handednesses[0][0]; // { categoryName: 'Left'|'Right', score }
  const bbox = boundingBoxOf(landmarks);
  const tilt = estimateTiltDeg(landmarks);

  // Nota importante sobre lateralidad: MediaPipe asume que la imagen viene
  // de una cámara frontal (efecto espejo). Con la cámara trasera del móvil
  // fotografiando la propia palma, la etiqueta puede venir invertida según
  // cómo se sostenga el teléfono. Por eso el aviso de "mano equivocada" se
  // formula como posibilidad, no como hecho, igual que en el resto del
  // método (nunca afirmamos más de lo que el dato permite).
  const detectedSide = handedness.categoryName === 'Left' ? 'left' : 'right';
  const handednessScore = handedness.score;

  const margin = 0.025;
  const clipped = bbox.minX < margin || bbox.maxX > 1 - margin || bbox.minY < margin || bbox.maxY > 1 - margin;
  // Umbral endurecido tras pruebas reales en móvil: una mano que solo
  // ocupa ~15% de la foto pasaba el filtro anterior (área > 0.12) pero
  // es insuficiente para que Claude Vision distinga las líneas después.
  // Exigimos también una altura y anchura mínimas, no solo área, porque
  // una mano muy alargada y estrecha podía superar el área mínima sin
  // ocupar el encuadre de forma útil.
  const area = bbox.width * bbox.height;
  const tooSmall = bbox.height < 0.50 || bbox.width < 0.25 || area < 0.18;
  const tooTilted = Math.abs(tilt) > 38;

  if (clipped) {
    return { ran: true, ok: false, level: 'error', message: messages.handClipped };
  }
  if (tooSmall) {
    return { ran: true, ok: false, level: 'error', message: messages.handTooSmall };
  }

  // A partir de aquí ya no se bloquea la foto: se acumulan los avisos
  // que apliquen (lateralidad dudosa o discrepante, rotación) en vez de
  // devolver solo el primero. Antes, la duda de lateralidad "tapaba" el
  // aviso de rotación porque la función terminaba ahí — confirmado por
  // la prueba 5 en dispositivo real.
  const warnings = [];
  let needsHandednessConfirm = false;

  if (handednessScore < 0.6) {
    // Baja confianza en la lateralidad: aceptamos la foto pero avisamos.
    warnings.push(messages.lowConfidence);
  } else if (detectedSide !== expectedSide) {
    // IMPORTANTE: esto ya NO bloquea la foto. MediaPipe asume cámara
    // frontal (efecto espejo); con cámara trasera, distintas formas de
    // sostener el móvil, o una imagen ya reflejada por el propio sistema
    // operativo al guardarla, la lateralidad puede venir invertida sin
    // que la foto esté mal. En vez de rechazarla de forma automática,
    // pedimos confirmación explícita al usuario (ver renderCapture en
    // palmistry.js) y dejamos que decida si continúa o repite la foto.
    warnings.push(messages.wrongHand);
    needsHandednessConfirm = true;
  }

  if (tooTilted) {
    warnings.push(messages.tilted);
  }

  if (warnings.length > 0) {
    return {
      ran: true, ok: true, level: 'warn',
      message: warnings.join(' '),
      needsHandednessConfirm, detectedSide, handednessScore, landmarks, tilt,
    };
  }

  return {
    ran: true, ok: true, level: 'ok', message: messages.handOk,
    detectedSide, handednessScore, landmarks, tilt,
  };
}
