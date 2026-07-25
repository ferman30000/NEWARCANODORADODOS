// =========================================================
// ARCANO DORADO — Datos del mazo (78 cartas), bilingüe ES/EN
// Contenido 100% propio, redactado para Arcano Dorado
// (no copiado de ninguna obra publicada).
// =========================================================

const ARCANO_DORADO_DECK = {

  mayores: {
    es: [
      { n: 0,  nombre: "El Loco", clave: "El paso hacia lo desconocido, con confianza y sin cálculo." },
      { n: 1,  nombre: "El Mago", clave: "La voluntad que convierte una idea en acción concreta." },
      { n: 2,  nombre: "La Sacerdotisa", clave: "La intuición que sabe antes de que la razón entienda." },
      { n: 3,  nombre: "La Emperatriz", clave: "La fertilidad creativa y el cuidado que hace crecer lo vivo." },
      { n: 4,  nombre: "El Emperador", clave: "La estructura y la disciplina que sostienen un propósito." },
      { n: 5,  nombre: "El Hierofante", clave: "La tradición y el aprendizaje que dan un marco a la búsqueda." },
      { n: 6,  nombre: "Los Enamorados", clave: "Una elección del corazón que exige alinear valores y deseo." },
      { n: 7,  nombre: "El Carro", clave: "El avance decidido cuando se domina la tensión de fuerzas opuestas." },
      { n: 8,  nombre: "La Fuerza", clave: "El dominio suave que somete lo instintivo sin violencia." },
      { n: 9,  nombre: "El Ermitaño", clave: "El retiro consciente que busca una luz interior más clara." },
      { n: 10, nombre: "La Rueda de la Fortuna", clave: "El giro del ciclo: lo que sube también puede transformarse." },
      { n: 11, nombre: "La Justicia", clave: "El equilibrio entre causa y consecuencia, sin autoengaño." },
      { n: 12, nombre: "El Colgado", clave: "La pausa que cambia la perspectiva antes de decidir." },
      { n: 13, nombre: "La Muerte", clave: "El cierre necesario que permite que algo nuevo nazca." },
      { n: 14, nombre: "La Templanza", clave: "La mezcla paciente que armoniza los opuestos." },
      { n: 15, nombre: "El Diablo", clave: "El apego o la atadura que conviene mirar de frente." },
      { n: 16, nombre: "La Torre", clave: "La ruptura súbita de una estructura que ya no sostenía." },
      { n: 17, nombre: "La Estrella", clave: "La esperanza serena que llega después de la crisis." },
      { n: 18, nombre: "La Luna", clave: "La zona incierta donde la intuición debe guiar sin miedo." },
      { n: 19, nombre: "El Sol", clave: "La claridad plena y la alegría de mostrarse tal como se es." },
      { n: 20, nombre: "El Juicio", clave: "El llamado a un despertar y una segunda oportunidad." },
      { n: 21, nombre: "El Mundo", clave: "La culminación de un ciclo y la integración de lo vivido." }
    ],
    en: [
      { n: 0,  nombre: "The Fool", clave: "The leap into the unknown, taken with trust rather than calculation." },
      { n: 1,  nombre: "The Magician", clave: "The will that turns an idea into concrete action." },
      { n: 2,  nombre: "The High Priestess", clave: "The intuition that knows before reason understands." },
      { n: 3,  nombre: "The Empress", clave: "Creative fertility and the care that helps living things grow." },
      { n: 4,  nombre: "The Emperor", clave: "The structure and discipline that hold a purpose in place." },
      { n: 5,  nombre: "The Hierophant", clave: "The tradition and learning that give the search a framework." },
      { n: 6,  nombre: "The Lovers", clave: "A choice of the heart that asks values and desire to align." },
      { n: 7,  nombre: "The Chariot", clave: "Decisive progress when opposing forces are brought under control." },
      { n: 8,  nombre: "Strength", clave: "The gentle mastery that tames instinct without violence." },
      { n: 9,  nombre: "The Hermit", clave: "A conscious retreat in search of a clearer inner light." },
      { n: 10, nombre: "Wheel of Fortune", clave: "The turn of the cycle: what rises can also transform." },
      { n: 11, nombre: "Justice", clave: "The balance between cause and consequence, without self-deception." },
      { n: 12, nombre: "The Hanged Man", clave: "The pause that shifts perspective before a decision is made." },
      { n: 13, nombre: "Death", clave: "The necessary ending that allows something new to be born." },
      { n: 14, nombre: "Temperance", clave: "The patient blending that brings opposites into harmony." },
      { n: 15, nombre: "The Devil", clave: "The attachment or bond that deserves to be looked at directly." },
      { n: 16, nombre: "The Tower", clave: "The sudden collapse of a structure that no longer held." },
      { n: 17, nombre: "The Star", clave: "The quiet hope that arrives after the crisis has passed." },
      { n: 18, nombre: "The Moon", clave: "The uncertain zone where intuition must guide without fear." },
      { n: 19, nombre: "The Sun", clave: "Full clarity and the joy of showing yourself as you are." },
      { n: 20, nombre: "Judgement", clave: "The call to awaken and a second chance." },
      { n: 21, nombre: "The World", clave: "The completion of a cycle and the integration of what was lived." }
    ]
  },

  menores: {
    es: {
      Copas: {
        As: "El amor fluye y todo lo sana.",
        2: "La unión sincera alimenta el alma.",
        3: "La alegría florece al compartirse.",
        4: "Levanta la mirada y acepta la nueva oportunidad.",
        5: "Aún queda algo valioso por salvar.",
        6: "La inocencia recuerda lo que el corazón valora.",
        7: "Entre sueños y espejismos, el alma debe elegir con claridad.",
        8: "Soltar también puede ser una forma de buscar verdad.",
        9: "Disfruta lo conseguido sin confundir placer con plenitud.",
        10: "La felicidad se convierte en hogar.",
        Paje: "Mensajes del corazón, intuición y sensibilidad. Nuevas emociones.",
        Caballero: "Mensajero de emociones y sensibilidad. Romántico, leal e intuitivo.",
        Reina: "Compasión, intuición y conexión emocional. Amor propio y relaciones profundas.",
        Rey: "Sabiduría emocional, compasión y diplomacia. Guía con el corazón y entiende a los demás."
      },
      Varas: {
        As: "La inspiración enciende nuevos comienzos.",
        2: "Planifica con visión, el futuro es tuyo.",
        3: "La cooperación abre nuevos horizontes.",
        4: "La armonía convierte la vida en hogar.",
        5: "Dirige la lucha sin convertirla en caos.",
        6: "El reconocimiento llega cuando avanzas con honor.",
        7: "Defender tu verdad exige valor y firmeza.",
        8: "Cuando la energía se libera, todo puede avanzar de pronto.",
        9: "Estar herido no significa estar vencido.",
        10: "No cargues tú solo lo que debe repartirse.",
        Paje: "Nuevas ideas, entusiasmo y aventura. Curiosidad que abre caminos.",
        Caballero: "Acción, impulso y aventura. Valiente, decidido y entusiasta.",
        Reina: "Pasión, carisma y confianza. Liderazgo natural y determinación para lograr sueños.",
        Rey: "Liderazgo, visión y coraje. Inspira con su pasión, toma la iniciativa y abre caminos."
      },
      Pentaculos: {
        As: "La prosperidad llega cuando siembras con fe.",
        2: "Equilibra tus prioridades, adáptate y avanza.",
        3: "La obra nace del talento y la constancia.",
        4: "Busca seguridad sin quedar prisionero de lo material.",
        5: "La luz puede estar más cerca de lo que crees.",
        6: "Dar y recibir en equilibrio mantiene el mundo en orden.",
        7: "Lo sembrado madura cuando la paciencia no abandona.",
        8: "La maestría nace del trabajo constante y consciente.",
        9: "Disfruta tu jardín sin cerrar sus puertas al amor.",
        10: "La prosperidad se protege y se transmite.",
        Paje: "Aprendizaje, estudio y oportunidades. Constancia que construye el futuro.",
        Caballero: "Constancia, responsabilidad y trabajo. Avanza con paciencia hacia sus metas.",
        Reina: "Abundancia, estabilidad y prosperidad. Cuidado, practicidad y conexión con la tierra.",
        Rey: "Estabilidad, prosperidad y responsabilidad. Construye con paciencia y asegura el futuro."
      },
      Espadas: {
        As: "La verdad libera y abre el camino.",
        2: "Encuentra claridad en la calma interior.",
        3: "La verdad hiere, pero también despierta.",
        4: "Detente, descansa y recupera tu fuerza.",
        5: "No toda victoria merece su precio.",
        6: "Dejas atrás lo que duele para hallar la calma.",
        7: "La astucia sin verdad deja inquietud en el camino.",
        8: "La prisión más dura a veces está hecha de pensamientos.",
        9: "La noche pesa cuando la mente se juzga sin compasión.",
        10: "Tras el final, el alma aprende a renacer.",
        Paje: "Mente aguda, observación y comunicación. Nuevas noticias y desafíos.",
        Caballero: "Mentor audaz y estratégico. Verdad, decisión y acción rápida.",
        Reina: "Claridad mental, sabiduría y verdad. Independencia, justicia y decisiones acertadas.",
        Rey: "Inteligencia, justicia y autoridad. Decide con claridad, protege con verdad."
      }
    },
    en: {
      Cups: {
        As: "Love flows and heals everything it touches.",
        2: "Sincere union nourishes the soul.",
        3: "Joy blossoms when it is shared.",
        4: "Lift your gaze and accept the new opportunity.",
        5: "Something valuable is still worth saving.",
        6: "Innocence remembers what the heart truly values.",
        7: "Between dreams and illusions, the soul must choose with clarity.",
        8: "Letting go can also be a way of searching for truth.",
        9: "Enjoy what you've gained without mistaking pleasure for fulfillment.",
        10: "Happiness becomes a home.",
        Paje: "Messages from the heart, intuition and sensitivity. New emotions.",
        Caballero: "A messenger of emotion and sensitivity. Romantic, loyal and intuitive.",
        Reina: "Compassion, intuition and emotional connection. Self-love and deep relationships.",
        Rey: "Emotional wisdom, compassion and diplomacy. Leads with the heart and understands others."
      },
      Wands: {
        As: "Inspiration lights up new beginnings.",
        2: "Plan with vision — the future is yours to shape.",
        3: "Cooperation opens new horizons.",
        4: "Harmony turns life into a home.",
        5: "Guide the struggle without letting it turn into chaos.",
        6: "Recognition arrives when you move forward with honor.",
        7: "Defending your truth takes courage and firmness.",
        8: "When energy is released, everything can move suddenly.",
        9: "Being wounded does not mean being defeated.",
        10: "Don't carry alone what should be shared.",
        Paje: "New ideas, enthusiasm and adventure. Curiosity that opens paths.",
        Caballero: "Action, drive and adventure. Brave, decisive and enthusiastic.",
        Reina: "Passion, charisma and confidence. Natural leadership and determination to reach dreams.",
        Rey: "Leadership, vision and courage. Inspires through passion, takes initiative and opens paths."
      },
      Pentacles: {
        As: "Prosperity arrives when you sow with faith.",
        2: "Balance your priorities, adapt and move forward.",
        3: "The work is born from talent and persistence.",
        4: "Seek security without becoming a prisoner of the material.",
        5: "The light may be closer than you think.",
        6: "Giving and receiving in balance keeps the world in order.",
        7: "What was sown ripens when patience does not give up.",
        8: "Mastery is born from steady, conscious work.",
        9: "Enjoy your garden without closing its doors to love.",
        10: "Prosperity is protected and passed on.",
        Paje: "Learning, study and opportunity. Persistence that builds the future.",
        Caballero: "Persistence, responsibility and work. Moves patiently toward its goals.",
        Reina: "Abundance, stability and prosperity. Care, practicality and connection to the earth.",
        Rey: "Stability, prosperity and responsibility. Builds patiently and secures the future."
      },
      Swords: {
        As: "Truth liberates and opens the way.",
        2: "Find clarity in inner stillness.",
        3: "Truth wounds, but it also awakens.",
        4: "Stop, rest, and recover your strength.",
        5: "Not every victory is worth its price.",
        6: "You leave behind what hurts to find calm.",
        7: "Cleverness without truth leaves unease along the way.",
        8: "The hardest prison is sometimes made of thoughts.",
        9: "The night weighs heavy when the mind judges itself without compassion.",
        10: "After the ending, the soul learns to be reborn.",
        Paje: "A sharp mind, observation and communication. News and new challenges.",
        Caballero: "A bold, strategic mentor. Truth, decisiveness and swift action.",
        Reina: "Mental clarity, wisdom and truth. Independence, fairness and sound decisions.",
        Rey: "Intelligence, justice and authority. Decides with clarity, protects with truth."
      }
    }
  },

  // Cada tirada tiene un identificador propio (coincide con los
  // productos de precios.html / pricing.html) y contenido bilingüe.
  // "comingSoon: true" significa que la tirada existe en el catálogo
  // pero todavía no se vende (sin producto, sin botón de compra).
  tiradas: {
    unica: {
      cartas: 1,
      producto: null,
      es: { label: "Carta única", posiciones: ["Lo que ilumina tu pregunta ahora mismo"] },
      en: { label: "Single Card", posiciones: ["What illuminates your question right now"] }
    },
    inicio: {
      cartas: 3,
      producto: "tirada_inicio_399",
      es: { label: "Lectura de Inicio", posiciones: ["Lo que ha traído hasta aquí", "El momento presente", "La tendencia hacia la que te diriges"] },
      en: { label: "Introductory Reading", posiciones: ["What has brought you here", "The present moment", "The tendency you're moving toward"] }
    },
    clara: {
      cartas: 5,
      producto: "lectura_clara_799",
      es: { label: "Lectura Clara", posiciones: ["El centro de la cuestión", "Lo que la sostiene", "Lo que la desafía", "El apoyo con el que cuentas", "Hacia dónde puede abrirse"] },
      en: { label: "Clear Reading", posiciones: ["The center of the matter", "What sustains it", "What challenges it", "The support you can count on", "Where it may open toward"] }
    },
    ruedaDestino: {
      cartas: 8,
      producto: "rueda_destino_1499",
      es: { label: "Rueda del Destino", posiciones: ["El consultante", "El ciclo que se cierra", "La fuerza que impulsa el cambio", "Lo que ya no depende de ti", "Lo que sí depende de ti", "La oportunidad oculta en el giro", "El riesgo de aferrarte al pasado", "El aprendizaje que te llevas"] },
      en: { label: "Wheel of Destiny", posiciones: ["The querent", "The cycle that is closing", "The force driving the change", "What no longer depends on you", "What does depend on you", "The opportunity hidden in the turn", "The risk of clinging to the past", "The lesson you carry with you"] }
    },
    cruzCelta: {
      cartas: 11,
      producto: "cruz_celta_arkan_2499",
      es: { label: "Cruz Celta de Arkan", posiciones: ["El consultante", "Lo que cubre", "Lo que cruza", "Lo que está debajo", "Lo que está detrás", "Lo que corona", "Lo que está delante", "Temores y debilidades", "Familiares y amigos", "Esperanzas", "Salida final"] },
      en: { label: "Arkan's Celtic Cross", posiciones: ["The querent", "What covers", "What crosses", "What lies beneath", "What lies behind", "What crowns", "What lies ahead", "Fears and weaknesses", "Family and friends", "Hopes", "Final outcome"] }
    },
    arbolVida: {
      cartas: 18,
      producto: null,
      comingSoon: true,
      es: {
        label: "Árbol de la Vida de Arkan",
        posiciones: ["El consultante", "Kéter — el propósito más alto", "Jokmá — la chispa de inspiración", "Biná — la comprensión que da forma", "Jésed — la generosidad y expansión", "Guevurá — el límite y la disciplina", "Tiféret — el equilibrio del corazón", "Nétzaj — el deseo y la perseverancia", "Hod — el pensamiento y la comunicación", "Yesod — el fundamento inconsciente", "Maljut — la manifestación en el mundo", "El sendero entre la mente y el corazón", "El sendero entre el deseo y la acción", "El desafío oculto en el camino", "El apoyo que ya tienes", "La lección que este ciclo te ofrece", "Lo que debes soltar", "Hacia dónde te dirige este proceso"]
      },
      en: {
        label: "Arkan's Tree of Life",
        posiciones: ["The querent", "Keter — the highest purpose", "Chokhmah — the spark of inspiration", "Binah — the understanding that gives form", "Chesed — generosity and expansion", "Gevurah — boundary and discipline", "Tiferet — the balance of the heart", "Netzach — desire and perseverance", "Hod — thought and communication", "Yesod — the unconscious foundation", "Malkuth — manifestation in the world", "The path between mind and heart", "The path between desire and action", "The hidden challenge on the path", "The support you already have", "The lesson this cycle offers", "What you must let go of", "Where this process is leading you"]
      }
    }
  }
};

