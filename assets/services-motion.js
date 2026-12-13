(() => {
  "use strict";
  if (!window.IntersectionObserver || !window.matchMedia) return;

  function preparePhotos() {
    const desktop = matchMedia("(min-width: 992px) and (min-height: 300px) and (prefers-reduced-motion: no-preference)");
    if (!desktop.matches) return;

    // A short pass during a jump or fling saves the entrance for a later visit.
    const timers = new Map();
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        clearTimeout(timers.get(target));
        timers.delete(target);
        if (!isIntersecting) continue;
        timers.set(target, setTimeout(() => {
          observer.unobserve(target);
          timers.delete(target);
          target.classList.remove("photo-ready");
        }, 100));
      }
    }, { rootMargin: "-96px 0px -120px" });

    // Leave photos already in view alone, including on restored scroll.
    const panels = document.querySelectorAll("#service-selector .premium-service-media");
    const upcoming = [...panels].filter(panel => {
      const rect = panel.getBoundingClientRect();
      return rect.top >= innerHeight || rect.bottom <= 0;
    });
    for (const panel of upcoming) {
      observer.observe(panel);
      panel.classList.add("photo-ready");
    }
  }

  // The heading can wrap differently once Poppins replaces the fallback font.
  if (document.fonts) document.fonts.ready.then(preparePhotos);
  else preparePhotos();
})();
