// =========================================================
// ARCANO DORADO — Motor de lectura de Arkan (bilingüe ES/EN)
// =========================================================
// Este archivo:
//  1) Gestiona la selección de tirada entre las 6 disponibles.
//  2) Extrae cartas al azar del mazo (js/tarot-data.js) en el idioma
//     de la página actual (window.SITE_LANG, definido en lectura.html
//     o reading.html antes de cargar este script).
//  3) Intenta pedir la interpretación a un backend propio en
//     /api/arkan (donde debes conectar la API de Claude con tu propia
//     clave — nunca la pongas en este archivo del cliente).
//  4) Si ese backend todavía no existe, genera igualmente una lectura
//     completa con una plantilla local, para que la web funcione de
//     inmediato mientras conectas la IA real.
//  5) Gestiona el "monedero" de créditos y planes desbloqueados tras
//     un pago en Stripe (ver bloque WALLET más abajo).
// =========================================================

const LANG = (typeof window !== 'undefined' && window.SITE_LANG === 'en') ? 'en' : 'es';

const UI = {
  es: {
    typing: 'Arkan está leyendo las cartas…',
    needPurchase: 'Esta tirada requiere una compra. Te llevamos a Planes.',
    pricingPage: 'precios.html',
    forQuestion: (q) => `Para tu pregunta — "${q || 'una orientación general'}" — con la tirada de `,
    outro: '\nNinguna de estas cartas dicta un destino cerrado. Te muestran una tendencia simbólica: obsérvala, compárala con lo que ya sientes, y decide con la libertad que sigue siendo tuya. Si quieres, cuéntame más sobre tu situación y profundizamos juntos.',
    planNames: { 'plan-arcano-mensual': 'Plan Arcano Mensual' },
    planActive: (name) => `Pago confirmado. Tu ${name} ya está activo en este navegador.`,
    creditsConfirmed: (n, label) => `Pago confirmado. Tienes ${n} lectura(s) de "${label}" disponibles.`,
    paymentCancelled: 'El pago se canceló. Puedes intentarlo de nuevo desde la página de Planes.',
    available: (n) => ` (${n} disponible${n === 1 ? '' : 's'})`,
  },
  en: {
    typing: 'Arkan is reading the cards…',
    needPurchase: 'This spread requires a purchase. Taking you to Pricing.',
    pricingPage: 'pricing.html',
    forQuestion: (q) => `For your question — "${q || 'a general orientation'}" — with the `,
    outro: '\nNone of these cards dictates a closed destiny. They show you a symbolic tendency: observe it, compare it with what you already feel, and decide with the freedom that remains yours. If you like, tell me more about your situation and we can go deeper together.',
    planNames: { 'plan-arcano-mensual': 'Monthly Arcano Plan' },
    planActive: (name) => `Payment confirmed. Your ${name} is now active in this browser.`,
    creditsConfirmed: (n, label) => `Payment confirmed. You have ${n} "${label}" reading(s) available.`,
    paymentCancelled: 'The payment was cancelled. You can try again from the Pricing page.',
    available: (n) => ` (${n} available)`,
  },
};
const T = UI[LANG];

// ---------------------------------------------------------------
// WALLET — créditos y plan desbloqueados en este navegador
// ---------------------------------------------------------------
// Aviso honesto sobre el alcance de esto: esta web todavía no tiene
// cuentas de usuario ni backend de verificación de pagos. El "monedero"
// vive en localStorage (compartido entre /es/ y /en/, ya que ambos
// sirven al mismo dominio), y es suficiente para una v1 real, pero no
// sustituye un sistema de cuentas con webhook de Stripe. Ver README.
const WALLET_KEY = 'arcanoDorado_wallet_v1';

const PLAN_UNLOCKS = {
  'plan-arcano-mensual': ['unica', 'inicio', 'clara', 'ruedaDestino', 'cruzCelta'],
};

function loadWallet() {
  try {
    const raw = localStorage.getItem(WALLET_KEY);
    if (!raw) return { creditos: {}, plan: null };
    const parsed = JSON.parse(raw);
    return { creditos: parsed.creditos || {}, plan: parsed.plan || null };
  } catch (err) {
    return { creditos: {}, plan: null };
  }
}

