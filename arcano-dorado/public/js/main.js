// Arcano Dorado — comportamiento compartido del sitio

// Se captura de forma síncrona (document.currentScript solo es válido
// mientras este archivo se está ejecutando, no dentro de callbacks
// posteriores como DOMContentLoaded).
var ARCANO_MAIN_SCRIPT_TAG = document.currentScript;

// Pequeña ayuda para recorrer NodeList sin depender de
// NodeList.prototype.forEach (no disponible en todos los entornos).
function arcanoForEach(nodeList, callback) {
  for (var i = 0; i < nodeList.length; i++) {
    callback(nodeList[i], i);
  }
}

document.addEventListener('DOMContentLoaded', function () {

  // Cada bloque va en su propio try/catch: si algo falla en uno, los
  // demás (incluido el botón de sonido) siguen funcionando igual.

  try {
    // Menú móvil
    var toggle = document.querySelector('.menu-toggle');
    var links = document.querySelector('nav.links');
    if (toggle && links) {
      toggle.addEventListener('click', function () {
        links.classList.toggle('open');
      });
    }
  } catch (e) { /* no romper el resto de la página */ }

  try {
    // Inserta el SVG del compás dorado en cada .compass vacío (uso
    // puramente decorativo: divisores, iconos de pasos, etc.)
    arcanoForEach(document.querySelectorAll('.compass'), function (el) {
      if (el.dataset.filled) return;
      el.dataset.filled = '1';
      el.innerHTML =
        '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
        '<g class="ring">' +
        '<circle cx="50" cy="50" r="46" fill="none" stroke="#c9a227" stroke-width="1"/>' +
        '<g fill="#c9a227">' +
        '<polygon points="50,4 55,45 50,50 45,45"/>' +
        '<polygon points="50,96 55,55 50,50 45,55"/>' +
        '<polygon points="4,50 45,45 50,50 45,55"/>' +
        '<polygon points="96,50 55,45 50,50 55,55"/>' +
        '</g>' +
        '</g>' +
        '<circle cx="50" cy="50" r="6" fill="none" stroke="#e8cf7b" stroke-width="1.2"/>' +
        '</svg>';
    });
  } catch (e) { /* no romper el resto de la página */ }

  // (El emblema de marca ahora es una etiqueta <img> real y estática
  // en cada página — más rápida de cargar, mejor para SEO/accesibilidad
  // y no depende de que el JS termine de ejecutarse. Ver css .brand-emblem.)

  try {
    // Marca el enlace activo de navegación
    var path = location.pathname.split('/').pop() || 'index.html';
    arcanoForEach(document.querySelectorAll('nav.links a[href]'), function (a) {
      if (a.getAttribute('href') === path) a.classList.add('active');
    });
  } catch (e) { /* no romper el resto de la página */ }

  // ---------------------------------------------------------------
  // AMBIENTE SONORO — "Cámara de Arkan"
  // ---------------------------------------------------------------
  // Botón discreto, presente en todas las páginas (se inyecta desde
  // aquí para no tener que repetir el mismo HTML en 25 archivos).
  // Reglas que sigue, tal como se pidió:
  //   - NUNCA se reproduce automáticamente al cargar la página.
  //   - Solo empieza a sonar cuando la persona pulsa el botón.
  //   - Volumen inicial bajo (15%).
  //   - Fácil de pausar: el mismo botón alterna reproducir/pausar.
  //   - No se intenta "reanudar automáticamente" al cambiar de página,
  //     porque equivaldría a un autoplay encubierto y la mayoría de
  //     navegadores lo bloquean igualmente sin un gesto del usuario.
  try {
    var depthPrefix = '';
    if (ARCANO_MAIN_SCRIPT_TAG) {
      var src = ARCANO_MAIN_SCRIPT_TAG.getAttribute('src') || '';
      var m = src.match(/^(\.\.\/)*/);
      if (m) depthPrefix = m[0];
    }

    var lang = (document.documentElement.lang || 'es').indexOf('en') === 0 ? 'en' : 'es';
    var LABELS = {
      es: { on: 'Silenciar ambiente sonoro', off: 'Activar ambiente sonoro' },
      en: { on: 'Mute ambient sound', off: 'Enable ambient sound' }
    };

    var audio = document.createElement('audio');
    audio.id = 'ambient-audio';
    audio.loop = true;
    audio.preload = 'none';
    audio.src = depthPrefix + 'assets/audio/arkan-ambiente.mp3';
    audio.volume = 0.15;

    var btn = document.createElement('button');
    btn.className = 'sound-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', LABELS[lang].off);
    btn.title = LABELS[lang].off;
    btn.innerHTML = '<span class="sound-icon" aria-hidden="true">\u266A</span>';

    btn.addEventListener('click', function () {
      if (audio.paused) {
        audio.volume = 0.15;
        var playResult = audio.play();
        if (playResult && typeof playResult.catch === 'function') {
          playResult.catch(function () {
            // Si el navegador bloquea la reproducción por política de
            // autoplay (no debería ocurrir tras un clic real), no rompe
            // nada: el botón simplemente vuelve a su estado apagado.
            btn.classList.remove('playing');
            btn.setAttribute('aria-pressed', 'false');
          });
        }
        btn.classList.add('playing');
        btn.setAttribute('aria-pressed', 'true');
        btn.title = LABELS[lang].on;
        btn.setAttribute('aria-label', LABELS[lang].on);
      } else {
        audio.pause();
        btn.classList.remove('playing');
        btn.setAttribute('aria-pressed', 'false');
        btn.title = LABELS[lang].off;
        btn.setAttribute('aria-label', LABELS[lang].off);
      }
    });

    document.body.appendChild(audio);
    document.body.appendChild(btn);
  } catch (e) { /* no romper el resto de la página */ }

});
