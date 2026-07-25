// =========================================================
// ARCANO DORADO — Grupos de contradicción visual (quiromancia)
// =========================================================
// Cada grupo es un conjunto de feature_id que NO pueden ser todos
// ciertos a la vez en la misma mano (son variantes opuestas de la
// misma dimensión). Si el paso 1 devuelve más de uno de un mismo
// grupo por encima de su umbral, nos quedamos solo con el de mayor
// confianza y descartamos el resto — documentando el descarte para
// que sea visible en la página de prueba interna.
//
// Esta lista se ha construido a mano revisando los 125 feature_id
// reales de data/palmistry-knowledge-base.json (no es una heurística
// automática por nombre, que habría sido poco fiable): se agrupan
// solo los pares/conjuntos que son opuestos genuinos de una misma
// dimensión (ancho, profundidad, continuidad, longitud, ángulo...).
// No se agrupan rasgos del mismo elemento que son compatibles entre
// sí (p. ej. "amplia_y_curva" y "doble" en la línea de la Vida sí
// pueden coexistir, así que no forman un grupo).
// =========================================================

const CONTRADICTION_GROUPS = [
  // --- Línea de la Vida ---
  ['LINE_LIFE_AMPLIA_Y_CURVA', 'LINE_LIFE_ESTRECHA'],
  ['LINE_LIFE_PROFUNDA', 'LINE_LIFE_FINA'],
  ['LINE_LIFE_CONTINUA', 'LINE_LIFE_INTERRUMPIDA'],
  ['LINE_LIFE_UNIDA_CABEZA', 'LINE_LIFE_SEPARADA_CABEZA'],
  // --- Línea de la Cabeza ---
  ['LINE_HEAD_LARGA', 'LINE_HEAD_CORTA'],
  ['LINE_HEAD_PROFUNDA', 'LINE_HEAD_FINA'],
  ['LINE_HEAD_UNIDA_VIDA', 'LINE_HEAD_SEPARADA_VIDA'],
  // --- Línea del Corazón ---
  ['LINE_HEART_ALTA', 'LINE_HEART_BAJA'],
  ['LINE_HEART_LARGA', 'LINE_HEART_CORTA'],
  ['LINE_HEART_PROFUNDA', 'LINE_HEART_FINA'],
  // --- Presencia/ausencia (mutuamente excluyentes por definición) ---
  ['LINE_FATE_PRESENTE', 'LINE_FATE_AUSENTE'],
  ['LINE_SUCCESS_PRESENTE', 'LINE_SUCCESS_AUSENTE'],
  ['LINE_BALANCE_PRESENTE', 'LINE_BALANCE_AUSENTE'],
  // --- Montes: bajo / equilibrado / marcado, por cada monte ---
  ['MOUNT_JUPITER_BAJO', 'MOUNT_JUPITER_EQUILIBRADO', 'MOUNT_JUPITER_MARCADO'],
  ['MOUNT_SATURN_BAJO', 'MOUNT_SATURN_EQUILIBRADO', 'MOUNT_SATURN_MARCADO'],
  ['MOUNT_APOLLO_BAJO', 'MOUNT_APOLLO_EQUILIBRADO', 'MOUNT_APOLLO_MARCADO'],
  ['MOUNT_MERCURY_BAJO', 'MOUNT_MERCURY_EQUILIBRADO', 'MOUNT_MERCURY_MARCADO'],
  ['MOUNT_MARS_BAJO', 'MOUNT_MARS_EQUILIBRADO', 'MOUNT_MARS_MARCADO'],
  ['MOUNT_MOON_BAJO', 'MOUNT_MOON_EQUILIBRADO', 'MOUNT_MOON_MARCADO'],
  ['MOUNT_VENUS_BAJO', 'MOUNT_VENUS_EQUILIBRADO', 'MOUNT_VENUS_MARCADO'],
  // --- Dedos y pulgar ---
  ['FINGER_LENGTH_LONG', 'FINGER_LENGTH_SHORT'],
  ['FINGER_TIPS_SQUARE', 'FINGER_TIPS_CONIC', 'FINGER_TIPS_SPATULATE', 'FINGER_TIPS_POINTED'],
  ['FINGER_SPACING_OPEN', 'FINGER_SPACING_CLOSED'],
  ['JOINTS_MARKED', 'JOINTS_SMOOTH'],
  ['THUMB_LONG', 'THUMB_SHORT'],
  ['THUMB_ANGLE_OPEN', 'THUMB_ANGLE_CLOSED'],
];

// Caso especial: los 7 "tipos de mano" (Terrenal, Activo, Creativo,
// Estructurado, Analítico, Intuitivo, Adaptable) son elementos
// distintos en la taxonomía, así que un grupo por "mismo elemento" no
// los agruparía. Pero conceptualmente solo UNO puede ser el tipo
// predominante de una mano — así lo pidió Alex explícitamente.
const HAND_TYPE_PREDOMINANT_GROUP = [
  'HAND_EARTH_PREDOMINANTE',
  'HAND_ACTIVE_PREDOMINANTE',
  'HAND_CREATIVE_PREDOMINANTE',
  'HAND_STRUCTURED_PREDOMINANTE',
  'HAND_ANALYTICAL_PREDOMINANTE',
  'HAND_INTUITIVE_PREDOMINANTE',
  'HAND_ADAPTABLE_PREDOMINANTE',
];

const ALL_GROUPS = [...CONTRADICTION_GROUPS, HAND_TYPE_PREDOMINANT_GROUP];

/**
 * Recibe una lista de rasgos aceptados de UNA mano (cada uno con al
 * menos { feature_id, confidence }) y devuelve:
 *   { kept: [...], discarded: [...] }
 * donde `discarded` conserva por qué se descartó cada uno (para poder
 * mostrarlo en la página de prueba interna).
 */
function resolveContradictions(features) {
  const byId = new Map(features.map(f => [f.feature_id, f]));
  const discarded = [];
  const discardedIds = new Set();

  for (const group of ALL_GROUPS) {
    const present = group.filter(id => byId.has(id) && !discardedIds.has(id));
    if (present.length <= 1) continue;
    // Nos quedamos con el de mayor confianza; el resto se descarta.
    present.sort((a, b) => byId.get(b).confidence - byId.get(a).confidence);
    const winner = present[0];
    for (const loserId of present.slice(1)) {
      discardedIds.add(loserId);
      discarded.push({
        feature_id: loserId,
        reason: `contradice a ${winner} (mismo grupo de variantes mutuamente excluyentes)`,
      });
    }
  }

  const kept = features.filter(f => !discardedIds.has(f.feature_id));
  return { kept, discarded };
}

module.exports = { resolveContradictions, CONTRADICTION_GROUPS, HAND_TYPE_PREDOMINANT_GROUP };
