/* Modo ligero automático (compartido por la portada, ZODI y db.rodrigonegrete.es: es el mismo archivo).
   1) Mide la fluidez real al arrancar y al bajar; si va a tirones dos veces seguidas pone html.ligero y cada web apaga sus efectos caros.
   2) Pausa las animaciones CSS de las secciones que no están en pantalla.
   Probar a mano: ?ligero=1 lo enciende, ?ligero=0 lo apaga. Se recuerda solo durante la visita. */
(function () {
  var h = document.documentElement, K = 'rn-ligero', q = (/[?&]ligero=([01])/.exec(location.search) || [])[1], saved;
  try { saved = sessionStorage.getItem(K); } catch (e) {}
  var st = document.createElement('style');
  st.textContent = '.fuera,.fuera::before,.fuera::after,.fuera *,.fuera *::before,.fuera *::after{animation-play-state:paused!important}' +
    'html.ligero *,html.ligero *::before,html.ligero *::after,html.ligero *::backdrop{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';
  document.head.appendChild(st);

  var on = false, raf = 0, last = 0, sum = 0, n = 0, bad = 0, until = 0;
  function ligero() {
    if (on) return; on = true;
    h.classList.add('ligero');
    try { sessionStorage.setItem(K, '1'); } catch (e) {}
    dispatchEvent(new Event('rn-ligero'));
  }
  function frame(t) {
    var gap = t - last; last = t; raf = 0;
    if (on || document.hidden) return;
    if (gap > 0 && gap < 250) { sum += gap; n++; }            // los parones sueltos (pestaña oculta, carga) no cuentan
    if (n === 45) { bad = sum / n > 25 ? bad + 1 : 0; sum = n = 0; if (bad === 2) return ligero(); }   // menos de 40 imágenes por segundo
    if (t < until) raf = requestAnimationFrame(frame);
  }
  function measure(ms) {
    until = Math.max(until, performance.now() + ms);
    if (!raf && !on) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function pausar() {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('fuera', !e.isIntersecting); }); }, { rootMargin: '200px' });
    document.querySelectorAll('section,footer').forEach(function (s) { if (!s.parentElement.closest('section,footer')) io.observe(s); });
  }

  if (q === '0') { try { sessionStorage.removeItem(K); } catch (e) {} }
  else if (q === '1' || saved === '1') ligero();
  function arranca() {
    setTimeout(pausar, 1500);
    if (q === '0' || on) return;
    setTimeout(function () { measure(4000); }, 4000);          // tras la carga y la intro
    addEventListener('scroll', function () { if (performance.now() > 4000) measure(400); }, { passive: true });
  }
  document.readyState === 'complete' ? arranca() : addEventListener('load', arranca, { once: true });
})();
