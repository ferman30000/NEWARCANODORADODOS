// =========================================================
// ARCANO DORADO — netlify/functions/ping.mjs (DIAGNÓSTICO)
// =========================================================
// Función mínima, sin dependencias externas (ni @anthropic-ai/sdk ni
// sharp), para aislar un problema muy concreto: si /api/palm-reading
// da 404, ¿es porque NINGUNA función se despliega (problema de
// estructura del repositorio / netlify.toml no encontrado), o es
// porque específicamente palm-reading.mjs falla al construirse
// (candidato principal: sharp, que compila binarios nativos por
// plataforma y es una fuente habitual de fallos de build en
// serverless)?
//
// No toca nada de la lógica de quiromancia. Se puede borrar sin
// ningún efecto secundario en cuanto termine de servir para depurar.
// =========================================================

export default async (req, context) => {
  return new Response(
    JSON.stringify({
      ok: true,
      message: 'pong — esta función mínima sí se ha desplegado correctamente.',
      timestamp: new Date().toISOString(),
      method: req.method,
      nodeVersion: process.version,
    }),
    { status: 200, headers: { 'content-type': 'application/json; charset=utf-8' } }
  );
};
