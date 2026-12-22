/* Home only. Every destination and control is visible before enhancement. */
(() => {
  "use strict";

  const home = document.querySelector("main[data-home-motion]");
  if (!home || !window.matchMedia || !window.IntersectionObserver) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  // Observe the photo, service name and link separately. They can be a
  // screen apart on a phone, especially with larger text.
  const watched = [
    "#hero",
    ".home-field-photo", ".home-field-photo-note", ".gc-invite-copy h2",
    ".gc-mini-step", ".process .step",
    "#services-overview .section-header h2", "#services-overview .service-card",
    "#services-overview .service-content h3", "#services-overview .service-btn",
    ".cf-drain-scene", "#cleaningCalculatorTitle",
    ".sign-card", ".benefit-card"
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

  function threshold(item, rect, room, header) {
    // The sticky header covers part of the hero even at the very top.
    // Only count the part that can actually fit below it on first paint.
    if (item.id === "hero") return Math.min(room, rect.bottom - header) * .9;
    const height = Math.min(rect.height, room);
    if (item.matches(".cf-drain-scene")) return height * .72;
    if (item.matches(".service-card")) return Math.min(148, height * .50);
    if (item.matches(".home-field-photo")) return Math.min(185, height * .55);
    if (item.matches(".benefit-card, .step, .sign-card, .gc-mini-step")) return height * .52;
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
      if (visible <= 0 || visible < threshold(item, rect, room, header)) continue;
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
      if (item.id === "hero" && (scrollY > 30 || location.hash || introSeen())) continue;
      if (item.closest("form:focus-within, .service-card:focus-within, .sign-card.active") ||
          item.closest("#calculator")?.querySelector("form:focus-within") ||
          (item.id !== "cleaningCalculatorTitle" && item.matches(":focus-within"))) continue;

      let delay = index * 80;
      // Keep a short lead between cues on a direct landing. During a slow
      // read that time has already passed, so there's no additional wait.
      function after(previous, gap) {
        if (starts.has(previous)) delay = Math.max(delay, starts.get(previous) + gap - now);
      }
      if (item.matches(".gc-mini-step")) delay = mini++ * 80;
      if (item.matches(".service-content h3")) after(row, 160);
      if (item.matches(".service-btn")) after(row.querySelector("h3"), 240);
      starts.set(item, now + delay);
      if (delay || row !== item) item.style.setProperty("--cf-delay", delay + "ms");
      active.add(item);
      item.classList.add("cf-arrive");
      setTimeout(() => finish(item), (item === scene ? 2300 : 1900) + delay);
      if (item === scene) sceneArrived(delay);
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

  // Only the backdrop and photo follow the mouse. Text and links stay fixed.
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
    if (tile?.querySelector(":focus-visible")) return resetTilt();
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

  // Clone 70: the drain scene keeps the water flowing while it is on screen.
  // The first pass draws the pipe; each repeat only sends the water to the
  // pop-up emitter. Meanwhile the Services heartbeat rests, so this card
  // holds the only moving cue on screen.
  const scene = home.querySelector(".cf-drain-scene");
  const trigger = document.querySelector(".floating-service-trigger");
  const FLOW_EVERY = 4000, FLOW_RUN = 2300, BEAT = 6000, BEAT_RINGS = 3500;
  let sceneRatio = 0, flowReady = false, flowing = false, flowTimer, flowEnd, restTimer;

  function canFlow() {
    return flowReady && sceneRatio >= .7 && !reduce.matches && !document.hidden &&
      !scene.classList.contains("cf-arrive") &&
      !document.body.matches(".menu-open, .radial-menu-open");
  }

  // Runs end before the next tick, so adding the class always starts a fresh
  // animation without forcing a layout.
  function tick() {
    if (canFlow()) {
      scene.classList.add("cf-flow");
      clearTimeout(flowEnd);
      flowEnd = setTimeout(() => scene.classList.remove("cf-flow"), FLOW_RUN);
    }
    flowTimer = setTimeout(tick, FLOW_EVERY);
  }

  function sceneArrived(delay) {
    flowReady = true;
    if (flowing) {
      clearTimeout(flowTimer);
      flowTimer = setTimeout(tick, FLOW_EVERY + delay);
    }
  }

  function heartbeat() {
    return trigger?.getAnimations?.().find(a => a.animationName === "services-heartbeat");
  }

  // Rest only between rings, so a ring never vanishes halfway out.
  function restServices(want) {
    clearTimeout(restTimer);
    if (!want) {
      document.body.classList.remove("services-rest");
      return;
    }
    if (document.body.classList.contains("services-rest")) return;
    const beat = heartbeat();
    const t = beat && beat.playState === "running" ? beat.currentTime % BEAT : BEAT;
    if (t >= BEAT_RINGS) document.body.classList.add("services-rest");
    else restTimer = setTimeout(() => restServices(true), BEAT_RINGS - t + 20);
  }

  if (scene) {
    new IntersectionObserver(([entry]) => {
      sceneRatio = entry.isIntersecting ? entry.intersectionRatio : 0;
      restServices(sceneRatio >= .3);
      if (sceneRatio >= .7 && !flowing) {
        flowing = true;
        flowTimer = setTimeout(tick, flowReady ? 600 : FLOW_EVERY);
      } else if (sceneRatio < .7 && flowing) {
        flowing = false;
        clearTimeout(flowTimer);
      }
    }, { threshold: [0, .3, .7, 1] }).observe(scene);
  }

  function setMotion() {
    if (reduce.matches) {
      active.forEach(finish);
      home.querySelectorAll(".cf-wait").forEach(item => item.classList.remove("cf-wait"));
      resetTilt();
    } else requestReveal();
  }
  reduce.addEventListener("change", setMotion);

  // Clone 87: snow falls only while the winter offer is on screen.
  const winter = home.querySelector("#special-offer");
  if (winter) new IntersectionObserver(([entry]) => {
    winter.classList.toggle("is-snowing", entry.isIntersecting);
  }).observe(winter);
  const items = [...home.querySelectorAll(watched)];
  items.forEach(item => observer.observe(item));
  // Prepare only offscreen content. A delayed script, a restored scroll
  // position or a deep link must never pull painted text back down the page.
  if (!reduce.matches) {
    items.filter(item => item.getBoundingClientRect().top >= innerHeight)
      .forEach(item => item.classList.add("cf-wait"));
  }
})();

/* Clone 73. The existing button, tab, shortcut and jump handlers own all actions. */
(() => {
  "use strict";
  const signs = document.querySelector("main[data-home-motion] #signs");
  const guide = document.querySelector("main[data-home-motion] #calendar");
  if (!signs || !guide) return;

  // Focus only. Let the original toggle and delegated jump run exactly once.
  signs.addEventListener("click", event => {
    const toggle = event.target.closest('.sign-toggle[aria-expanded="true"]');
    if (toggle && toggle.closest(".sign-card").querySelector(".sign-content").contains(document.activeElement)) {
      toggle.focus({ preventScroll: true });
    }
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey ||
        event.metaKey || event.shiftKey || !event.target.closest('.cf73-next[href="#gutter-checkup"]')) return;

    // When the invitation is hidden, visit() can't focus its H2. Leave focus on
    // the current question, result or receipt without opening the phone keyboard.
    if (!document.querySelector("#gcInvite.is-hidden")) return;
    const heading = [...document.querySelectorAll("#cleanFlowCheckup h3")].find(h => h.getClientRects().length);
    if (!heading) return;
    if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, true);

  if (!window.matchMedia || !window.IntersectionObserver || !window.MutationObserver) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const forced = matchMedia("(forced-colors: active)");
  const header = document.getElementById("header");
  const covered = () => document.hidden || document.body.matches(".menu-open, .radial-menu-open") ||
    !!document.querySelector("dialog[open]");
  const still = () => reduced.matches || forced.matches || covered();

  function visible(el) {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.top >= (header?.getBoundingClientRect().bottom || 0) &&
      r.bottom <= innerHeight;
  }

  // A card can arrive before the whole plus is visible. Remember the icon's
  // start time and wait for both signals. A press retires the cue immediately.
  const arrivals = new WeakMap();
  const used = new WeakSet();
  const pulses = new Map();
  function retire(row) {
    used.add(row);
    pulses.get(row)?.cancel();
    pulses.delete(row);
  }
  function cue(row) {
    if (used.has(row)) return;
    if (row.matches(".active, :focus-within")) return retire(row);
    if (!arrivals.has(row) && row.classList.contains("cf-arrive")) {
      const delay = parseFloat(row.style.getPropertyValue("--cf-delay")) || 0;
      arrivals.set(row, performance.now() + delay + 480);
    }
    if (!arrivals.has(row) || still() || !visible(row.querySelector(".cf73-key"))) return;
    const ring = row.querySelector(".cf73-ring");
    if (!ring.animate) return;
    used.add(row);
    const delay = Math.max(0, arrivals.get(row) - performance.now()) + 40;
    const pulse = ring.animate([
      { transform: "scale(.97)", opacity: 0 },
      { transform: "scale(1.06)", opacity: .56, offset: .18 },
      { transform: "scale(1.43)", opacity: 0 }
    ], { duration: 420, delay, easing: "ease-out" });

    // Lift the cap out of its socket, show the rim, then seat it again.
    // Share the ring's one-shot and interrupt rules. The hit area never moves.
    const cap = row.querySelector(".cf73-face");
    const seated = "perspective(155px) translate3d(0,-2px,0) rotateY(0deg) rotateX(0deg)";
    const lift = cap.animate([
      { transform: seated, easing: "cubic-bezier(.26,.04,.25,1)" },
      { transform: "perspective(155px) translate3d(0,-7px,28px) rotateY(-51deg) rotateX(24deg)",
        offset: .38, easing: "cubic-bezier(.45,0,.18,1)" },
      { transform: "perspective(155px) translate3d(0,-3px,9px) rotateY(16deg) rotateX(-9deg)",
        offset: .77, easing: "ease-in-out" },
      { transform: seated }
    ], { duration: 760, delay });
    pulses.set(row, { cancel() { pulse.cancel(); lift.cancel(); } });
    lift.onfinish = () => pulses.delete(row);
  }
  const rows = new MutationObserver(changes => {
    for (const { target } of changes) {
      if (target.classList.contains("active")) retire(target);
      else cue(target);
    }
  });
  const cards = signs.querySelectorAll(".sign-card");
  cards.forEach(row => rows.observe(row, { attributes: true, attributeFilter: ["class"] }));
  // On the return trip the sticky header covers the top of the viewport.
  // Re-measure only when its height changes, never on every scroll.
  let keys, inset;
  function observeKeys() {
    const top = header?.offsetHeight || 0;
    if (top === inset) return;
    inset = top;
    keys?.disconnect();
    keys = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const row = entry.target.closest(".sign-card");
        if (entry.intersectionRatio >= .999) cue(row);
        else if (pulses.has(row)) retire(row);
      }
    }, { rootMargin: "-" + top + "px 0px 0px", threshold: [0, .999] });
    cards.forEach(row => keys.observe(row.querySelector(".cf73-key")));
  }
  observeKeys();
  if (header && window.ResizeObserver) new ResizeObserver(observeKeys).observe(header);
  for (const type of ["focusin", "pointerdown"]) {
    signs.addEventListener(type, event => {
      const row = event.target.closest(".sign-card");
      if (row) retire(row);
    }, { passive: true });
  }

  // Share one decoded four-season image. A slow or failed decode never blocks
  // a tab switch or hides the fallback. No requests while scrolling above it.
  const selected = () => guide.querySelector(".season-content.active .cf73-scene");
  let current = selected();
  let frame, started = false, loaded = document.readyState === "complete";
  const near = new Set();
  const approach = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) near.add(entry.target);
      else near.delete(entry.target);
    }
    updateArt();
  }, { rootMargin: "240px 0px" });
  function updateArt() {
    if (!current || !loaded || covered() || forced.matches || navigator.connection?.saveData) return;
    if (frame) {
      const model = current.querySelector(".cf73-model");
      if (frame.parentElement === model) return;
      frame.parentElement?.classList.remove("cf73-has-art");
      model.append(frame);
      model.classList.add("cf73-has-art");
      return;
    }
    if (started || !near.has(current) || !HTMLImageElement.prototype.decode) return;
    started = true;
    approach.disconnect();
    near.clear();
    const art = new Image();
    art.alt = "";
    art.draggable = false;
    art.decoding = "async";
    art.width = 1536;
    art.height = 1024;
    art.src = "/assets/cleanflow-seasons.avif";
    art.decode().then(() => {
      if (art.naturalWidth !== 1536 || art.naturalHeight !== 1024) return;
      frame = document.createElement("span");
      frame.className = "cf73-photo-frame";
      frame.append(art);
      updateArt();
    }, () => { /* Keep the inline illustration. */ });
  }
  guide.querySelectorAll(".cf73-scene").forEach(scene => approach.observe(scene));
  if (!loaded) window.addEventListener("load", () => { loaded = true; updateArt(); }, { once: true });

  // Observe only the final active panel after the existing tab handler finishes.
  // On short screens a visitor can change tabs before the gutter is visible.
  // Only a changed tab can arm this observer, never the default spring panel.
  let waiting;
  const stopWaiting = () => {
    waiting?.disconnect();
    waiting = null;
  };
  function settle(scene) {
    if (visible(scene)) return scene.classList.add("cf73-change");
    const watch = new IntersectionObserver(entries => {
      if (watch !== waiting || current !== scene || still() ||
          entries[entries.length - 1]?.intersectionRatio < .8) return;
      stopWaiting();
      scene.classList.add("cf73-change");
    }, { rootMargin: "-" + (header?.offsetHeight || 0) + "px 0px 0px", threshold: .8 });
    waiting = watch;
    watch.observe(scene);
  }
  const panels = new MutationObserver(() => {
    const next = selected();
    if (next === current) return;
    stopWaiting();
    current?.classList.remove("cf73-change");
    current = next;
    updateArt();
    if (current && !still()) settle(current);
  });
  guide.querySelectorAll(".season-content").forEach(panel =>
    panels.observe(panel, { attributes: true, attributeFilter: ["class"] }));
  guide.addEventListener("animationend", event => {
    if (event.animationName === "cf73-settle") event.target.closest(".cf73-scene")?.classList.remove("cf73-change");
  });

  function sync() {
    if (still()) {
      stopWaiting();
      for (const row of pulses.keys()) retire(row);
      current?.classList.remove("cf73-change");
    }
    updateArt();
  }
  const overlays = new MutationObserver(sync);
  overlays.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  document.querySelectorAll("dialog").forEach(dialog =>
    overlays.observe(dialog, { attributes: true, attributeFilter: ["open"] }));
  reduced.addEventListener?.("change", sync);
  forced.addEventListener?.("change", sync);
  navigator.connection?.addEventListener?.("change", updateArt);
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pageshow", sync);
})();