function saveWallet(wallet) {
  try {
    localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
  } catch (err) {
    // localStorage no disponible: el desbloqueo solo dura esta pestaña.
  }
}

let wallet = loadWallet();

function isComingSoon(spreadId) {
  const t = ARCANO_DORADO_DECK.tiradas[spreadId];
  return !!(t && t.comingSoon);
}

function walletHasAccess(spreadId) {
  if (spreadId === 'unica') return true;
  if (isComingSoon(spreadId)) return false;
  if (wallet.plan && PLAN_UNLOCKS[wallet.plan]?.includes(spreadId)) return true;
  return (wallet.creditos[spreadId] || 0) > 0;
}

function walletSpendCredit(spreadId) {
  if (wallet.plan && PLAN_UNLOCKS[wallet.plan]?.includes(spreadId)) return;
  if (wallet.creditos[spreadId] > 0) {
    wallet.creditos[spreadId] -= 1;
    saveWallet(wallet);
  }
}

function refreshLockUI() {
  document.querySelectorAll('.spread-option').forEach(opt => {
    const id = opt.dataset.spread;
    if (isComingSoon(id)) {
      opt.classList.add('locked', 'coming-soon');
      return;
    }
    const unlocked = walletHasAccess(id);
    opt.classList.toggle('locked', !unlocked);
    const lockIcon = opt.querySelector('.lock-icon');
    if (unlocked && lockIcon) lockIcon.remove();
    const creditBadge = opt.querySelector('.credit-badge');
    if (creditBadge) creditBadge.remove();
    if (unlocked && !wallet.plan && wallet.creditos[id] > 0) {
      const label = opt.querySelector('span');
      const badge = document.createElement('em');
      badge.className = 'credit-badge';
      badge.textContent = T.available(wallet.creditos[id]);
      label?.appendChild(badge);
    }
  });
}

let currentSpreadId = 'unica';

function setSpread(id) {
  const opt = document.querySelector(`.spread-option[data-spread="${id}"]`);
  if (!opt || !walletHasAccess(id)) return;
  document.querySelectorAll('.spread-option').forEach(o => o.classList.remove('active'));
  opt.classList.add('active');
  currentSpreadId = id;
}

document.querySelectorAll('.spread-option').forEach(opt => {
  opt.addEventListener('click', () => {
    if (isComingSoon(opt.dataset.spread)) return; // todavía no se vende
    if (!walletHasAccess(opt.dataset.spread)) {
      window.location.href = T.pricingPage;
      return;
    }
    setSpread(opt.dataset.spread);
  });
});

// ---------------------------------------------------------------
// Desbloqueo al volver de Stripe Checkout, p. ej.:
//   lectura.html?tirada=cruzCelta&creditos=1&pago=exito
//   reading.html?plan=plan-mistico&pago=exito
// ---------------------------------------------------------------
(function unlockFromPayment() {
  const params = new URLSearchParams(window.location.search);
  const pago = params.get('pago');
  const spreadId = params.get('tirada');
  const creditos = parseInt(params.get('creditos') || '0', 10);
  const plan = params.get('plan');

  if (pago === 'exito' && plan && PLAN_UNLOCKS[plan]) {
    wallet.plan = plan;
    saveWallet(wallet);
    refreshLockUI();
    showBanner(T.planActive(T.planNames[plan] || plan));
  } else if (pago === 'exito' && spreadId && creditos > 0) {
    wallet.creditos[spreadId] = (wallet.creditos[spreadId] || 0) + creditos;
    saveWallet(wallet);
    refreshLockUI();
    const opt = document.querySelector(`.spread-option[data-spread="${spreadId}"]`);
    showBanner(T.creditsConfirmed(wallet.creditos[spreadId], opt?.dataset.label || spreadId));
    setSpread(spreadId);
  } else if (pago === 'cancelado') {
    showBanner(T.paymentCancelled);
  }

  if (pago) {
    window.history.replaceState({}, document.title, window.location.pathname);
  }
})();