// Aplana el mazo en un array de 78 cartas { nombre, clave } para el
// idioma indicado ("es" por defecto).
function flattenDeck(lang) {
  lang = lang === "en" ? "en" : "es";
  const cards = [];
  ARCANO_DORADO_DECK.mayores[lang].forEach(m => {
    cards.push({ nombre: m.nombre, clave: m.clave, tipo: "mayor" });
  });
  const suits = ARCANO_DORADO_DECK.menores[lang];
  const asLabel = lang === "en" ? "Ace" : "As";
  Object.keys(suits).forEach(suit => {
    Object.keys(suits[suit]).forEach(rank => {
      const isNumber = !isNaN(rank);
      const label = isNumber
        ? `${rank} ${lang === "en" ? "of" : "de"} ${suit}`
        : `${rank} ${lang === "en" ? "of" : "de"} ${suit}`;
      const displayLabel = rank === "As" ? `${asLabel} ${lang === "en" ? "of" : "de"} ${suit}` : label;
      cards.push({ nombre: displayLabel, clave: suits[suit][rank], tipo: "menor" });
    });
  });
  return cards;
}

const ARCANO_DORADO_FULL_DECK_ES = flattenDeck("es");
const ARCANO_DORADO_FULL_DECK_EN = flattenDeck("en");

// Devuelve la tirada (label + posiciones + nº de cartas) en el idioma dado.
function getTirada(id, lang) {
  lang = lang === "en" ? "en" : "es";
  const t = ARCANO_DORADO_DECK.tiradas[id];
  if (!t) return null;
  return { cartas: t.cartas, producto: t.producto, ...t[lang] };
}

function getFullDeck(lang) {
  return lang === "en" ? ARCANO_DORADO_FULL_DECK_EN : ARCANO_DORADO_FULL_DECK_ES;
}
