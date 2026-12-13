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
  // Observe the photo, service name and link separately. They can be a
  // screen apart on a phone, especially with larger text.
  const watched = [
    "#hero", "#quoteFormTitle", "#quoteForm .form-submit button",
    ".home-field-photo", ".home-field-photo-note", ".gc-invite-copy h2",
    ".gc-mini-step", "#gcStartBtn", ".process .step",
    "#services-overview .section-header h2", "#services-overview .service-card",
    "#services-overview .service-content h3", "#services-overview .service-btn",
    ".cf-drain-scene", "#cleaningCalculatorTitle", ".cleaning-calculator-card",
    ".sign-card", ".benefit-card", "#contact .btn"
  ].join(", ");
  const pending = new Set();
  const active = new Set();
  const starts = new WeakMap();
  let frame, landing, moving = false, jumping = false;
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

  function threshold(item, rect, room) {
    const height = Math.min(rect.height, room);
    if (item.matches(".cf-drain-scene")) return height * .72;
    if (item.matches(".service-card")) return Math.min(148, height * .50);
    if (item.matches(".home-field-photo")) return Math.min(185, height * .55);
    if (item.matches(".benefit-card, .step, .sign-card, .gc-mini-step")) return height * .52;
    if (item.matches(".cleaning-calculator-card")) return Math.min(124, height * .58);
    return height * .92;
  }

  // A wrapped title can enter later than a neighbor. Use the physical
  // column even when those observations arrive in different frames.
  function column(row) {
    if (!row.matches(".service-card, .step, .benefit-card, .sign-card")) return 0;
    let index = 0;
    for (let prev = row.previousElementSibling; prev && prev.offsetTop === row.offsetTop; prev = prev.previousElementSibling) {
      index++;
    }
    return Math.min(index, 3);
  }

  function reveal() {
    frame = 0;
    if (moving || reduce.matches || document.hidden ||
        document.body.matches(".menu-open, .radial-menu-open") ||
        document.querySelector("dialog[open]")) return;

    const header = document.getElementById("header").getBoundingClientRect().bottom;
    const room = innerHeight - header;
    if (room <= 0) return;
    const ready = [];
    // Read layout first. Nothing near a button is moved to make a measurement.
    for (const item of pending) {
      const rect = item.getBoundingClientRect();
      // A visitor coming back up from the calculator encounters the link
      // first. Save the photo entrance until the image itself is in view.
      const bottom = item.matches(".service-card")
        ? rect.top + item.querySelector(".service-image").offsetHeight : rect.bottom;
      const visible = Math.min(innerHeight, bottom) - Math.max(header, rect.top);
      if (visible <= 0 || visible < threshold(item, rect, room)) continue;
      if (item.id === "cleaningCalculatorTitle" &&
          innerHeight - rect.top < Math.min(rect.height + 52, room / 2)) continue;
      const row = item.closest(".service-card") || item;
      ready.push({ item, row, index: column(row), top: rect.top, left: rect.left });
    }

    // Stagger only actual neighbors in a row. A stacked phone card does
    // not have to wait for cards that were on a previous screen.
    ready.sort((a, b) => a.top - b.top || a.left - b.left);
    const now = performance.now();
    let mini = 0;
    for (const { item, row, index } of ready) {
      observer.unobserve(item);
      pending.delete(item);
      item.classList.remove("cf-wait");
      if (item.id === "hero" && (scrollY > 30 || introSeen())) continue;
      if (item.closest("form:focus-within, .service-card:focus-within, .sign-card.active") ||
          item.closest("#calculator")?.querySelector("form:focus-within") ||
          (item.id !== "cleaningCalculatorTitle" && item.matches(":focus-within"))) continue;

      let delay = index * (row.matches(".sign-card") ? 105 : 165);
      // Keep a short lead between cues on a direct landing. During a slow
      // read that time has already passed, so there's no additional wait.
      function after(previous, gap) {
        if (starts.has(previous)) delay = Math.max(delay, starts.get(previous) + gap - now);
      }
      if (item.matches(".gc-mini-step")) delay = mini++ * 110;
      if (item.matches(".service-content h3")) after(row, 210);
      if (item.matches(".service-btn")) after(row.querySelector("h3"), 320);
      if (item.id === "gcStartBtn") after(home.querySelector(".gc-invite-copy h2"), 590);
      if (item.matches(".cleaning-calculator-card")) after(home.querySelector("#cleaningCalculatorTitle"), 220);
      starts.set(item, now + delay);
      if (delay || row !== item) item.style.setProperty("--cf-delay", delay + "ms");
      active.add(item);
      item.classList.add("cf-arrive");
      setTimeout(() => finish(item), 1900 + delay);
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
  });

  // Let a shortcut or fast fling pass over sections without spending their
  // entrances. A normal slow swipe continues to reveal content as it moves.
  function waitForLanding() {
    moving = true;
    clearTimeout(landing);
    landing = setTimeout(() => {
      moving = false;
      jumping = false;
      requestReveal();
    }, 125);
  }
  document.addEventListener("click", event => {
    if (event.target.closest('a[href^="#"], .back-to-top')) {
      jumping = true;
      waitForLanding();
    }
  }, true);
  window.addEventListener("scroll", () => {
    const now = performance.now();
    const y = scrollY;
    const speed = Math.abs(y - lastY) / Math.max(16, Math.min(80, now - lastTime));
    if (jumping || speed > 2.4) waitForLanding();
    else {
      if (moving) {
        clearTimeout(landing);
        moving = false;
      }
      requestReveal();
    }
    lastTime = now;
    lastY = y;
  }, { passive: true });
  window.addEventListener("resize", requestReveal);

  function stopAtControl(event) {
    if (!event.target.closest("a, button, input, select, textarea, summary, label")) return;
    const area = event.target.closest(".service-card, .sign-card, section");
    if (!area) return;
    // Pressing a control should stop an accent, never jerk a whole row into place.
    for (const item of active) {
      if (area.contains(item) && item.matches("a, button, #cleaningCalculatorTitle")) finish(item);
    }
  }
  home.addEventListener("pointerdown", stopAtControl, { passive: true });
  home.addEventListener("focusin", stopAtControl);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) active.forEach(finish);
    else requestReveal();
  });
  window.addEventListener("pageshow", requestReveal);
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
      home.querySelectorAll(".cf-wait").forEach(item => item.classList.remove("cf-wait"));
      resetTilt();
    } else requestReveal();
  }
  reduce.addEventListener("change", setMotion);
  const items = [...home.querySelectorAll(watched)];
  items.forEach(item => observer.observe(item));
  // Prepare only offscreen content. A delayed script, a restored scroll
  // position or a deep link must never pull painted text back down the page.
  if (!reduce.matches) {
    items.filter(item => item.getBoundingClientRect().top >= innerHeight)
      .forEach(item => item.classList.add("cf-wait"));
  }
})();
