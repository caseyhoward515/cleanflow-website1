/* Home only. Every destination and control is visible before enhancement. */
(() => {
  "use strict";

  const home = document.querySelector("main[data-home-motion]");
  if (!home || !window.matchMedia || !window.IntersectionObserver) return;

  // A fold or rotation reflows the sections above the calculator. Follow
  // only an already visible, pending request, and yield to the next input.
  window.addEventListener("submit", event => {
    if (event.target.id !== "cleaningQuoteForm") return;
    const button = event.target.querySelector('button[type="submit"][aria-busy="true"]');
    if (!button) return;
    const headerBottom = () => document.getElementById("header").getBoundingClientRect().bottom;
    const initial = button.getBoundingClientRect();
    if (initial.bottom <= headerBottom() || initial.top >= innerHeight) return;

    let width = innerWidth;
    const watching = new AbortController();
    const { signal } = watching;
    const finished = new MutationObserver(stop);
    function stop() {
      watching.abort();
      finished.disconnect();
    }
    finished.observe(button, { attributes: true, attributeFilter: ["aria-busy"] });
    for (const type of ["wheel", "pointerdown", "touchstart", "keydown", "focusin", "pagehide"]) {
      window.addEventListener(type, stop, { signal, passive: true });
    }
    window.addEventListener("resize", () => {
      if (width === innerWidth) return;
      width = innerWidth;
      requestAnimationFrame(() => {
        if (signal.aborted) return;
        const rect = button.getBoundingClientRect();
        if (rect.top < headerBottom() || rect.bottom > innerHeight) {
          button.scrollIntoView({ block: "center", behavior: "instant" });
        }
      });
    }, { signal });
  });

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const pending = new Set();
  const active = new Set();
  const watched = [
    "#hero", "#quoteFormTitle", "#quoteForm .form-submit button",
    ".home-field-photo", ".home-field-photo-note", ".gc-invite-copy",
    ".gc-mini-step", "#gcStartBtn", ".process .step", ".service-card",
    ".cf-drain-scene", "#cleaningCalculatorTitle", ".cleaning-calculator-card",
    ".signs-grid", ".benefits-grid"
  ].join(", ");
  let frame, landing, moving = false;
  let lastY = scrollY;
  let lastTime = performance.now();

  function finish(item) {
    item.classList.remove("cf-arrive");
    item.style.removeProperty("--cf-delay");
    active.delete(item);
  }

  function introSeen() {
    try {
      const key = "cleanflow.waterIntro";
      if (sessionStorage.getItem(key)) return true;
      sessionStorage.setItem(key, "seen");
    } catch {
      // Storage is optional. The observer still retires this page's intro.
    }
    return false;
  }

  function reveal() {
    frame = 0;
    if (moving || reduce.matches || document.hidden ||
        document.body.matches(".menu-open, .radial-menu-open") ||
        document.querySelector("dialog[open]")) return;

    const header = document.getElementById("header").getBoundingClientRect().bottom;
    const groups = new Map();
    for (const target of pending) {
      const rect = target.getBoundingClientRect();
      const visible = Math.min(innerHeight, rect.bottom) - Math.max(header, rect.top);
      // Let the outlet come into view before spending the water sequence.
      const needed = target.matches(".cf-drain-scene")
        ? Math.min(rect.height, innerHeight - header) * .72
        : Math.min(rect.height * .65, 72);
      if (visible <= 0 || visible < needed) continue;
      // The calculator borders the cutaway. Don't play both water paths
      // just because the top of the calculator peeks out below the buttons.
      if (target.id === "cleaningCalculatorTitle" &&
          innerHeight - rect.top < Math.min(rect.height + 52, (innerHeight - header) / 2)) continue;
      observer.unobserve(target);
      pending.delete(target);
      const item = target.id === "quoteFormTitle" ? target.closest("form") : target;

      // A field or menu someone is already using must stay put.
      if (item.id === "hero" && (scrollY > 30 || introSeen())) continue;
      if (item.closest("form:focus-within") || item.closest("#calculator")?.querySelector("form:focus-within") ||
          item.querySelector("a:focus, button:focus, input:focus, select:focus")) continue;
      if (item.matches(".gc-mini-step, .step, .service-card")) {
        const order = groups.get(item.parentElement) || 0;
        item.style.setProperty("--cf-delay", (order * 80) + "ms");
        groups.set(item.parentElement, order + 1);
      }
      active.add(item);
      item.classList.add("cf-arrive");
      // Remove the trigger after the longest sequence. A motion
      // preference change must never restart a completed animation.
      setTimeout(() => finish(item), 1900);
    }
  }

  function requestReveal() {
    if (!frame && pending.size && !moving) frame = requestAnimationFrame(reveal);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) pending.add(entry.target);
      else pending.delete(entry.target);
    }
    requestReveal();
  }, { rootMargin: "-56px 0px -32px" });

  // Ignore flyovers from a shortcut or a fast flick. Only retire an entrance
  // when the visitor actually lands on it, even when scrolling back up.
  function waitForLanding() {
    moving = true;
    clearTimeout(landing);
    landing = setTimeout(() => {
      moving = false;
      requestReveal();
    }, 125);
  }
  document.addEventListener("click", event => {
    if (event.target.closest('a[href^="#"], .back-to-top')) waitForLanding();
  }, true);
  window.addEventListener("scroll", () => {
    const now = performance.now();
    const y = scrollY;
    const speed = Math.abs(y - lastY) / Math.max(16, Math.min(80, now - lastTime));
    if (moving || speed > 2.4) waitForLanding();
    else requestReveal();
    lastTime = now;
    lastY = y;
  }, { passive: true });
  window.addEventListener("resize", requestReveal);

  function stopAtControl(event) {
    if (!event.target.closest("a, button, input, select, textarea, summary, label")) return;
    const section = event.target.closest("section");
    if (!section) return;
    for (const item of active) {
      if (section.contains(item)) finish(item);
    }
  }
  home.addEventListener("pointerdown", stopAtControl, { passive: true });
  home.addEventListener("focusin", stopAtControl);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) active.forEach(finish);
    else requestReveal();
  });
  window.addEventListener("pageshow", requestReveal);
  // A menu may open and close without changing the scroll position.
  new MutationObserver(requestReveal).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("close", requestReveal, true);

  // Tilt only a hovered service card. Its links remain stationary on touch,
  // when tabbing through the page, and for visitors who prefer less motion.
  const grid = home.querySelector("#services-overview .grid");
  let card, tiltFrame;
  function resetTilt() {
    cancelAnimationFrame(tiltFrame);
    if (!card) return;
    card.style.removeProperty("--cf-x");
    card.style.removeProperty("--cf-y");
    card = null;
  }
  grid.addEventListener("pointermove", event => {
    if (reduce.matches || !fine.matches || event.pointerType !== "mouse") return;
    const tile = event.target.closest(".service-card");
    if (tile !== card) resetTilt();
    if (!tile) return;
    card = tile;
    cancelAnimationFrame(tiltFrame);
    tiltFrame = requestAnimationFrame(() => {
      const box = tile.getBoundingClientRect();
      const angle = fraction => Math.max(-3, Math.min(3, (fraction - .5) * 6)) + "deg";
      tile.style.setProperty("--cf-x", angle(1 - (event.clientY - box.top) / box.height));
      tile.style.setProperty("--cf-y", angle((event.clientX - box.left) / box.width));
    });
  }, { passive: true });
  grid.addEventListener("pointerleave", resetTilt);
  grid.addEventListener("focusin", event => {
    if (event.target.matches(":focus-visible")) resetTilt();
  });
  fine.addEventListener("change", resetTilt);

  function setMotion() {
    if (reduce.matches) {
      active.forEach(finish);
      resetTilt();
    } else requestReveal();
  }
  reduce.addEventListener("change", setMotion);
  home.querySelectorAll(watched).forEach(item => observer.observe(item));
})();
