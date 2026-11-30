/* ==========================================================================
   MAFEZ Spa — Animaciones: revelado al hacer scroll y microinteracciones
   Capa aislada: NO modifica js/mafez.js, la API ni el formulario. Solo agrega/retira clases
   prefijadas "mafez-anim-*". Si este archivo falla o se elimina, la web queda 100% visible.
   Duraciones, retrasos y curvas se ajustan en css/mafez-animations.css (variables).
   ========================================================================== */
(() => {
  'use strict';

  const CONFIG = {
    // Bloques que aparecen al hacer scroll (solo si están bajo la pantalla al cargar)
    revealSelectors: [
      '.trust-strip__inner',
      '.section-header',
      '.practice-row',
      '.methodology-visual',
      '.cycle-tab',
      '.cycle-detail',
      '.simulator-controls',
      '.result-card',
      '.plan-card',
      '.bespoke-banner',
      '.faq-layout__intro',
      '.faq-item',
      '.contact-info',
      '.contact-form-wrap',
      '.site-footer__brand',
      '.site-footer__col'
    ],
    // Cifras que hacen un destello breve cuando cambian (simulador / calculadora)
    flashSelectors: ['#simUfTotal', '#simPlanName', '#simClpEquivalent', '#f29TotalPay'],
    rootMargin: '0px 0px -4% 0px', // dispara apenas el bloque asoma por abajo
    alreadyVisibleRatio: 0.94,     // si arranca por encima de este % de la pantalla, no se anima
    maxStagger: 4,                 // máximo de escalones entre bloques que aparecen juntos
    safetyCleanupMs: 1800          // respaldo: limpia clases si 'animationend' no se dispara
  };

  const CLS = {
    gate: 'mafez-anim',
    reveal: 'mafez-anim-reveal',
    in: 'mafez-anim-in',
    swap: 'mafez-anim-swap',
    flash: 'mafez-anim-flash'
  };
  const STEP_VAR = '--mafez-anim-i';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sin la marca del <head> o con movimiento reducido: no se agrega nada (todo queda visible)
  if (!root.classList.contains(CLS.gate) || reduceMotion) return;

  /** Reinicia una animación CSS añadiendo la clase un instante. */
  function retrigger(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth; // fuerza reflow para reiniciar
    el.classList.add(className);
    const clean = () => el.classList.remove(className);
    el.addEventListener('animationend', clean, { once: true });
    setTimeout(clean, CONFIG.safetyCleanupMs);
  }

  /* ---------- 1. Revelado en scroll con IntersectionObserver ---------- */
  function initScrollReveal() {
    if (!('IntersectionObserver' in window)) return; // sin soporte: queda todo visible

    const pending = new Set();

    const restore = (el) => {
      el.classList.remove(CLS.reveal, CLS.in);
      el.style.removeProperty(STEP_VAR);
    };

    const show = (el, stepIndex, animate) => {
      if (!animate) {
        restore(el);
        return;
      }
      el.style.setProperty(STEP_VAR, String(stepIndex));
      el.classList.add(CLS.in);
      const done = () => restore(el);
      el.addEventListener('animationend', (e) => { if (e.target === el) done(); }, { once: true });
      setTimeout(done, CONFIG.safetyCleanupMs + stepIndex * 120);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const ready = entries
          .filter((e) => e.isIntersecting || e.boundingClientRect.top < 0)
          .sort((a, b) => (a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

        ready.forEach((entry, i) => {
          const el = entry.target;
          const passedAbove = entry.boundingClientRect.bottom < 0; // ya quedó arriba (salto por ancla)
          show(el, Math.min(i, CONFIG.maxStagger), !passedAbove);
          pending.delete(el);
          observer.unobserve(el); // una sola vez por elemento
        });
      },
      { rootMargin: CONFIG.rootMargin, threshold: 0 }
    );

    document.querySelectorAll(CONFIG.revealSelectors.join(',')).forEach((el) => {
      if (el.getClientRects().length === 0) return; // oculto (p. ej. panel F29): se deja visible
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * CONFIG.alreadyVisibleRatio) return; // ya a la vista o arriba
      el.classList.add(CLS.reveal);
      pending.add(el);
      observer.observe(el);
    });

    // Respaldo liviano en scroll/resize: garantiza que saltos rápidos por ancla nunca dejen bloques ocultos
    let rafId = 0;
    const sweepVisible = () => {
      rafId = 0;
      if (pending.size === 0) return;
      const threshold = window.innerHeight * 0.98;
      let step = 0;
      pending.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          const passedAbove = rect.bottom < 0;
          show(el, Math.min(step++, CONFIG.maxStagger), !passedAbove);
          pending.delete(el);
          observer.unobserve(el);
        }
      });
    };
    const onScrollOrResize = () => {
      if (!rafId && pending.size > 0) rafId = window.requestAnimationFrame(sweepVisible);
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    window.addEventListener('hashchange', onScrollOrResize);

    // Impresión / exportar a PDF: mostrar todo lo pendiente
    window.addEventListener('beforeprint', () => {
      pending.forEach((el) => { restore(el); observer.unobserve(el); });
      pending.clear();
    });
  }

  /* ---------- 2. Cambio de etapa en el ciclo mensual ---------- */
  function initCycleSwap() {
    // Delegado en document: corre después del manejador de js/mafez.js (que ya actualizó el texto)
    document.addEventListener('click', (e) => {
      const tab = e.target.closest && e.target.closest('.cycle-tab');
      if (tab) retrigger(document.getElementById('cycleDetailPanel'), CLS.swap);
    });
  }

  /* ---------- 3. Destello al cambiar cifras del simulador ---------- */
  function initValueFlash() {
    if (!('MutationObserver' in window)) return;
    CONFIG.flashSelectors.forEach((sel) => {
      const el = document.querySelector(sel);
      if (!el) return;
      let last = el.textContent;
      new MutationObserver(() => {
        const now = el.textContent;
        if (now === last) return; // solo si el valor realmente cambió
        last = now;
        retrigger(el, CLS.flash);
      }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  function init() {
    initScrollReveal();
    initCycleSwap();
    initValueFlash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