/* Clone 74 • Signs. Observe the existing buttons without owning their state. */
(() => {
  const signs = document.querySelector("main[data-home-motion] #signs");
  if (!signs || !window.IntersectionObserver || !window.MutationObserver || !window.matchMedia) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const forced = matchMedia("(forced-colors: active)");
  const saving = () => !!navigator.connection?.saveData;
  const covered = () => document.hidden || document.body.matches(".menu-open, .radial-menu-open") ||
    !!document.querySelector("dialog[open]");
  const quiet = () => reduced.matches || forced.matches || saving() || covered();
  const native = window.CSS && CSS.supports("animation-timeline:view()") &&
    CSS.supports("view-timeline-name:--cf-plant-entry") && CSS.supports("view-timeline-inset:45% 15%") &&
    CSS.supports("animation-range:entry-crossing 50% exit-crossing 50%");
  const secondTick = location.hostname.endsWith(".vercel.app") &&
    new URLSearchParams(location.search).get("cf74tick") === "2";
  let loaded = document.readyState === "complete";
  let entered = false, active = null;
  const scenes = new Map();

  // One approach observer, one visibility observer and one toggle observer for all rows.
  const approach = new IntersectionObserver(entries => {
    for (const entry of entries) scenes.get(entry.target)?.nearby(entry.isIntersecting);
  }, { rootMargin: "240px 0px" });
  const view = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === signs) {
        if (entered && !entry.isIntersecting) scenes.forEach(scene => scene.leave());
        entered = entry.isIntersecting;
      } else {
        scenes.get(entry.target)?.visibility(entry.isIntersecting);
      }
    }
  });
  const toggles = new MutationObserver(changes => {
    for (const { target } of changes) scenes.get(target)?.update();
  });

  function prepare(row) {
    const button = row.querySelector(".sign-toggle[aria-controls]");
    const icon = button?.querySelector("i");
    const link = row.querySelector(".cf73-next");
    if (!icon || !link) return;
    const key = row.getAttribute("data-cf74") || "plant";
    const open = () => button.getAttribute("aria-expanded") === "true";
    const mark = (name, on) => row.toggleAttribute("data-" + name, !!on);
    let near = false, started = false, visible = false, played = false;
    let seen = open(), pending = false, shoot, art;

    function growth() {
      const eligible = shoot && !seen && !quiet();
      mark("scrub", eligible && native);
      mark("waiting", eligible && !native && !visible && !played);
      if (!eligible || !visible) mark("play", false);
      else if (!native && !played) {
        played = true;
        mark("play", true);
      }
    }
    function buzz(ms) {
      if (quiet() || !visible || !open() || typeof navigator.vibrate !== "function") return false;
      try { return navigator.vibrate(ms); } catch { return false; }
    }
    function endLight() {
      if (active === stopReveal && !row.hasAttribute("data-wiping")) active = null;
      mark("glint", false);
      pending = false;
      document.removeEventListener("pointerdown", endLight, true);
      document.removeEventListener("keydown", endLight, true);
    }
    function stopReveal() {
      mark("wiping", false);
      endLight();
    }
    function update() {
      if (!open()) {
        stopReveal();
      } else {
        if (active && active !== stopReveal) active();
        if (!seen && shoot && visible && !quiet()) {
          // Preserve the precise pose under the wipe, even on an early tap.
          shoot.style.transform = getComputedStyle(shoot).transform;
          active = stopReveal;
          mark("wiping", true);
          mark("glint", true);
          document.addEventListener("pointerdown", endLight, { capture: true, passive: true });
          document.addEventListener("keydown", endLight, true);
        }
        seen = true;
        mark("clear", true);
      }
      mark("seen", seen);
      growth();
    }
    // The existing inline handler runs first. Never delay the answer for art or a tick.
    button.addEventListener("click", event => {
      update();
      if (event.isTrusted && event.pointerType === "touch" && event.detail > 0 && open()) {
        pending = !!(buzz(10) && secondTick && row.hasAttribute("data-wiping"));
      }
    });

    function attach(image) {
      const span = name => {
        const el = document.createElement("span");
        el.className = "p74-" + name;
        return el;
      };
      art = span("window");
      art.setAttribute("aria-hidden", "true");
      art.style.setProperty("--cf74-sheet", "url(" + JSON.stringify(image.src) + ")");
      shoot = span("shoot");
      const cover = span("cover");
      cover.append(span("clean"));
      art.append(shoot, cover);
      cover.addEventListener("transitionend", event => {
        if (event.target !== cover || event.propertyName !== "transform") return;
        if (pending) buzz(18);
        pending = false;
        mark("wiping", false);
        if (active === stopReveal && !row.hasAttribute("data-glint")) active = null;
      });
      cover.addEventListener("transitioncancel", event => {
        if (event.target === cover) stopReveal();
      });
      const light = span("highlight");
      light.setAttribute("aria-hidden", "true");
      for (const type of ["animationend", "animationcancel"]) {
        light.addEventListener(type, event => {
          if (event.animationName === "cf74-price-light") endLight();
        });
      }
      link.addEventListener("focus", endLight);
      link.append(light);
      icon.append(art);
      refresh();
    }

    function refresh() {
      if (art) art.hidden = saving() || forced.matches;
      if (!visible || quiet()) stopReveal();
      growth();
      if (started || !loaded || !near || covered() || forced.matches || saving() ||
          !window.HTMLImageElement?.prototype.decode) return;
      started = true;
      approach.unobserve(button);
      const image = new Image();
      image.decoding = "async";
      image.src = "/assets/" + key + "-b74.webp";
      image.decode().then(() => {
        if (icon.isConnected && image.naturalWidth === 12 * 216 && image.naturalHeight === 216) attach(image);
      }, () => {}); // Keep the original icon and the fully functional answer on failure.
    }
    scenes.set(button, {
      update, refresh,
      nearby(inside) { near = inside; refresh(); },
      visibility(inside) { visible = inside; refresh(); },
      leave() {
        // Keep open comparisons clean. Reset a closed image only after all Signs leaves.
        if (open()) return;
        if (shoot) shoot.style.transform = "";
        mark("clear", false);
      }
    });
    toggles.observe(button, { attributes: true, attributeFilter: ["aria-expanded"] });
    approach.observe(button);
    view.observe(button);
    update();
  }

  signs.querySelectorAll('.sign-card[data-plant="B"], .sign-card[data-cf74]').forEach(prepare);
  if (!scenes.size) return;
  view.observe(signs);
  const refresh = () => scenes.forEach(scene => scene.refresh());
  if (!loaded) window.addEventListener("load", () => { loaded = true; refresh(); }, { once: true });
  document.addEventListener("visibilitychange", refresh);
  const overlays = new MutationObserver(refresh);
  overlays.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  document.querySelectorAll("dialog").forEach(el => overlays.observe(el, { attributes: true, attributeFilter: ["open"] }));
  for (const signal of [reduced, forced, navigator.connection]) signal?.addEventListener?.("change", refresh);
})();