function showBanner(text) {
  const banner = document.createElement('div');
  banner.className = 'notice-box';
  banner.style.marginBottom = '18px';
  banner.textContent = text;
  document.querySelector('.reader-side .panel')?.prepend(banner);
}

refreshLockUI();

const chatLog = document.getElementById('chat-log');
const chatText = document.getElementById('chat-text');
const chatSend = document.getElementById('chat-send');

function addUserMessage(text) {
  const el = document.createElement('div');
  el.className = 'msg user';
  el.innerHTML = `<span class="who">${LANG === 'en' ? 'You' : 'Tú'}</span>${escapeHtml(text)}`;
  chatLog.appendChild(el);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function addArkanTyping() {
  const el = document.createElement('div');
  el.className = 'msg arkan typing-msg';
  el.innerHTML = `<span class="who">Arkan</span><span class="typing">${T.typing}</span>`;
  chatLog.appendChild(el);
  chatLog.scrollTop = chatLog.scrollHeight;
  return el;
}

function drawCards(n) {
  const deck = [...getFullDeck(LANG)];
  const drawn = [];
  for (let i = 0; i < n; i++) {
    const idx = Math.floor(Math.random() * deck.length);
    drawn.push(deck.splice(idx, 1)[0]);
  }
  return drawn;
}

function renderCards(cards) {
  const wrap = document.createElement('div');
  wrap.className = 'card-reveal';
  cards.forEach((c, i) => {
    const el = document.createElement('div');
    el.className = 'mini-card';
    el.style.animationDelay = `${i * 0.12}s`;
    el.textContent = c.nombre;
    wrap.appendChild(el);
  });
  return wrap;
}

function localReading(question, cards, positions, label) {
  let text = `${T.forQuestion(question)}${label.toLowerCase()}${LANG === 'en' ? ' reading' : ''}, this is what appears:\n\n`;
  if (LANG === 'es') {
    text = `${T.forQuestion(question)}${label.toLowerCase()}, esto es lo que aparece:\n\n`;
  }
  cards.forEach((c, i) => {
    const pos = positions && positions[i] ? `${positions[i]}: ` : '';
    text += `• ${pos}${c.nombre} — ${c.clave}\n`;
  });
  text += T.outro;
  return text;
}

async function askArkan(question) {
  if (!walletHasAccess(currentSpreadId)) {
    showBanner(T.needPurchase);
    window.location.href = T.pricingPage;
    return;
  }

  const tirada = getTirada(currentSpreadId, LANG);
  const cards = drawCards(tirada.cartas);
  const positions = tirada.posiciones;

  const typingEl = addArkanTyping();
  typingEl.querySelector('.who').insertAdjacentElement('afterend', renderCards(cards));

  let responseText = null;

  // 1) Intento real: backend propio que llama a la API de Claude.
  try {
    const res = await fetch('/api/arkan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idioma: LANG,
        pregunta: question,
        tirada: tirada.label,
        cartas: cards,
        posiciones: positions
      })
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.respuesta) responseText = data.respuesta;
    }
  } catch (err) {
    // Sin backend disponible todavía: seguimos con la lectura local.
  }

  // 2) Respaldo local si el backend de IA aún no está conectado.
  if (!responseText) {
    responseText = localReading(question, cards, positions, tirada.label);
  }

  typingEl.classList.remove('typing-msg');
  const textNode = document.createElement('div');
  textNode.style.marginTop = '10px';
  textNode.style.whiteSpace = 'pre-line';
  textNode.textContent = responseText;
  typingEl.appendChild(textNode);
  chatLog.scrollTop = chatLog.scrollHeight;

  walletSpendCredit(currentSpreadId);
  refreshLockUI();
  if (currentSpreadId !== 'unica' && !walletHasAccess(currentSpreadId)) {
    setSpread('unica');
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function handleSend() {
  const text = chatText.value.trim();
  if (!text) return;
  addUserMessage(text);
  chatText.value = '';
  chatSend.disabled = true;
  askArkan(text).finally(() => { chatSend.disabled = false; });
}

chatSend.addEventListener('click', handleSend);
chatText.addEventListener('keydown', e => {
  if (e.key === 'Enter') handleSend();
});
