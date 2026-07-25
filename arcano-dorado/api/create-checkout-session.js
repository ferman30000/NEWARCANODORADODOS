// =========================================================
// ARCANO DORADO — /api/create-checkout-session
// =========================================================
// Función de servidor (formato compatible con Vercel/Netlify/Node)
// para crear una sesión de pago con Stripe Checkout.
//
// IMPORTANTE: este archivo NO usa price_id fijos ni inventados.
// Cada botón de precios.html envía un "lookupKey" (p. ej.
// "tirada_rapida_495"), y aquí se busca en Stripe el Price real que
// tenga asignado ese lookup_key. Así, si mañana cambias un precio en
// el panel de Stripe (creando un nuevo Price con el mismo lookup_key
// activo), no hace falta tocar ni una línea de código ni de HTML.
//
// PASOS PARA ACTIVARLA:
//   1. Crea una cuenta en https://dashboard.stripe.com/ (empieza en
//      modo de prueba).
//   2. Crea estos productos/precios y asigna a cada Price su
//      "lookup_key":
//
//      Pagos únicos:
//        - tirada_inicio_399        3,99 €   (tirada "inicio", 1 crédito)
//        - lectura_clara_799        7,99 €   (tirada "clara", 1 crédito)
//        - rueda_destino_1499       14,99 €  (tirada "ruedaDestino", 1 crédito)
//        - cruz_celta_arkan_2499    24,99 €  (tirada "cruzCelta", 1 crédito)
//        (El Árbol de la Vida de Arkan todavía no se vende: sin producto.)
//
//      Suscripción mensual:
//        - plan_arcano_mensual_1999   19,99 €/mes
//
//   3. Define las variables de entorno:
//        STRIPE_SECRET_KEY   (clave secreta de Stripe)
//        DOMAIN_URL          (ej. https://arcanodorado.com)
//   4. `npm install stripe` en el backend.
//   5. Sube este archivo tal cual a /api/create-checkout-session.js.
//   6. Para producción, repite los mismos lookup_key en modo real y
//      cambia STRIPE_SECRET_KEY por la clave real.
// =========================================================

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido' });
    return;
  }

  try {
    const { mode, lookupKey, spread, credits, planUnlock, locale } = req.body;
    const lang = locale === 'en' ? 'en' : 'es';
    const readingPage = lang === 'en' ? 'reading.html' : 'lectura.html';
    const pricingPage = lang === 'en' ? 'pricing.html' : 'precios.html';

    if (!lookupKey) {
      res.status(400).json({ error: 'Falta el lookupKey del producto.' });
      return;
    }

    // Busca el precio real en Stripe a partir del lookup_key. No se usa
    // nunca un price_id escrito a mano en el código.
    const prices = await stripe.prices.list({
      lookup_keys: [lookupKey],
      expand: ['data.product'],
      active: true,
      limit: 1,
    });

    const price = prices.data[0];
    if (!price) {
      res.status(404).json({
        error: `No se encontró en Stripe ningún precio activo con lookup_key "${lookupKey}". Revisa el panel de Stripe.`,
      });
      return;
    }

    // El modo (pago único o suscripción) se determina por el propio
    // tipo de precio en Stripe, no por una lista fija en el código.
    const isSubscription = price.type === 'recurring';
    const expectedMode = mode === 'subscription' ? 'recurring' : 'one_time';
    if (price.type !== expectedMode) {
      console.warn(
        `Aviso: el price ${price.id} es de tipo "${price.type}" pero el frontend esperaba "${expectedMode}" para el lookupKey "${lookupKey}".`
      );
    }

    // Construye la URL de éxito según sea una tirada/pack (spread +
    // credits) o una suscripción (planUnlock), respetando el idioma
    // desde el que se hizo la compra. js/lectura.js lee estos
    // parámetros para desbloquear la tirada o el plan correspondiente.
    let successUrl = `${process.env.DOMAIN_URL}/${lang}/${readingPage}?pago=exito`;
    if (planUnlock) {
      successUrl += `&plan=${encodeURIComponent(planUnlock)}`;
    } else if (spread && credits) {
      successUrl += `&tirada=${encodeURIComponent(spread)}&creditos=${encodeURIComponent(credits)}`;
    }

    const session = await stripe.checkout.sessions.create({
      mode: isSubscription ? 'subscription' : 'payment',
      line_items: [{ price: price.id, quantity: 1 }],
      success_url: successUrl,
      cancel_url: `${process.env.DOMAIN_URL}/${lang}/${pricingPage}?pago=cancelado`,
      metadata: { lookupKey, spread: spread || '', credits: credits || '', planUnlock: planUnlock || '', locale: lang },
    });

    res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('Error en /api/create-checkout-session:', err);
    res.status(500).json({ error: 'No se pudo iniciar el pago.' });
  }
};
