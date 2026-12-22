(function () {
  "use strict";

  function getServiceWheelMarkup() {
    return `
      <div class="radial-menu-center">
        <button
          type="button"
          class="radial-close"
          aria-label="Close the service menu"
        >
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>

        <a
          href="/services/gutter-cleaning"
          class="radial-item item-1"
        >
          <i class="fas fa-broom" aria-hidden="true"></i>
          <span>Gutter Cleaning</span>
        </a>

        <a
          href="/services#gutter-repairs-service"
          class="radial-item item-2"
        >
          <i class="fas fa-wrench" aria-hidden="true"></i>
          <span>Gutter Repairs</span>
        </a>

        <a
          href="/services#gutter-protection-service"
          class="radial-item item-3"
        >
          <i class="fas fa-shield-alt" aria-hidden="true"></i>
          <span>Gutter Guards</span>
        </a>

        <a
          href="/services/gutter-installation"
          class="radial-item item-4"
        >
          <i class="fas fa-tools" aria-hidden="true"></i>
          <span>New Gutter Installation</span>
        </a>

        <a
          href="/services/dryer-vent-cleaning"
          class="radial-item item-5"
        >
          <i class="fas fa-fire-extinguisher" aria-hidden="true"></i>
          <span>Dryer Vent Cleaning</span>
        </a>

        <a
          href="/services/underground-downspout-drainage"
          class="radial-item item-6"
        >
          <i class="fas fa-water" aria-hidden="true"></i>
          <span>Drainage Solutions</span>
        </a>
      </div>
    `;
  }

  /**
   * Progressive enhancement for the site-wide service wheel.
   *
   * Every page ships a complete six-service static fallback, so this
   * function never destroys markup that is already correct. It only
   * fills an overlay that shipped empty (or is missing entirely),
   * normalises the accessibility attributes, and guarantees exactly
   * one floating trigger.
   */
  function ensureSitewideServiceWheel() {
    let radialOverlay =
      document.getElementById("radial-menu-overlay");

    if (!radialOverlay) {
      radialOverlay = document.createElement("div");
      radialOverlay.id = "radial-menu-overlay";

      document.body.appendChild(radialOverlay);
    }

    radialOverlay.classList.add("radial-overlay");

    if (!radialOverlay.getAttribute("role")) {
      radialOverlay.setAttribute("role", "dialog");
      radialOverlay.setAttribute("aria-modal", "true");

      radialOverlay.setAttribute(
        "aria-label",
        "CleanFlow service menu"
      );
    }

    const existingItems =
      radialOverlay.querySelectorAll(".radial-item");

    if (!existingItems.length) {
      radialOverlay.innerHTML =
        getServiceWheelMarkup();
    }

    const existingTriggers = Array.prototype.slice.call(
      document.querySelectorAll(
        "[data-service-menu-trigger], .floating-service-trigger"
      )
    );

    if (!existingTriggers.length) {
      const floatingServiceTrigger =
        document.createElement("button");

      floatingServiceTrigger.type = "button";

      floatingServiceTrigger.className =
        "floating-service-trigger";

      floatingServiceTrigger.setAttribute(
        "data-service-menu-trigger",
        "true"
      );

      floatingServiceTrigger.setAttribute(
        "aria-label",
        "Open the service menu"
      );

      floatingServiceTrigger.setAttribute(
        "aria-haspopup",
        "dialog"
      );

      floatingServiceTrigger.innerHTML =
        '<i class="fas fa-th-large" aria-hidden="true"></i>' +
        "<span>Services</span>";

      document.body.appendChild(
        floatingServiceTrigger
      );

      return;
    }

    existingTriggers.forEach(function (trigger, index) {
      if (index > 0) {
        trigger.parentNode.removeChild(trigger);

        return;
      }

      trigger.setAttribute(
        "data-service-menu-trigger",
        "true"
      );

      trigger.setAttribute("aria-haspopup", "dialog");

      if (!trigger.getAttribute("aria-label")) {
        trigger.setAttribute(
          "aria-label",
          "Open the service menu"
        );
      }

      if (trigger.tagName.toLowerCase() === "button") {
        trigger.type = "button";
      }
    });
  }

  function toggleSign(element) {
    if (!element) {
      return;
    }

    const card =
      element.classList &&
      element.classList.contains("sign-card")
        ? element
        : element.closest
        ? element.closest(".sign-card")
        : null;

    if (!card) {
      return;
    }

    const isActive = card.classList.toggle("active");

    const toggle =
      card.querySelector(".sign-toggle");

    if (toggle) {
      toggle.setAttribute(
        "aria-expanded",
        String(isActive)
      );
    }
  }

  function toggleAccordion(header) {
    if (!header) {
      return;
    }

    const accordionItem =
      header.closest(".accordion-item");

    const accordion =
      header.closest(".accordion");

    const content = accordionItem
      ? accordionItem.querySelector(".accordion-content")
      : null;

    if (!accordionItem || !content) {
      return;
    }

    const isOpen =
      header.classList.contains("active");

    if (accordion) {
      accordion
        .querySelectorAll(".accordion-header")
        .forEach(function (item) {
          item.classList.remove("active");
          item.setAttribute("aria-expanded", "false");
        });

      accordion
        .querySelectorAll(".accordion-content")
        .forEach(function (item) {
          item.classList.remove("active");
          item.style.maxHeight = null;
        });
    }

    if (!isOpen) {
      header.classList.add("active");
      header.setAttribute("aria-expanded", "true");

      content.classList.add("active");

      content.style.maxHeight =
        content.scrollHeight + 48 + "px";
    }
  }

  window.toggleSign = toggleSign;
  window.toggleAccordion = toggleAccordion;

  function scrollBehaviour() {
    return prefersReducedMotion() ? "auto" : "smooth";
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window
        .matchMedia("(prefers-reduced-motion: reduce)")
        .matches
    );
  }

  function initSectionReveals() {
    if (document.querySelector("main[data-home-motion]")) return;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    const sections = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        sections.unobserve(target);
        target.classList.add("section-revealed");
      }
    });
    document.querySelectorAll(".home-field-photo-grid, .benefits-grid, .signs-grid, .process, .gi-feature-panel")
      .forEach(section => {
        if (section.getBoundingClientRect().top >= window.innerHeight) sections.observe(section);
      });
  }

  function isolateMenu(menu) {
    const hidden = [];
    for (let node = menu; node !== document.body; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && !sibling.inert && sibling.matches(":not(script, style, link)")) {
          hidden.push(sibling);
          sibling.inert = true;
        }
      }
    }
    return () => hidden.forEach(element => { element.inert = false; });
  }

  function trapMenuTab(event, menu) {
    if (event.key !== "Tab") return;
    const items = Array.from(menu.querySelectorAll("a[href], button:not(:disabled)"))
      .filter(item => item.getClientRects().length);
    const first = items[0], last = items[items.length - 1];
    if (!first) return;
    if (!menu.contains(document.activeElement) ||
        document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  function initMobileMenu() {
    let restorePage;
    const menuToggle =
      document.getElementById("menu-toggle");

    const navMenu =
      document.getElementById("nav-menu");

    const closeMenu =
      document.getElementById("close-menu");

    if (!menuToggle || !navMenu) {
      return;
    }

    if (!navMenu.id) {
      navMenu.id = "nav-menu";
    }

    menuToggle.setAttribute("aria-controls", navMenu.id);
    menuToggle.setAttribute("aria-expanded", "false");

    if (!menuToggle.getAttribute("aria-label")) {
      menuToggle.setAttribute(
        "aria-label",
        "Open navigation menu"
      );
    }

    let layoutWidth = window.innerWidth;

    function hasCompactMenu() {
      return menuToggle.getClientRects().length > 0;
    }

    function isMenuOpen() {
      return navMenu.classList.contains("active");
    }

    function openMenu() {
      restorePage = isolateMenu(navMenu);
      navMenu.inert = false;
      navMenu.classList.add("active");
      document.body.classList.add("menu-open");

      menuToggle.setAttribute("aria-expanded", "true");

      const firstFocusable =
        closeMenu || navMenu.querySelector("a");

      if (firstFocusable) {
        firstFocusable.focus();
      }
    }

    function closeMobileMenu(restoreFocus) {
      const wasOpen = isMenuOpen();
      const compact = hasCompactMenu();
      restorePage?.();
      restorePage = null;
      navMenu.inert = compact;
      navMenu.classList.remove("active");
      document.body.classList.remove("menu-open");

      menuToggle.setAttribute("aria-expanded", "false");

      if (!wasOpen || restoreFocus === false) {
        return;
      }

      const target = compact ? menuToggle : navMenu.querySelector("a.active, a[aria-current='page']") || navMenu.querySelector("a");
      if (target) target.focus({ preventScroll: true });
    }

    function syncHeaderLayout() {
      const compact = hasCompactMenu();
      if (isMenuOpen() && (!compact || layoutWidth !== window.innerWidth)) {
        closeMobileMenu();
      } else if (!isMenuOpen()) {
        if (compact && navMenu.contains(document.activeElement)) {
          menuToggle.focus({ preventScroll: true });
        }
        navMenu.inert = compact;
      }
      layoutWidth = window.innerWidth;
    }

    syncHeaderLayout();
    window.addEventListener("resize", syncHeaderLayout);
    window.addEventListener("pageshow", syncHeaderLayout);

    menuToggle.addEventListener(
      "click",
      function () {
        if (isMenuOpen()) {
          closeMobileMenu();
        } else {
          openMenu();
        }
      }
    );

    if (closeMenu) {
      closeMenu.addEventListener(
        "click",
        function () {
          closeMobileMenu();
        }
      );
    }

    navMenu
      .querySelectorAll("a")
      .forEach(function (link) {
        link.addEventListener(
          "click",
          function () {
            closeMobileMenu(false);
          }
        );
      });

    document.addEventListener(
      "keydown",
      function (event) {
        if (!isMenuOpen()) return;
        if (event.key === "Escape") closeMobileMenu();
        else trapMenuTab(event, navMenu);
      }
    );

    window.closeMobileMenu = closeMobileMenu;
  }

  function initRadialMenu() {
    const radialOverlay =
      document.getElementById("radial-menu-overlay");

    if (!radialOverlay) {
      return;
    }

    const radialClose =
      radialOverlay.querySelector(".radial-close");

    const triggers =
      document.querySelectorAll(
        "[data-service-menu-trigger]"
      );

    let lastFocusedBeforeWheel = null;
    let restorePage;

    function isRadialOpen() {
      return radialOverlay.classList.contains("active");
    }

    function openRadialMenu(event) {
      if (event) {
        event.preventDefault();
      }

      if (isRadialOpen()) return;
      lastFocusedBeforeWheel = event && event.currentTarget || document.activeElement;
      if (window.closeMobileMenu) window.closeMobileMenu(false);

      restorePage = isolateMenu(radialOverlay);
      radialOverlay.inert = false;
      radialOverlay.classList.add("active");
      radialOverlay.removeAttribute("aria-hidden");

      document.body.classList.add(
        "radial-menu-open"
      );

      if (event && event.isTrusted &&
          event.currentTarget?.matches?.(".floating-service-trigger")) {
        window.cleanflowWheelOpens = (window.cleanflowWheelOpens || 0) + 1;
        event.currentTarget.dispatchEvent(
          new CustomEvent("cleanflow:wheelopen", { bubbles: true })
        );
      }

      const firstFocusable =
        radialClose ||
        radialOverlay.querySelector("a");

      if (firstFocusable) {
        firstFocusable.focus();
      }
    }

    function closeRadialMenu(restoreFocus) {
      const wasOpen = isRadialOpen();

      restorePage?.();
      restorePage = null;
      radialOverlay.inert = true;
      radialOverlay.classList.remove("active");
      radialOverlay.setAttribute("aria-hidden", "true");

      document.body.classList.remove(
        "radial-menu-open"
      );

      if (!wasOpen || restoreFocus === false) {
        return;
      }

      const target =
        lastFocusedBeforeWheel &&
        document.contains(lastFocusedBeforeWheel)
          ? lastFocusedBeforeWheel
          : document.querySelector(
              "[data-service-menu-trigger]"
            );

      if (target && target.getClientRects().length && getComputedStyle(target).visibility === "visible") {
        target.focus({ preventScroll: true });
      } else {
        const toggle = document.getElementById("menu-toggle");
        const headerTarget = toggle && toggle.getClientRects().length
          ? toggle
          : document.getElementById("services-link");
        if (headerTarget) headerTarget.focus({ preventScroll: true });
      }
    }

    radialOverlay.inert = true;
    radialOverlay.setAttribute("aria-hidden", "true");

    triggers.forEach(function (trigger) {
      trigger.addEventListener(
        "click",
        openRadialMenu
      );
    });

    if (radialClose) {
      radialClose.addEventListener(
        "click",
        function () {
          closeRadialMenu();
        }
      );
    }

    radialOverlay.addEventListener(
      "click",
      function (event) {
        if (event.target === radialOverlay) {
          closeRadialMenu();
        }
      }
    );

    radialOverlay
      .querySelectorAll("a")
      .forEach(function (link) {
        link.addEventListener(
          "click",
          function () {
            closeRadialMenu(false);
          }
        );
      });

    document.addEventListener(
      "keydown",
      function (event) {
        if (!isRadialOpen()) return;
        if (event.key === "Escape") closeRadialMenu();
        else trapMenuTab(event, radialOverlay);
      }
    );

    window.openRadialMenu = openRadialMenu;
    window.closeRadialMenu = closeRadialMenu;
  }

  function initSeasonTabs() {
    const tabList =
      document.querySelector(".season-tabs");

    const tabs = Array.prototype.slice.call(
      document.querySelectorAll(".season-tab")
    );

    const panels = Array.prototype.slice.call(
      document.querySelectorAll(".season-content")
    );

    if (!tabs.length || !panels.length) {
      return;
    }

    if (tabList) {
      tabList.setAttribute("role", "tablist");
      tabList.setAttribute(
        "aria-label",
        "Seasonal gutter maintenance guide"
      );
    }

    function panelForTab(tab) {
      const season =
        tab.getAttribute("data-season");

      return season
        ? document.getElementById(season + "-content")
        : null;
    }

    tabs.forEach(function (tab, index) {
      const panel = panelForTab(tab);

      if (tab.tagName.toLowerCase() === "button") {
        tab.type = "button";
      }

      tab.setAttribute("role", "tab");

      if (!tab.id) {
        tab.id =
          "season-tab-" +
          (tab.getAttribute("data-season") || index);
      }

      if (panel) {
        tab.setAttribute("aria-controls", panel.id);

        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("tabindex", "0");
        panel.setAttribute("aria-labelledby", tab.id);
      }
    });

    function activate(index, moveFocus) {
      const tab = tabs[index];

      if (!tab) {
        return;
      }

      tabs.forEach(function (item) {
        item.classList.remove("active");
        item.setAttribute("aria-selected", "false");
        item.setAttribute("tabindex", "-1");
      });

      panels.forEach(function (panel) {
        panel.classList.remove("active");
      });

      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      tab.setAttribute("tabindex", "0");

      const activePanel = panelForTab(tab);

      if (activePanel) {
        activePanel.classList.add("active");
      }

      if (moveFocus) {
        tab.focus();
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener(
        "click",
        function () {
          activate(index, false);
        }
      );

      tab.addEventListener(
        "keydown",
        function (event) {
          let nextIndex = null;

          if (
            event.key === "ArrowRight" ||
            event.key === "ArrowDown"
          ) {
            nextIndex = (index + 1) % tabs.length;
          } else if (
            event.key === "ArrowLeft" ||
            event.key === "ArrowUp"
          ) {
            nextIndex =
              (index - 1 + tabs.length) % tabs.length;
          } else if (event.key === "Home") {
            nextIndex = 0;
          } else if (event.key === "End") {
            nextIndex = tabs.length - 1;
          }

          if (nextIndex === null) {
            return;
          }

          event.preventDefault();
          activate(nextIndex, true);
        }
      );
    });

    let initialIndex = tabs.findIndex(function (tab) {
      return tab.classList.contains("active");
    });

    if (initialIndex < 0) {
      initialIndex = 0;
    }

    activate(initialIndex, false);
  }

  function initSmoothScrolling() {
    function visit(target, behavior) {
      const heading = target.id === "gutter-quote"
        ? target.querySelector("#giQuoteForm h3")
        : target.querySelector("h1, h2, h3");
      const focus = target.id === "main-content" ? target : heading || target;
      if (!focus.hasAttribute("tabindex")) focus.tabIndex = -1;
      focus.focus({ preventScroll: true });
      const anchor = target.id === "gutter-quote" ? focus : target;
      anchor.scrollIntoView({ behavior, block: "start" });
      if (target.classList.contains("service-detail-section")) {
        target.classList.add("section-highlight");
        window.setTimeout(() => target.classList.remove("section-highlight"), 1200);
      }
    }

    document.addEventListener("click", event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link || !link.hash) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      visit(target, scrollBehaviour());
    });

    function landOnSection() {
      const target = document.getElementById(location.hash.slice(1));
      if (!target?.matches("main, main section")) return;
      if (target.id === "gutter-checkup" &&
          new URLSearchParams(location.search).get("checkup") === "submitted") return;
      visit(target, "instant");
    }

    if (location.hash && performance.getEntriesByType("navigation")[0]?.type !== "back_forward") {
      window.addEventListener("load", async () => {
        await document.fonts.ready;
        if (document.activeElement === document.body) landOnSection();
      }, { once: true });
    }
    window.addEventListener("hashchange", landOnSection);
  }

  function initScrollEffects() {
    const header = document.getElementById("header");
    const strip = document.querySelector(".topbar");
    function measureHeader() {
      const style = document.documentElement.style;
      if (strip) style.setProperty("--topbar-height", strip.offsetHeight + "px");
      if (header) style.setProperty("--header-height", header.offsetHeight + "px");
    }
    measureHeader();
    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(() => requestAnimationFrame(measureHeader));
      if (strip) observer.observe(strip);
      if (header) observer.observe(header);
    } else {
      window.addEventListener("resize", measureHeader);
    }

    const backToTop =
      document.getElementById("back-to-top");

    function handleScroll() {
      const scrolled =
        window.scrollY > 120;

      if (header) {
        const pinned = window.scrollY >= (strip?.offsetHeight || 0);
        header.classList.toggle("scrolled", pinned);
        header.classList.toggle("sticky", pinned);
      }

      if (backToTop) {
        backToTop.classList.toggle(
          "active",
          scrolled
        );
      }
    }

    window.addEventListener(
      "scroll",
      handleScroll,
      {
        passive: true
      }
    );

    handleScroll();

    if (backToTop) {
      backToTop.addEventListener(
        "click",
        function () {
          window.scrollTo({
            top: 0,
            behavior: scrollBehaviour()
          });
        }
      );
    }
  }

  function initShortcutClearance() {
    const trigger = document.querySelector(".floating-service-trigger");
    const controls = document.querySelectorAll(".floating-service-trigger, .back-to-top, .gi-mobile-dock");
    if (!controls.length) return;
    const zones = document.querySelectorAll("#quoteForm, #dryerVentForm, #gutter-quote, #calculator, #gutter-checkup, #gutter-planner, [data-review-area]");
    const actions = document.querySelectorAll("main a, main button, main summary, footer a, .trust-bar, .hero-content, .services-hero-content, #dryer-hero");
    const nearby = new Set();
    let frame;

    const home = trigger && document.querySelector("main[data-home-motion]");
    const cards = home && home.querySelectorAll("#quoteForm, #gutter-checkup .gc-shell, #calculator, #special-offer, #contact");
    const priorityActions = home && home.querySelectorAll(".hero-btns a, .cta-buttons, #calendar a[href^='tel:'], .rc-controls");
    const header = document.getElementById("header");
    let settling;

    let pressedPointer = null;
    let releaseTimer;
    function releaseShortcut() {
      if (pressedPointer === null) return;
      clearTimeout(releaseTimer);
      pressedPointer = null;
      trigger.classList.remove("services-pressed");
      schedule();
    }
    if (trigger) {
      trigger.addEventListener("pointerdown", event => {
        if (!event.isPrimary || event.button !== 0) return;
        clearTimeout(releaseTimer);
        pressedPointer = event.pointerId;
        trigger.classList.add("services-pressed");
      });
      window.addEventListener("pointerup", event => {
        if (event.pointerId === pressedPointer) releaseTimer = setTimeout(releaseShortcut, 450);
      }, true);
      window.addEventListener("pointercancel", event => {
        if (event.pointerId === pressedPointer) releaseShortcut();
      }, true);
      trigger.addEventListener("click", releaseShortcut, true);
      window.addEventListener("blur", releaseShortcut);
      window.addEventListener("pagehide", releaseShortcut);
    }

    function servicesBlocked() {
      if (settling && !trigger.classList.contains("shortcut-obstructed")) return false;
      if (!trigger.offsetWidth) return false;
      const middle = (innerHeight + (header?.getBoundingClientRect().bottom || 0)) / 2;
      const top = trigger.offsetTop;
      const bottom = top + trigger.offsetHeight;
      const left = trigger.offsetLeft;
      const right = left + trigger.offsetWidth;
      const underButton = r => r.height && r.width && r.left < right + 6 &&
        r.right > left - 6 && r.bottom > top - 6 && r.top < bottom + 6;
      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        if ((scrollY > 0 && rect.top <= middle && rect.bottom > middle) ||
            (rect.top <= (top + bottom) / 2 && underButton(rect))) return true;
      }
      for (const group of priorityActions) {
        if (underButton(group.getBoundingClientRect())) return true;
      }
      for (const action of nearby) {
        const rect = action.getBoundingClientRect();
        if (rect.right < right + 44 && underButton(rect)) return true;
      }
      return false;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) nearby.add(entry.target);
          else nearby.delete(entry.target);
        }
        schedule();
      }, { rootMargin: "150px 0px" });
      actions.forEach(action => observer.observe(action));
    } else {
      actions.forEach(action => nearby.add(action));
    }

    function update() {
      frame = 0;
      const inProtectedArea = Array.from(zones).some(zone => {
        const rect = zone.getBoundingClientRect();
        return rect.height && rect.top < innerHeight && rect.bottom > 0;
      });
      const targets = inProtectedArea ? [] : Array.from(nearby, el => el.getBoundingClientRect());
      const blocked = Array.from(controls, el => {
        if (el === trigger && pressedPointer !== null) return false;
        if (el === trigger && home) return servicesBlocked();
        const box = el.getBoundingClientRect();
        return inProtectedArea || (box.width > 0 && targets.some(r =>
          r.width && r.height && r.bottom > box.top - 8 && r.top < box.bottom + 8 &&
          r.right > box.left - 8 && r.left < box.right + 8
        ));
      });
      controls.forEach((el, i) => {
        const changed = el.classList.contains("shortcut-obstructed") !== blocked[i];
        if (!changed) return;
        el.classList.toggle("shortcut-obstructed", blocked[i]);
        if (el === trigger) el.dispatchEvent(new Event("clearancechange"));
      });
    }

    window.addEventListener("scroll", () => {
      if (home) {
        clearTimeout(settling);
        settling = setTimeout(() => {
          settling = 0;
          schedule();
        }, 220);
      }
      schedule();
    }, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(document.body);
    document.body.classList.add("shortcuts-ready");
    update();
  }

  function initServicesIntro() {
    const trigger = document.querySelector(".floating-service-trigger");
    if (!trigger || !("IntersectionObserver" in window)) return;

    const visitKey = "cleanflow.servicesPulseSeen.v2";
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (document.querySelector("main[data-home-motion]")) {
      // The next page uses this hint. Never wait for optional storage during startup.
      if (!motion.matches) window.addEventListener("pagehide", () => {
        try { window.sessionStorage.setItem(visitKey, "seen"); } catch {}
      }, {once:true});
      return;
    }

    const navigation = performance.getEntriesByType("navigation")[0];
    let storage;
    try {
      storage = window.sessionStorage;
      if (storage.getItem(visitKey) === "seen") return;
      storage.setItem(visitKey, "pending");
    } catch {
      storage = null;
      if (navigation?.type !== "navigate" ||
          document.referrer.startsWith(location.origin + "/")) return;
    }

    const observer = new IntersectionObserver(schedule);
    const menus = new MutationObserver(schedule);
    const watching = new AbortController();
    const listen = { signal: watching.signal };
    let timer;

    function visibleForPulse() {
      return !document.hidden && !motion.matches &&
        trigger.getClientRects().length > 0 &&
        getComputedStyle(trigger).visibility === "visible";
    }

    function schedule() {
      clearTimeout(timer);
      if (trigger.classList.contains("services-intro")) {
        trigger.style.animationPlayState = document.hidden ? "paused" : "";
      } else if (visibleForPulse()) {
        timer = setTimeout(start, 450);
      }
    }

    function stopWatching() {
      clearTimeout(timer);
      observer.disconnect();
      menus.disconnect();
      watching.abort();
    }

    function start() {
      if (!visibleForPulse()) return;
      try {
        if (storage?.getItem(visitKey) === "seen") {
          stopWatching();
          return;
        }
      } catch {
        storage = null;
      }
      trigger.classList.add("services-intro");
    }

    trigger.addEventListener("animationend", event => {
      if (event.target !== trigger || event.animationName !== "services-intro-pulse") return;
      trigger.classList.remove("services-intro");
      try {
        storage?.setItem(visitKey, "seen");
      } catch {
      }
      stopWatching();
    }, listen);

    trigger.addEventListener("animationcancel", event => {
      if (event.target !== trigger || event.animationName !== "services-intro-pulse") return;
      trigger.classList.remove("services-intro");
      schedule();
    }, listen);
    window.addEventListener("pageshow", schedule, listen);
    document.addEventListener("visibilitychange", schedule, listen);
    motion.addEventListener("change", schedule, listen);
    trigger.addEventListener("clearancechange", schedule, listen);
    menus.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    observer.observe(trigger);
  }

  // Schedule turns the winter offer into the request form, in the same spot.
  function initDryerRequest() {
    const open = document.getElementById("dryerRequestOpen");
    const close = document.getElementById("dryerRequestClose");
    const form = document.getElementById("dryerVentForm");
    if (!open || !close || !form) return;
    const panel = document.getElementById("winterPanel");
    const status = document.getElementById("dvFormMessage");
    const header = document.getElementById("header");
    const headerInset = () => (header?.getBoundingClientRect().bottom || 0) + 12;
    function show(scheduling) {
      // The status sits outside the form. Dismiss it without resetting the draft.
      if (!scheduling && !status.classList.contains("success")) {
        status.classList.remove("active", "error", "submitting");
        status.style.removeProperty("display");
        status.textContent = "";
      }
      form.hidden = !scheduling;
      panel.classList.toggle("is-scheduling", scheduling);
      (scheduling ? document.getElementById("dryerVentTitle") : open).focus({ preventScroll: true });
      // The snowy scene clips the panel's scroll margin. Move the page by
      // the measured distance so the entire close button clears the header.
      const { top, bottom } = panel.getBoundingClientRect();
      const inset = headerInset();
      if (top < inset || bottom > innerHeight) {
        window.scrollBy({ top: top - inset, behavior: scrollBehaviour() });
      }
    }
    // Tabbing back from a failed request can land behind the fixed header.
    form.addEventListener("focusin", ({ target }) => {
      if (!target.matches("input:focus-visible, button:focus-visible")) return;
      requestAnimationFrame(() => {
        if (document.activeElement !== target) return;
        const delta = target.getBoundingClientRect().top - headerInset();
        if (delta < 0) window.scrollBy({ top: delta, behavior: "instant" });
      });
    });
    open.addEventListener("click", () => show(true));
    close.addEventListener("click", () => show(false));
  }

  function initQuoteFormStatus() {
    const query = new URLSearchParams(location.search);
    const scheduled = query.get("scheduled") === "true";
    if (location.hostname.endsWith(".vercel.app") ||
        (!scheduled && query.get("submitted") !== "true")) return;

    const status = document.querySelector(scheduled ? "#dvFormMessage" : "#quote #formMessage, #giFormMessage");
    if (!status) return;

    const received = scheduled
      ? window.cleanflowHasReceipt?.("dryerVentForm")
      : status.id === "giFormMessage"
      ? window.cleanflowHasReceipt?.("giQuoteForm")
      : window.cleanflowHasReceipt?.("quoteForm") || window.cleanflowHasReceipt?.("cleaningQuoteForm");

    if (!received) {
      status.textContent = "We can’t confirm a previous request from this link. If you already sent one, call or text 937-478-0689 to check. You can also start a new request above.";
      status.style.display = "block";
      status.tabIndex = -1;
      status.focus({ preventScroll: true });
      status.scrollIntoView({ behavior: "instant", block: "center" });
      return;
    }

    status.innerHTML = `
      <span class="quote-confirmation">
        <img src="/assets/brand/cleanflow-thumbs-up.webp" alt="" width="288" height="288">
        <span><strong>Thank you for reaching out to CleanFlow of Ohio.</strong> Someone from our team will call or text you to ${scheduled ? "set your cleaning time" : "go over the details"}.</span>
      </span>`;
    status.classList.add("success");
    status.style.display = "block";
    status.tabIndex = -1;
    status.focus({ preventScroll: true });
    status.scrollIntoView({ behavior: "instant", block: "center" });
  }

  /**
   * Normalise a pathname so the clean routes, the .html forms that still
   * resolve, and any trailing slash all compare equal.
   *   /index.html -> /   ;   /services.html -> /services
   *   /services/gutter-cleaning/ -> /services/gutter-cleaning
   */
  function normalisePath(path) {
    let normalised = String(path || "/")
      .split("#")[0]
      .split("?")[0]
      .replace(/\/index\.html$/, "/")
      .replace(/\.html$/, "");

    if (normalised.length > 1) {
      normalised = normalised.replace(/\/+$/, "");
    }

    return normalised === "" ? "/" : normalised;
  }

  function initActiveNavLinks() {
    const currentPath = normalisePath(
      window.location.pathname
    );

    document
      .querySelectorAll("nav a")
      .forEach(function (link) {
        const href = link.getAttribute("href");

        link.classList.remove("active");
        link.removeAttribute("aria-current");

        if (!href || href.charAt(0) !== "/") {
          return;
        }

        const linkPath = normalisePath(href);

        const isActive =
          linkPath === "/"
            ? currentPath === "/"
            : currentPath === linkPath ||
              currentPath.indexOf(linkPath + "/") === 0;

        if (isActive) {
          link.classList.add("active");
          link.setAttribute("aria-current", "page");
        }
      });
  }

  function initReviewCarousel() {
    const carousel = document.getElementById("review-carousel");
    if (!carousel || !window.PointerEvent || !CSS.supports("perspective", "500px")) return;

    const stage = carousel.querySelector(".rc-stage");
    const track = carousel.querySelector(".rc-track");
    const cards = Array.from(carousel.querySelectorAll(".review-card"));
    const panel = carousel.querySelector("[data-review-panel]");
    const dialog = document.getElementById("review-reader");
    if (!stage || !track || !panel || !dialog?.showModal || cards.length < 3) return;

    const pause = panel.querySelector(".rc-pause");
    const sound = panel.querySelector(".rc-sound");
    const status = panel.querySelector(".rc-status");
    const count = panel.querySelector(".rc-count");
    const positionText = count?.querySelector(".rc-position");
    const serviceLink = panel.querySelector(".rc-service-link");
    const readerControl = carousel.querySelector(".rc-reader-control");
    if (!positionText || !serviceLink || !readerControl?.content.firstElementChild ||
        getComputedStyle(serviceLink).getPropertyValue("--rc-service-layout").trim() !== "ready") return;
    const serviceLabel = serviceLink.querySelector("span");
    const reading = dialog.querySelector(".rc-reading");
    const shadow = stage.querySelector(".rc-shadow");
    const quotes = cards.map(card => card.querySelector("blockquote"));
    const readerButtons = cards.map((card, i) => {
      const button = readerControl.content.firstElementChild.cloneNode(true);
      button.setAttribute("aria-label", "Read full review by " + card.querySelector("strong").textContent);
      button.addEventListener("click", openReader);
      card.insertBefore(button, quotes[i]);
      return button;
    });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const header = document.getElementById("header");
    const total = cards.length;
    const wrap = i => (i + total) % total;
    const AUTO_DELAY = 3000;
    const READ_DELAY = 6000;
    const TOP_DELAY = 2000;

    let origin = 0;
    let current = -1;
    let transferringFocus = false;
    let width;
    let paused = false;
    let hovered = false;
    let serviceHovered = false;
    let servicePointer = null;
    let touching = false;
    let gesture = null;
    let keyboardFocus = false;
    let visible = false;
    let lastWidth = innerWidth;
    let readingOffset = null;
    let reflowUntil = 0;
    let lastDocumentTop;
    let lastScrollY;
    let frame;
    let timer;
    let phase = "browse";
    let rewindFrame = 0;
    let autoScrollTop = null;
    let turnFrame = 0;
    let target = 0;
    let progress = 0;

    const dots = cards.map((card, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "rc-dot";
      dot.setAttribute("aria-label", "Review " + (i + 1) + " by " + card.querySelector("strong").textContent);
      dot.addEventListener("click", () => navigate(i));
      panel.querySelector(".rc-dots").appendChild(dot);
      return dot;
    });

    function draw(position) {
      progress = position;
      const distance = Math.abs(position);
      const neighbor = wrap(origin + Math.sign(position));
      const fade = cards[origin].dataset.service !== cards[neighbor].dataset.service;
      serviceLink.style.opacity = fade && !gesture ? Math.min(1, 4 * Math.abs(distance - .5)) : "";
      const lift = Math.sin(Math.PI * distance);
      const sway = Math.sign(position) * lift;
      const radius = width * .896;
      const orbit = "translateY(" + (-Math.min(.09 * width, 46) * lift) + "px) translateZ(" +
        (-radius - .12 * width * lift) + "px) rotateX(" + (-2.2 * lift) +
        "deg) rotateY(" + (-1.8 * sway) + "deg) ";
      cards.forEach((card, i) => {
        const step = wrap(i - origin + Math.floor(total / 2)) - Math.floor(total / 2) - position;
        const show = Math.abs(step) < 1.55;
        card.style.visibility = show ? "visible" : "hidden";
        if (!show) return;
        const angle = step * 60;
        const radians = angle * Math.PI / 180;
        card.style.transform = step === 0 && !lift ? "none" :
          orbit + "rotateY(" + angle + "deg) translateZ(" + radius + "px)";
        const facing = Math.sin(radians);
        card.style.setProperty("--dim", Math.min(.58, (1 - Math.cos(radians)) * .7));
        card.style.setProperty("--shine", lift * (.13 + .055 * facing));
        card.style.setProperty("--glint", (50 + 70 * facing) + "%");
      });
      shadow.style.transform = "translateX(" + (-50 - 1.6 * sway) + "%) scale(" +
        (1 - lift * .16) + ", " + (1 - lift * .25) + ")";
      shadow.style.opacity = .83 - .36 * lift;
      selectCard(distance >= .5 ? neighbor : origin);
    }

    function updateFade() {
      const quote = quotes[current];
      quote.classList.toggle("has-more", quote.scrollHeight - quote.clientHeight - quote.scrollTop > 2);
    }

    function selectCard(index) {
      if (index === current) return;
      const focused = document.activeElement;
      const moveFocus = track.contains(focused);
      current = index;
      positionText.textContent = (index + 1) + " of " + total;
      const { service, serviceUrl } = cards[index].dataset;
      serviceLabel.textContent = service || "Explore Our Services";
      serviceLink.setAttribute("href", serviceUrl || "/services");
      cards.forEach((card, i) => {
        const active = current === i;
        card.classList.toggle("is-current", active);
        card.inert = !active;
        card.setAttribute("aria-hidden", String(!active));
        quotes[i].tabIndex = active ? 0 : -1;
        dots[i].classList.toggle("active", active);
        if (active) dots[i].setAttribute("aria-current", "true");
        else dots[i].removeAttribute("aria-current");
      });
      updateFade();
      if (moveFocus) {
        const next = focused.matches(".rc-read") ? readerButtons[index] :
          focused.matches(".review-profile") ? cards[index].querySelector(".review-profile") : quotes[index];
        transferringFocus = true;
        next.focus({ preventScroll: true });
        transferringFocus = false;
      }
    }

    function display(index, announce = false) {
      if (index !== origin) {
        quotes[origin].scrollTop = 0;
        autoScrollTop = null;
      }
      origin = index;
      draw(0);
      if (announce) {
        status.textContent = count.textContent + ", " + cards[index].querySelector("strong").textContent;
        tick();
      }
    }

    function canRotate() {
      return visible && !document.hidden && !dialog.open && !paused && !motion.matches &&
        !keyboardFocus && !touching && !gesture && !turnFrame && !hovered &&
        !serviceHovered && servicePointer === null && document.activeElement !== serviceLink &&
        !document.body.matches(".menu-open, .radial-menu-open");
    }

    function stopClock() {
      clearTimeout(timer);
      if (rewindFrame) cancelAnimationFrame(rewindFrame);
      rewindFrame = 0;
    }

    function schedule() {
      stopClock();
      if (!canRotate()) return;
      const delay = phase === "read" ? READ_DELAY : phase === "top" ? TOP_DELAY : AUTO_DELAY;
      timer = setTimeout(() => {
        if (!canRotate()) return;
        if (phase === "read") rewind();
        else navigate(current + 1, false);
      }, delay);
    }

    function rewind() {
      const quote = quotes[current];
      const from = quote.scrollTop;
      const start = performance.now();
      function step(now) {
        rewindFrame = 0;
        if (!canRotate()) return;
        const fraction = from > 0 ? Math.min(1, Math.max(0, (now - start) / 450)) : 1;
        quote.scrollTop = from * Math.pow(1 - fraction, 3);
        autoScrollTop = quote.scrollTop;
        if (fraction < 1) rewindFrame = requestAnimationFrame(step);
        else {
          phase = "top";
          schedule();
        }
      }
      step(start);
    }

    function holdReview() {
      stopClock();
      autoScrollTop = null;
      phase = "read";
      schedule();
    }

    function settleTurn(index = current) {
      if (!turnFrame) return;
      cancelAnimationFrame(turnFrame);
      turnFrame = 0;
      display(index);
    }

    function lockSelection() {
      if (gesture?.axis === "x") {
        gesture = null;
        display(current);
      } else {
        settleTurn();
      }
    }

    function navigate(index, manual = true, start = 0) {
      if (dialog.open || gesture) return;
      settleTurn(target);
      stopClock();
      target = wrap(index);
      const delta = wrap(target - origin);
      const end = !delta ? 0 : delta > total / 2 ? -1 : 1;
      phase = manual ? "read" : "browse";
      const instant = motion.matches || (!start && !end) || Math.min(delta, total - delta) > 1;
      const duration = start ? Math.max(200, 510 * Math.abs(end - start)) : 740;
      const began = performance.now();
      function step(now) {
        const t = instant ? 1 : Math.max(0, Math.min(1, (now - began) / duration));
        if (t < 1) {
          const ease = start ? 1 - Math.pow(1 - t, 3) : t * t * t * (10 + t * (-15 + 6 * t));
          draw(start + (end - start) * ease);
          turnFrame = requestAnimationFrame(step);
        } else {
          turnFrame = 0;
          display(target, manual && !!end);
          schedule();
        }
      }
      step(began);
    }

    function syncPlayback() {
      if (document.hidden || !visible || motion.matches || document.body.matches(".menu-open, .radial-menu-open")) {
        settleTurn();
      }
      schedule();
    }

    function updateVisibility() {
      frame = 0;
      let rect = track.getBoundingClientRect();
      const top = Math.max(0, header?.getBoundingClientRect().bottom || 0);
      const room = Math.max(0, innerHeight - top);
      const availableHeight = Math.min(rect.height, room);
      const threshold = availableHeight / 2;
      const shownHeight = () => Math.min(innerHeight, rect.bottom) - Math.max(top, rect.top);

      const now = performance.now();
      const documentTop = rect.top + window.scrollY;
      const scrollDelta = Math.abs(window.scrollY - lastScrollY);
      const layoutDelta = Math.abs(documentTop - lastDocumentTop);
      if (innerWidth === lastWidth && scrollDelta > 2 && layoutDelta < Math.max(1, scrollDelta * .05)) {
        reflowUntil = 0;
      }
      if (lastWidth !== innerWidth) {
        lastWidth = innerWidth;
        reflowUntil = readingOffset !== null && !dialog.open ? now + 820 : 0;
        if (reflowUntil) {
          setTimeout(checkVisibility, 640);
        }
      }
      const active = document.activeElement;
      if (dialog.open || document.body.matches(".menu-open, .radial-menu-open") ||
          (active !== document.body && !carousel.closest("#reviews").contains(active))) reflowUntil = 0;
      if (now < reflowUntil && threshold > 0) {
        const focusBottom = panel.contains(active) ? active.getBoundingClientRect().bottom + 6 : -Infinity;
        if (shownHeight() < threshold || focusBottom > innerHeight + 1) {
          const offset = Math.max(0, Math.min(readingOffset, room - rect.height));
          const shift = Math.max(rect.top - top - offset, focusBottom - innerHeight);
          if (Math.abs(shift) > 1) {
            window.scrollBy({ top: shift, behavior: "instant" });
            rect = track.getBoundingClientRect();
          }
        }
      }
      lastDocumentTop = documentTop;
      lastScrollY = window.scrollY;
      const shown = shownHeight();
      if (now >= reflowUntil) {
        readingOffset = threshold > 0 && shown >= threshold ? rect.top - top : null;
      }
      const readable = availableHeight > 0 && shown >= availableHeight * 0.65;
      if (readable !== visible) {
        visible = readable;
        syncPlayback();
      }
    }

    function checkVisibility() {
      if (!frame) frame = requestAnimationFrame(updateVisibility);
    }

    function realign() {
      const nextWidth = track.clientWidth;
      if (nextWidth !== width) {
        width = nextWidth;
        track.style.perspective = (width * 3.35) + "px";
        draw(progress);
      }
      updateFade();
      updateVisibility();
    }

    quotes.forEach((quote, i) => {
      quote.setAttribute("aria-label", "Review by " + cards[i].querySelector("strong").textContent);
      quote.addEventListener("scroll", () => {
        if (i !== current) return;
        updateFade();
        if (autoScrollTop !== null && Math.abs(quote.scrollTop - autoScrollTop) < 1) return;
        holdReview();
      }, { passive: true });
    });

    stage.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;
      const link = !!event.target.closest("a, button");
      settleTurn();
      keyboardFocus = false;
      const rect = track.getBoundingClientRect();
      const side = event.clientX < rect.left ? -1 : event.clientX > rect.right ? 1 : 0;
      gesture = {
        id: event.pointerId, x: event.clientX, y: event.clientY, start: performance.now(),
        side, axis: null, amount: 0, link
      };
      stopClock();
    });
    stage.addEventListener("pointermove", event => {
      const g = gesture;
      if (!g || g.id !== event.pointerId || g.link) return;
      const dx = event.clientX - g.x;
      const dy = event.clientY - g.y;
      if (!g.axis) {
        if (Math.hypot(dx, dy) < 8) return;
        g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (g.axis === "x") stage.setPointerCapture(event.pointerId);
      }
      if (g.axis !== "x") return;
      g.amount = Math.max(-1, Math.min(1, -dx / (.79 * width)));
      if (!motion.matches) draw(g.amount);
    });
    function endGesture(event) {
      const g = gesture;
      if (!g || (event.pointerId != null && g.id !== event.pointerId)) return;
      gesture = null;
      if (event.type === "pointerup" && g.axis === "x") {
        const move = Math.abs(g.amount) > .19 ||
          (Math.abs(g.amount) > .06 && performance.now() - g.start < 260);
        navigate(origin + (move ? Math.sign(g.amount) : 0), true, g.amount);
      } else if (event.type === "pointerup" && g.side && !g.axis && !g.link) {
        navigate(current + g.side);
      } else {
        if (g.axis === "x") draw(0);
        if (event.type === "pointerup" && !g.axis) holdReview();
        else schedule();
      }
    }
    window.addEventListener("pointerup", endGesture);
    window.addEventListener("pointercancel", endGesture);
    stage.addEventListener("lostpointercapture", event => {
      if (event.target === stage) endGesture(event);
    });
    stage.addEventListener("touchstart", () => {
      touching = true;
      stopClock();
    }, { passive: true });
    function release(event) {
      if (!touching) return;
      touching = event.touches.length > 0;
      schedule();
    }
    window.addEventListener("touchend", release, { passive: true, capture: true });
    window.addEventListener("touchcancel", release, { passive: true, capture: true });
    window.addEventListener("blur", event => {
      touching = false;
      servicePointer = null;
      endGesture(event);
      schedule();
    });
    for (const area of [track, ...panel.querySelectorAll("button")]) {
      area.addEventListener("pointerenter", event => {
        if (event.pointerType !== "mouse") return;
        hovered = true;
        schedule();
      });
      area.addEventListener("pointerleave", event => {
        if (event.pointerType !== "mouse") return;
        hovered = false;
        schedule();
      });
    }

    function holdService() {
      lockSelection();
      stopClock();
    }
    serviceLink.addEventListener("pointerenter", event => {
      if (event.pointerType !== "mouse") return;
      serviceHovered = true;
      if (phase === "browse") settleTurn();
      stopClock();
    });
    serviceLink.addEventListener("pointerleave", event => {
      if (event.pointerType !== "mouse") return;
      serviceHovered = false;
      schedule();
    });
    serviceLink.addEventListener("pointerdown", event => {
      if (!event.isPrimary) return;
      servicePointer = event.pointerId;
      holdService();
    });
    function releaseService(event) {
      if (servicePointer !== event.pointerId) return;
      servicePointer = null;
      schedule();
    }
    window.addEventListener("pointerup", releaseService);
    window.addEventListener("pointercancel", releaseService);
    serviceLink.addEventListener("focus", holdService);
    serviceLink.addEventListener("click", lockSelection);

    window.addEventListener("pagehide", () => {
      if (!current && !quotes[0].scrollTop && !history.state?.cleanflowReview) return;
      const cleanflowReview = { index: current, top: quotes[current].scrollTop };
      try {
        history.replaceState({ ...history.state, cleanflowReview }, "");
      } catch {
      }
    });

    track.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      settleTurn(target);
      navigate(current + (event.key === "ArrowRight" ? 1 : -1));
    });
    carousel.addEventListener("focusin", event => {
      if (transferringFocus) return;
      keyboardFocus = event.target.matches(":focus-visible");
      if (keyboardFocus) settleTurn();
      schedule();
    });
    carousel.addEventListener("focusout", () => queueMicrotask(() => {
      if (!carousel.contains(document.activeElement)) {
        keyboardFocus = false;
        schedule();
      }
    }));

    panel.querySelector(".rc-prev").addEventListener("click", () => {
      settleTurn(target);
      navigate(current - 1);
    });
    panel.querySelector(".rc-next").addEventListener("click", () => {
      settleTurn(target);
      navigate(current + 1);
    });
    pause.addEventListener("click", () => {
      paused = !paused;
      settleTurn();
      pause.classList.toggle("is-paused", paused);
      pause.setAttribute("aria-label", paused ? "Resume automatic rotation" : "Pause automatic rotation");
      if (!paused) {
        hovered = false;
        keyboardFocus = false;
        phase = quotes[current].scrollTop ? "read" : "browse";
        if (phase === "read" && canRotate()) {
          rewind();
          return;
        }
      }
      schedule();
    });

    let readerWidth;
    function openReader() {
      lockSelection();
      stopClock();
      const card = cards[current];
      dialog.querySelector("#rc-reviewer").replaceChildren(card.querySelector("strong").cloneNode(true));
      dialog.querySelector(".rc-service").textContent = card.querySelector(".review-meta").textContent;
      reading.querySelector("p").textContent = quotes[current].textContent;
      dialog.querySelector(".rc-reader-actions a").href = card.dataset.source;
      readerWidth = innerWidth;
      dialog.showModal();
      dialog.scrollTop = 0;
      reading.scrollTop = 0;
      reading.focus({ preventScroll: true });
    }
    dialog.querySelectorAll(".rc-close").forEach(button => {
      button.addEventListener("click", () => dialog.close());
    });
    dialog.addEventListener("close", () => {
      const readerButton = readerButtons[current];
      const button = readerButton.getBoundingClientRect();
      const top = (header?.getBoundingClientRect().bottom || 0) + 8;
      const card = track.getBoundingClientRect();
      const resized = readerWidth !== innerWidth;
      if (resized && (button.top < top || button.bottom > innerHeight || card.top < top)) {
        const shift = Math.max(card.top - top, button.bottom + 12 - innerHeight);
        window.scrollBy({ top: shift, behavior: "instant" });
      }
      readerButton.focus({ preventScroll: true });
      holdReview();
    });

    const Audio = window.AudioContext || window.webkitAudioContext;
    let audio;
    function tick() {
      if (sound.getAttribute("aria-pressed") !== "true" || audio?.state !== "running") return;
      const now = audio.currentTime;
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.frequency.setValueAtTime(500, now);
      tone.frequency.exponentialRampToValueAtTime(340, now + .05);
      volume.gain.setValueAtTime(.0001, now);
      volume.gain.exponentialRampToValueAtTime(.045, now + .005);
      volume.gain.exponentialRampToValueAtTime(.0001, now + .16);
      tone.connect(volume).connect(audio.destination);
      tone.start(now);
      tone.stop(now + .18);
    }
    sound.hidden = !Audio;
    sound.addEventListener("click", async () => {
      const enabled = sound.getAttribute("aria-pressed") !== "true";
      sound.setAttribute("aria-pressed", String(enabled));
      if (!enabled) return;
      try {
        if (!audio) audio = new Audio();
        await audio.resume();
        tick();
      } catch {
        sound.setAttribute("aria-pressed", "false");
        sound.hidden = true;
      }
    });

    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      window.addEventListener(event, () => { reflowUntil = 0; }, { passive: true });
    }
    window.addEventListener("scroll", checkVisibility, { passive: true });
    window.addEventListener("resize", realign);
    window.addEventListener("pageshow", realign);
    if ("ResizeObserver" in window) {
      const resize = new ResizeObserver(realign);
      resize.observe(track);
      resize.observe(document.body);
    }
    const menuState = new MutationObserver(syncPlayback);
    menuState.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", syncPlayback);
    motion.addEventListener("change", syncPlayback);

    carousel.classList.add("rc-ready");
    panel.hidden = false;
    width = track.clientWidth;
    track.style.perspective = (width * 3.35) + "px";
    const saved = history.state?.cleanflowReview;
    if (saved && performance.getEntriesByType("navigation")[0]?.type === "back_forward" &&
        Number.isInteger(saved.index) && cards[saved.index]) {
      display(saved.index);
      phase = "read";
      function restoreReadingPosition() {
        if (current === saved.index && !gesture && !quotes[current].scrollTop) {
          quotes[current].scrollTop = saved.top;
        }
      }
      window.addEventListener("pageshow", async () => {
        await document.fonts?.ready;
        requestAnimationFrame(() => requestAnimationFrame(restoreReadingPosition));
      }, { once: true });
    } else {
      display(0);
    }
    realign();
    document.fonts?.ready.then(realign);
  }

/* The route table is generated from the decision register and the December 16 field changes.
   Only accepted action IDs and in-memory context go into history. No contact fields, files,
   referrals, media state, or form side effects are owned here. */
function makeModel() {
  const data = {"home":["Start","entry","Let Us Help You Understand What’s Going On","Show us what you’re seeing. See your result before sharing contact details. Photos optional.",[["gutters","Gutters","gutters","area"],["pipe","Downspouts","pipe","area"],["land","Yard & drainage","land","area"],["dryer","Dryer vent","dryer","area"],["routine","Routine gutter cleaning","form","request","","request=clean direct=yes"],["services","Other services","services"],["unsure","I’m not sure","unsure"],1]],"areas":["Start","observation","Where do you notice the problem?","Where a drip lands can be different from where it starts.",[["gutters","Gutters","gutters","area"],["pipe","Downspouts","pipe","area"],["land","Yard & drainage","land","area"],["dryer","Dryer vent","dryer","area"],["services","Other services","services"],["unsure","I’m not sure","unsure"],1],"We can start with what you remember."],"unsure":["Start","observation","What caught your eye?","You can name just the spot or describe it in your own words.",[["edge","Water near the roof","gutters","observation","","area=roof"],["pipe","A wet downspout","pipe","observation","","area=pipe"],["lawn","Water on the ground","land","observation","","area=yard"],["dryer","Something with the dryer","dryer","area","Dryer"],["other","I’d rather describe it","form"],["services","Other services","services"],["open","I’m not sure yet","result"],1],"We’ll review the part you remember and leave the cause open."],"gutters":["Gutters","observation","Where did the water first appear?","Water on the wall may have started above the gutter. Remember which side of the edge got wet first.",[["front","Water went over the front edge","valley","observation","","","We’d compare where the stream lands with the path to the nearest opening."],["behind","Water ran behind the gutter","along","observation","","","We’d check the roof edge and how the gutter sits against the trim. Water can miss even a clear gutter."],["miter","At a gutter corner","miter","location"],["seam","I saw water below a gutter seam","result","observation","","","We’d trace the wet line above the seam before checking the joint."],["below","I only saw splashing below","result","observation","","","We’d check the roof edge and the outlet. A splash alone leaves the source open."],["guard","Near a gutter guard","along","location","","guard=yes"],["worn","A shape or attachment caught my eye","condition"],["unsure","I’m not sure","result","unknown"],1],"We’d check how water enters from the roof and where it can leave."],"valley":["Gutters","observation","What did the water do first?","Two roof slopes can send a concentrated stream to one short section.",[["full","The gutter filled before it spilled","along","observation","","","We’d follow the flow from the gutter opening into the first bend."],["past","Water shot past the edge","along","observation","","","We’d check where the roof concentrates water and where that stream lands."],["unsure","It was hard to tell","along","unknown"],1],"We’d compare where rain lands and how quickly it can leave."],"along":["Gutters","observation","Where along the gutter?","A short spill can have a different starting point from a wet line along a whole side.",[["corner","Near a roof valley","result","location","","","We’d look at the meeting point of the roof slopes."],["middle","One spot in the middle","result","location","","","We’d check the slope from that spot to the opening."],["length","Along a long stretch","result","location","","","We’d follow that side to check whether water can reach the outlet."],["cover","By a gutter guard","result","location","","","We’d look at where water reaches the cover.","hide_guard_repeat"],["covers","Across several guarded sections","result","location","","","We’d compare the covered sections with the run below."],["unsure","I’m not sure","result","unknown"],1],"We’d follow the selected section toward the nearest outlet."],"condition":["Gutters","observation","What did you see along the edge?","A stain can remain long after the last rain. A change in shape tells a different story.",[["dip","A low section","result","observation"],["gap","A gap by the wall","result","observation"],["joint","A seam or end cap","result","observation"],["mark","A stain on the trim","result","observation"],["damage","A dent or other damage","result","observation"],["unsure","I’m not sure","result","unknown"],1],"We’d compare the support and shape of that section with the roof edge."],"pipe":["Downspouts","observation","Where do you see the water first?","A wet trail can run down a pipe before a drop lets go.",[["bend","At the top bend","bend","location"],["seam","Along the downspout","seam","location"],["bottom","At the ground","bottom","location"],["loose","A section is loose","loose","observation"],["else","Somewhere else","result","location","Another part of the downspout"],["unsure","I’m not sure","result","unknown"],1],"We’d follow the pipe from the gutter opening to the ground."],"bend":["Downspouts","observation","Where did the water first appear?","Two drops can fall from the same bend. A wet trail higher up is a clue that the water reached the bend from above.",[["elbow","Under the first bend","result","observation","Water first appeared under the first bend.","upper=yes","We’d check the fit at the elbow and look just above it for a wet trail."],["above","Above the bend, then down the outside","result","observation","Water reached the bend from above and ran down the outside.","upper=yes","We’d trace the wet trail higher to see where it started."],["rim","Over the gutter rim","result","observation","Water spilled over the gutter rim.","upper=yes","We’d check how water reaches the opening and passes through the bend."],["wet","I only saw a wet spot","result","observation","","upper=yes"],["spot","I only know the spot","result"],["other","Something else","result","observation"],["unsure","I couldn’t tell","result","unknown"],1],"We’d inspect where the opening meets the top bend."],"seam":["Downspouts","observation","What did you notice here?","A drop can travel along the outside of a pipe before it falls. The first wet spot helps trace its path.",[["higher","Water came from above","result","observation","","","We’d follow the trail upward to see where it started."],["onSeam","I saw a drip here","result","observation","","","We’d trace the water above that spot before checking the pipe there."],["loose","A section looked loose","loose","observation"],["spot","I only know the spot","result"],["other","Something else","result","observation"],["unsure","I’m not sure","result","unknown"],1],"We’d check the pipe above this spot and how the pieces fit together."],"loose":["Downspouts","observation","What looked loose?","A gap between sections and a loose wall support can look similar from a distance.",[["gap","Two pieces were apart","result","observation","","","We’d check how the two pipe sections fit together."],["wall","The pipe pulled away from the wall","result","observation","","","We’d check the wall support and how it holds the pipe."],["both","Both","result","observation","Two pieces were apart and the pipe pulled away from the wall."],["unsure","I’m not sure","result","unknown"],1],"We’d check both the fit and how the pipe is supported."],"bottom":["Ground","observation","What happens at the bottom?","Flow at the pipe and where the water ends up are two different clues.",[["open","Water runs out of the open end","settle","observation","","connection=open delivery=open","We’d follow water across the ground. An open outlet can still send water back toward a wall."],["buried","Water comes back up around a buried pipe","destination","observation","Water came up around the buried connection at the house.","connection=buried delivery=rise","We’d check whether water can get down the spout, then test the buried line separately. Water at the connection alone can’t tell us why it rose."],["puddle","I only found a puddle","settle","observation","","delivery=puddle","We’d follow water toward that spot from different directions. Its source is still open."],["dry","Little or no water came out","result","observation","","delivery=dry","We’d follow the path from the gutter opening downward to see whether anything slows the flow."],["splash","It splashed against the wall","settle","observation","","delivery=splash"],["loose","The connection looked loose","loose","observation"],["setup","I only know the pipe goes into the ground","destination","configuration","","connection=buried"],["other","Another setup","result","configuration"],["unsure","I’m not sure","result","unknown"],1],"We’d check how water leaves at ground level and where it can go."],"settle":["Ground","observation","Where did the water settle?","Where you saw water collect can be different from where it started.",[["base","At the base of the downspout","base_follow","settled","","settled=base"],["wall","By the foundation","wall_follow","settled","","settled=wall"],["out","Farther out in the yard","timing","settled","","settled=out"],["two","By the foundation and farther out","scope","settled","","settled=two"],["away","It flowed away across the ground","result","settled","","settled=away","","saw_water"],["unsure","I’m not sure","result","unknown"],1],"We’d check the ground around the reported spot and establish the source separately."],"wallpath":["Ground","observation","How did water reach the wall?","The direction of spray and the slope of the ground can both matter.",[["spray","It splashed directly onto the wall","result","observation"],["return","It ran back along the ground","result","observation"],["both","I saw both","result","observation","Water splashed onto the wall and ran back along the ground."],["unsure","I only saw where it settled","result","unknown"],1],"We’d compare the direction of discharge and the ground near the wall."],"land":["Yard","observation","Where did you notice water?","A puddle shows where water collected. The source may be farther uphill.",[["wall","Right by the house","timing","observed_at","Water was visible right by the house.","area=yard settled=wall"],["yard","Farther out in the yard","timing","observed_at","Water was visible farther out in the yard.","area=yard settled=yard"],["both","In both areas","scope","observed_at","Water was visible by the house and farther out in the yard.","area=yard settled=both"],["cap","I saw water at a drain, pipe or outlet","destination","observation","Water by a drain, pipe or outlet in the yard","origin=yard yard_report=yes"],["inside","Indoors","inside","location"],["layout","I only know the layout","destination","location","Yard feature","origin=yard"],["unsure","I’m not sure","result","unknown"],1],"We’d look at what drains into that spot and where water can leave."],"destination":["Destinations","observation","What do you recognize, if anything?","A yard feature can be nearby without serving this downspout. It’s fine to leave the connection open.",[["daylight","An open pipe farther out in the yard","link","recognized","","fixture=daylight"],["far","A pop-up cap in the lawn","link","recognized","","fixture=far"],["grate","A catch basin or grate","link","recognized","","fixture=grate"],["drywell","A dry well I know about","link","recognized","","fixture=drywell"],["line","Another known line, such as a storm connection","link","recognized","","fixture=line"],["other","Something else","post_destination","recognized","Another type of feature"],["skip","Skip this detail","post_destination"],["unknown","I can’t see the end or I’m not sure","post_destination","unknown","Destination unknown"],1],"We’d check the layout before assuming where the water goes."],"link":["Destinations","observation","How do you know what it connects to?","Recognizing a feature and knowing which pipe feeds it are two separate things.",[["seen","I’ve seen which downspout connects to it","by_fixture","link_basis","","link=seen"],["record","A record or installer identifies the downspout","by_fixture","link_basis","","link=reported"],["only","I recognize the feature only","by_fixture","link_basis","I recognize the feature only. Connection unknown.","link=unknown"],["other","I know this feature serves another line","by_fixture","link_basis","","link=other"],["unknown","I’m not sure","by_fixture","link_basis","Connection unknown.","link=unknown"],1],"We’d verify the route before checking the two ends together."],"daylight":["Destinations","observation","What did you see at the open pipe in the yard?","Seeing an open pipe in the yard tells you where to look for discharge. Its inlet can still be unknown.",[["out","Water flowed out","after_fixture","feature_report","","feature=out feature_water=yes"],["dry","I saw little or no flow","after_fixture","feature_report","","feature=dry"],["wet","I only saw water nearby","after_fixture","feature_report","","feature=wet feature_water=yes"],["unsure","I didn’t see it or I’m not sure","after_fixture","unknown"],1],"We’d check where the pipe opens and where surface water goes from there."],"far":["Destinations","observation","What did you see at the pop-up?","A pop-up cap lifts to let water out in the lawn. That can happen even when water also escapes at the house.",[["both","Water came out at the lawn cap","after_fixture","feature_report","Water came out at the lawn cap.","feature=both feature_water=yes"],["lift","The lid moved, but I didn’t see water","after_fixture","feature_report","","feature=lift"],["still","The lid stayed down when I saw it","after_fixture","feature_report","","feature=still"],["wet","I only saw a wet patch","after_fixture","feature_report","","feature=wet feature_water=yes"],["houseOnly","I only saw water at the house","after_fixture","feature_report","","feature=houseOnly","","prior_rise"],["unsure","I didn’t see it or I’m not sure","after_fixture","unknown"],1],"We’d check how the lid sits and review the area around the outlet separately from the house."],"grate":["Destinations","observation","Which way did water move at the grate?","A grate may collect runoff from the ground. Its presence alone doesn’t show where any pipe ends.",[["in","Water went in","after_fixture","feature_report","","feature=in feature_water=yes"],["out","Water came up through it","after_fixture","feature_report","","feature=out feature_water=yes"],["wet","Water stood beside it","after_fixture","feature_report","","feature=wet feature_water=yes"],["both","I saw water move both ways","after_fixture","feature_report","","feature=both feature_water=yes"],["unsure","I didn’t see it or I’m not sure","after_fixture","unknown"],1],"We’d check the direction water moved and identify which lines meet there."],"drywell":["Destinations","observation","What did you notice above that area?","A wet surface alone can’t tell you how a buried system is taking water.",[["wet","The area stayed wet","after_fixture","feature_report","","feature=wet feature_water=yes"],["rise","Water came to the surface","after_fixture","feature_report","","feature=rise feature_water=yes"],["none","I saw nothing unusual","after_fixture","feature_report","","feature=none"],["unsure","I didn’t see it or I’m not sure","after_fixture","unknown"],1],"We’d review the reported layout and any surface observations separately."],"line":["Destinations","observation","What do you already know about that line?","A record can help identify a route even when the end is out of sight.",[["storm","I was told it connects to a storm drain","after_fixture","feature_report","","feature=storm"],["other","I know a different destination","after_fixture","feature_report","","feature=other"],["hidden","I haven’t seen the end","after_fixture","feature_report","","feature=hidden"],["unsure","I didn’t see it or I’m not sure","after_fixture","unknown"],1],"We’d review any known route and the part of it you observed."],"cap":["Destinations","observation","What did you notice at the house?","Water at a yard fixture and at the house can be separate observations.",[["atHome","Water came up around a pipe at the house","yard_after_house","observation","","delivery=rise"],["wet","I only noticed a wet spot there","yard_after_house","observation","I only noticed a wet spot at the house.","delivery=wet"],["none","I saw no water at the house","yard_after_house","observation","I saw no water at the house."],["unsure","I didn’t see the house end or I’m unsure","yard_after_house","unknown"],1],"We’d look at the house and yard separately, then verify any connection."],"scope":["Yard","observation","Which spot can you describe afterward?","One patch can dry before the other. You can describe each separately.",[["house","The spot at the house","timing","timing_scope","","scope=house"],["yard","The spot farther out","timing","timing_scope","","scope=yard"],["both","Both were the same","timing","timing_scope","","scope=both"],["different","They were different","timing_house","timing_scope","","scope=different"],["unsure","I didn’t see them afterward","result","unknown"],1],"We’d compare the ground near the house with the area farther out."],"timing_house":["Yard","observation","How long did water stay by the house?","Time at this spot can be different from the rest of the yard.",[["soon","It cleared soon after rain","timing","house_duration","","house_time=soon"],["hours","Several hours","timing","house_duration","","house_time=hours"],["later","Until the next day or longer","timing","house_duration","","house_time=later"],["varies","It depends on the storm","timing","house_duration","","house_time=varies"],["unknown","I’m not sure","timing","house_duration","","house_time=unknown"],1],"We’d consider when the house patch cleared separately."],"timing":["Yard","observation","How long did the water stay?","A brief surge and a patch that stays wet can have different starting points.",[["noPool","I saw water moving but no pool","result","duration","Moving water observed. No pooling seen.","","","moving_only"],["soon","It cleared soon after rain","result","duration","","time=soon","We’d trace runoff into that spot during a surge."],["hours","Several hours","result","duration","","time=hours","We’d check the surface route and how water leaves the spot."],["later","Until the next day or longer","result","duration","","time=later","We’d look for a low area and review the available drainage path."],["varies","It depends on the storm","result","duration","","time=varies","We’d compare how runoff reaches this spot in different storms."],["unknown","I didn’t see it later or I’m unsure","result","duration","","time=unknown"],1],"We’d check what drains toward that area and how water can leave."],"inside":["Yard","observation","Where was the wet spot?","The nearest outside wall can help locate the area. An indoor spot alone leaves the source open.",[["floor","On the floor","result","observation"],["wall","On an inside wall","result","observation"],["basement","In the basement or crawlspace","result","observation"],["other","I’d rather describe it","form"],["unsure","I’m not sure","result","unknown"],1],"We’d review the outside water path nearest that spot."],"dryer":["Dryer","observation","What have you noticed?","A clean lint screen tells you very little about the duct farther along.",[["hot","Unusual heat or a burning smell","hot","safety"],["fire","I suspect a fire","fire","safety"],["slow","Loads take longer","load","observation"],["hood","I noticed the outside cover","hood","location"],["weak","The outside flap barely opens","exit","observation","","","We’d look at the cover and the rest of the duct. Flap movement alone cannot measure airflow."],["noHood","I haven’t seen the cover","exit","observation"],["lint","I noticed lint","duct","observation"],["hose","A crushed or kinked hose","duct","observation","","","We’d look at the connection behind the dryer and how it enters the duct."],["ventless","I know it’s ventless","ventless","configuration"],["dryerService","I want a dryer vent cleaning","exit","request","Dryer vent cleaning","direct=yes request=dryer"],["unsure","I’m not sure","result","unknown"],1],"We’d review the vent path from the dryer to its outside cover."],"load":["Dryer","observation","Which loads take longer?","Fabric and load size can change drying time. A change with your usual load is useful to remember.",[["usual","My usual loads take longer now","hood","observation"],["heavy","Mostly bulky or heavy items","hood","observation"],["unsure","I’m not sure","hood","unknown"],1],"We’d ask what changed with your usual loads before checking the vent path."],"hood":["Dryer","observation","What did the outside cover do?","The flaps can stick. Their movement alone cannot measure airflow through the duct.",[["flowing","The flaps opened","exit","observation","The outside flaps opened."],["limited","The flaps barely moved","exit","observation","The outside flaps barely moved."],["shut","They stayed shut","exit","observation","The outside flaps stayed shut."],["other","My cover looks different","exit","observation"],["unsure","I haven’t seen it or I’m not sure","exit","unknown"],1],"We’d check the cover and the duct behind it. How far a flap opens alone can’t tell us how much air gets through."],"duct":["Dryer","observation","Which part was cleaned, if you know?","Cleaning the screen leaves the condition of the rest of the duct unknown.",[["screen","Only the lint screen","exit","observation"],["run","The full vent run","exit","observation"],["never","Neither, as far as I know","exit","observation"],["unsure","I’m not sure","exit","unknown"],1],"We’d review the connector and the full route to the outlet."],"exit":["Dryer","observation","Where does the vent exit?","Exit height helps plan access. There’s no need to go outside or run the dryer.",[["exit0","Low on a wall","after_exit","vent_exit","","exit=wall_low"],["exit1","High on a wall","after_exit","vent_exit","","exit=wall_high"],["exit2","On the roof","after_exit","vent_exit","","exit=roof"],["exit3","I’m not sure","after_exit","vent_exit","","exit=unknown"],["ventless","I know it’s ventless","ventless","configuration"],1],"We’d confirm access and review the route back to the dryer."],"hot":["Safety","stop","Stop using the dryer","If you suspect a fire, get out, stay out and call 911 from outside. For a burning smell or unusual heat, stop using the dryer. Have it inspected by a qualified professional before using it again.",[["fire","I suspect a fire","fire","safety"]]],"fire":["Safety","stop","Get out and stay out","Call 911 from outside. Do not go back inside."],"ventless":["Dryer","stop","A ventless dryer uses a different system","Check the model instructions or ask an appliance technician about maintenance."],"services":["Request","entry","What would you like an estimate for?","Choose the work you already have in mind. You can add a problem spot later.",[["routine","Routine gutter cleaning","form","request","","request=clean direct=yes"],["overflow","Overflow or downspout review","form","request","","direct=yes request=overflow"],["repair","Gutter repair","form","request","","direct=yes request=repair"],["drainage","Yard drainage","form","request","","direct=yes request=drainage"],["guards","Gutter guards","form","request","","direct=yes request=guards"],["replace","New gutters","form","request","","direct=yes request=replace"],["unsure","General assessment","form","request","","direct=yes request=unsure"],["dryer","Dryer vent cleaning","exit","request","","direct=yes request=dryer"],["none","I’d rather describe it","form"],1]],"result":["Review","review","Your CleanFlow Checkup","What you noticed · What we’d check first",[["request","Request My Free Estimate","checkout"],["intent","I have a service in mind","intent"]]],"intent":["Request","optional","What would you like to request?","Your observations stay separate from your request.",[["clean","Gutter cleaning","c_downspout","request","","request=clean"],["overflow","Overflow or downspout review","o_where","request","","request=overflow"],["repair","Gutter repair","r_condition","request","","request=repair"],["drainage","Yard drainage","d_where","request","","request=drainage"],["guards","Gutter guards","gu_debris","request","","request=guards"],["replace","New gutters","rp_reason","request","","request=replace"],["unsure","General assessment","u_symptom","request","","request=unsure"],["dryer","Dryer vent cleaning","dr_airflow","request","","request=dryer"],["none","No service in mind","review","request","No service named","request=none"]]],"c_history":["Service details","optional","When were the gutters last cleaned?","An outlet can behave differently after a recent cleaning. A date gives that change context.",[["recent_refill","Recently, but they fill again fast","history_end","detail.c_history","","history=yes"],["within_year","Within the last year","history_end","detail.c_history","","history=yes"],["one_two","One to two years ago","history_end","detail.c_history","","history=yes"],["long_never","Over two years, or never","history_end","detail.c_history","","history=yes"],["unknown","I’m not sure","history_end","unknown","","history=yes"],["skip","Skip optional details","service_end","","","history=yes"],1]],"c_downspout":["Service details","optional","During heavy rain, what do the downspouts do?","Different downspouts can behave differently in the same storm.",[["flows_fine","Water runs out normally","flow_end","detail.c_downspout","","flow_answer=flows_fine"],["backs_up_top","It backs up at the top","flow_end","detail.c_downspout","","flow_answer=backs_up_top"],["buried","It goes into the ground","flow_end","detail.c_downspout","","flow_answer=buried"],["pools_base","Water pools at the bottom","flow_end","detail.c_downspout","","flow_answer=pools_base"],["not_watched","I have not watched","flow_end","unknown","","flow_answer=not_watched"],["unsure","I’m not sure","service_end","unknown"],["skip","Skip optional details","service_end"],1]],"o_where":["Service details","optional","Where did you see the spill or backup, if any?","The first visible spill and the splash below may be some distance apart.",[["front_edge","Over the front edge","o_discharge","detail.o_where"],["downspout_top","At the top of a downspout","overflow_top","location"],["behind","Behind the gutter","o_discharge","detail.o_where","","","We’d check the roof edge and rear gap before focusing on debris."],["bottom","At the bottom of the downspout","o_discharge","location"],["unsure","I’m not sure","o_discharge","unknown"],["skip","Skip optional details","service_end"],1]],"o_discharge":["Service details","optional","What does the downspout do at the bottom?","Where water leaves a pipe and where it settles are separate clues.",[["onto_ground","Runs out onto the ground","o_cleaned","detail.o_discharge","","detail_discharge=onto_ground"],["into_ground","Goes into a buried pipe","o_cleaned","detail.o_discharge","","detail_discharge=into_ground"],["pools","Water pools right there","o_cleaned","detail.o_discharge","","detail_discharge=pools"],["unknown","I’m not sure","o_cleaned","unknown","","detail_discharge=unknown"],["skip","Skip optional details","service_end"],1]],"o_cleaned":["Service details","optional","What changed after the last cleaning?","A problem that stayed the same through a cleaning is worth tracing beyond the debris.",[["yes_returns","It improved, then came back","service_end","detail.o_cleaned"],["no_change","It stayed the same","service_end","detail.o_cleaned","","","We’d look beyond the previous cleaning and trace how water enters and leaves."],["never_tried","It hasn’t been cleaned","service_end","detail.o_cleaned"],["unknown","I’m not sure","service_end","unknown"],["skip","Skip optional details","service_end"],1]],"r_condition":["Service details","optional","Which detail have you noticed?","A drip can leave a mark some distance from the place it started.",[["leak_seam","A leak at a seam, corner, or end cap","r_extent","detail.r_condition"],["sagging","Sagging or pulling away","r_extent","detail.r_condition"],["loose","Loose or missing fasteners","r_extent","detail.r_condition"],["damaged","Dented or damaged section","r_extent","detail.r_condition"],["fascia","A stain or visible damage behind the gutter","r_extent","detail.r_condition"],["unsure","I’m not sure","r_extent","unknown"],["skip","Skip optional details","service_end"],1]],"r_extent":["Service details","optional","Is it one area or much of the home?","Separate spots can each have a different cause.",[["one_spot","One spot","service_end","detail.r_extent"],["few_spots","A few separate spots","service_end","detail.r_extent"],["most","Most of the gutters","service_end","detail.r_extent"],["unknown","I’m not sure","service_end","unknown"],["skip","Skip optional details","service_end"],1]],"d_where":["Service details","optional","Where does the water show up?","Water can travel along the ground before it collects.",[["foundation","Against the foundation","d_outlet","detail.d_where"],["downspout_base","At the base of a downspout","d_outlet","detail.d_where"],["yard","Standing water in the yard","d_outlet","detail.d_where"],["low_area","A low area away from the house","d_outlet","detail.d_where"],["indoors","Damp basement or crawlspace","service_end","detail.d_where","","","We’d discuss the nearest outdoor water path. The indoor mark alone leaves the source open."],["unsure","I’m not sure","d_outlet","unknown"],["skip","Skip optional details","service_end"],1]],"d_outlet":["Service details","optional","Does this downspout enter a buried pipe?","A pipe can disappear into the ground without a visible end.",[["buried_unknown","Yes. I don’t know where it ends.","d_rain","detail.d_outlet","","detail_outlet=buried_unknown"],["buried_known","Yes. I know where it ends.","d_rain","detail.d_outlet","","detail_outlet=buried_known"],["above_ground","No. It discharges above ground.","d_rain","detail.d_outlet","","detail_outlet=above_ground"],["unknown","I’m not sure","d_rain","unknown","","detail_outlet=unknown"],["skip","Skip optional details","service_end"],1]],"d_rain":["Service details","optional","What happens during heavy rain?","A short burst and a lasting pool may call for different checks.",[["backs_out","Water backs up out of the ground","service_end","detail.d_rain","","detail_rain=backs_out"],["drains_slow","It pools, then drains slowly","service_end","detail.d_rain","","detail_rain=drains_slow"],["never_drains","It never seems to drain","service_end","detail.d_rain","","detail_rain=never_drains"],["gutters_overflow","The gutters overflow too","service_end","detail.d_rain","","detail_rain=gutters_overflow"],["not_watched","I have not watched","service_end","unknown","","detail_rain=not_watched"],["unsure","I’m not sure","service_end","unknown"],["varies","It depends on the storm","service_end","detail.d_rain"],["skip","Skip optional details","service_end"],1]],"gu_debris":["Service details","optional","What material have you noticed?","Needles and fine grit can collect in different places than broad leaves.",[["leaves","Leaves","gu_existing","detail.gu_debris"],["needles","Pine needles or seeds","gu_existing","detail.gu_debris"],["grit","Roof grit or shingle granules","gu_existing","detail.gu_debris"],["mixed","A mix of everything","gu_existing","detail.gu_debris"],["unsure","I’m not sure","gu_existing","unknown"],["skip","Skip optional details","service_end"],1]],"gu_existing":["Service details","optional","Do you already have gutter guards?","Water can cross the top of a guard even if the gutter below is open.",[["none","No guards","gu_condition","detail.gu_existing"],["yes_clog","Yes, and they still clog","gu_condition","detail.gu_existing"],["yes_damaged","Yes, but they are damaged","gu_condition","detail.gu_existing"],["unknown","I’m not sure","gu_condition","unknown"],["skip","Skip optional details","service_end"],1]],"gu_condition":["Service details","optional","How do the gutters themselves look?","A cover sits on an existing gutter, so the support below matters too.",[["solid","Solid and straight","service_end","detail.gu_condition"],["sagging","Some sagging or loose sections","service_end","detail.gu_condition"],["leaking","Leaking in places","service_end","detail.gu_condition"],["unknown","I’m not sure","service_end","unknown"],["skip","Skip optional details","service_end"],1]],"rp_reason":["Service details","optional","What is driving the replacement?","Appearance and performance can be separate reasons for considering a change.",[["old","They are simply old","rp_extent","detail.rp_reason"],["undersized","They overflow in heavy rain","rp_extent","detail.rp_reason","","","We’d look at how runoff reaches the edge and where water can leave."],["damaged","Damaged or sagging badly","rp_extent","detail.rp_reason"],["cosmetic","Appearance or a remodel","rp_extent","detail.rp_reason","","","We’d review the appearance you want and the sections to include."],["unsure","I’m not sure they need replacing","rp_condition","detail.rp_reason"],["skip","Skip optional details","service_end"],1]],"rp_condition":["Service details","optional","What have you noticed about the gutters?","A single wet seam and several low sections can involve very different amounts of work.",[["leaks","They leak in places","rp_extent","detail.rp_condition"],["overflow","They overflow","rp_extent","detail.rp_condition"],["sag","They sag or feel loose","rp_extent","detail.rp_condition"],["look_bad","They just look bad","rp_extent","detail.rp_condition"],["unsure","I’m not sure","rp_extent","unknown"],["skip","Skip optional details","service_end"],1]],"rp_extent":["Service details","optional","How much of the home is affected?","The number of affected sides helps define what to include in an estimate.",[["one","One section","service_end","detail.rp_extent"],["few","A few sections","service_end","detail.rp_extent"],["whole","The whole home","service_end","detail.rp_extent"],["unknown","I’m not sure","service_end","unknown"],["skip","Skip optional details","service_end"],1]],"u_symptom":["Service details","optional","What have you noticed?","You can request an assessment even if you only know the general area.",[["overflow","Water spilling over in rain","u_when","detail.u_symptom"],["drip_stain","Dripping, staining, or a leak","u_when","detail.u_symptom"],["full","The gutters look full","u_when","detail.u_symptom"],["pooling","Water pooling near the house","u_when","detail.u_symptom"],["old","They look old or damaged","u_when","detail.u_symptom"],["nothing","Nothing specific","u_history","detail.u_symptom"],["unsure","I’m not sure","service_end","unknown"],["skip","Skip optional details","service_end"],1]],"u_when":["Service details","optional","When do you notice it?","How often a sign appears can help distinguish a brief surge from a persistent change.",[["heavy_rain","Only in heavy rain","u_history","detail.u_when"],["every_rain","Every time it rains","u_history","detail.u_when"],["always","All the time","u_history","detail.u_when"],["unknown","I’m not sure","u_history","unknown"],["varies","It depends on the storm","u_history","detail.u_when"],["skip","Skip optional details","service_end"],1]],"u_history":["Service details","optional","When were the gutters last serviced?","A past visit helps show what changed since then.",[["within_year","Within the last year","service_end","detail.u_history"],["one_two","One to two years ago","service_end","detail.u_history"],["long_never","Over two years, or never","service_end","detail.u_history"],["unknown","I’m not sure","service_end","unknown"],["skip","Skip optional details","service_end"],1]],"dr_airflow":["Service details","optional","What airflow do you remember at the outdoor vent?","The cover can stick. Flap movement alone cannot tell you the strength of airflow. Use only what you remember.",[["strong","The air felt strong","dr_history","detail.dr_airflow"],["weak","The air felt weak","dr_history","detail.dr_airflow"],["none","I noticed little or no air","dr_history","detail.dr_airflow"],["unknown","I haven’t noticed","dr_history","unknown"],["skip","Skip optional details","service_end"],1]],"dr_history":["Service details","optional","When was the full vent run last cleaned?","A clean screen leaves the condition of the longer duct unknown.",[["within_year","Within the last year","service_exit","detail.dr_history"],["over_year","Over a year ago","service_exit","detail.dr_history"],["never","Never, as far as I know","service_exit","detail.dr_history"],["unknown","I’m not sure","service_exit","unknown"],["skip","Skip optional details","service_end"],1]],"upper_detail":["Service details","optional","Where did the water first appear?","Two drops can fall from the same bend. A wet trail higher up is a clue that the water reached the bend from above.",[["rim","Over the gutter rim","o_discharge","detail.upper","Water spilled over the gutter rim."],["elbow","Under the first bend","o_discharge","detail.upper","Water first appeared under the first bend."],["above","Above the bend, then down the outside","o_discharge","detail.upper","Water reached the bend from above and ran down the outside."],["wet","Only a wet spot","o_discharge","detail.upper"],["unknown","I couldn’t tell","o_discharge","unknown"],["spot","I only know the spot","o_discharge"],["other","Something else","o_discharge","detail.upper"],["skip","Skip optional details","service_end"],1]],"conflict":["Review","clarify","Is this the same downspout?","Different downspouts and different storms can tell different stories.",[["same","Same downspout and storm","finish_details","resolution","Same outlet. Needs clarification.","resolution=same","","","Same spot and storm","Same spot and storm. Timing needs clarification."],["different","Different downspouts","finish_details","resolution","Different outlets.","resolution=different","","","Different spots","Different spots."],["changed","The connection changed","finish_details","resolution","The connection changed.","resolution=changed","","connection_only"],["otherTime","Different storms","finish_details","resolution","Different storms.","resolution=otherTime","","","Different storms","Different storms."],["unknown","I’m not sure","finish_details","resolution","Outlet or storm unclear.","resolution=unknown","","","I’m not sure","Spot or storm unclear."]],"We’d confirm which place and storm each observation belongs to before suggesting any work."],"review":["Review","review","Your CleanFlow Checkup","You can ask for an estimate even if the cause is unclear.",[["request","Request My Free Estimate","checkout"]]],"form":["Estimate","direct","Request My Free Estimate","Photos optional. Review your description before sending.",[["extra","Add optional service details","by_request","","","from_form=yes","","has_request"]]],"checkout":["Estimate","reviewed","Request My Free Estimate","Photos optional. Review your description before sending."],"miter":["Gutters","observation","What did you see at the corner?","The joint where two gutters meet is called a miter. A drop can travel along the underside before it falls.",[["drops","Drops formed underneath","result","observation","Drops formed under the gutter corner.","","We’d follow the underside back to the first wet spot, then check the corner joint."],["rim","Water went over the rim","result","observation","Water went over the rim at the gutter corner.","","We’d check how water reaches the corner and how it leaves both runs."],["spot","I only know the spot","result"],["other","Something else","result","observation"],["unknown","I’m not sure","result","unknown"],1],"We’d check where the two gutter runs meet and how each side drains."]}, starts = {"clean":"c_downspout","overflow":"o_where","repair":"r_condition","drainage":"d_where","guards":"gu_debris","replace":"rp_reason","unsure":"u_symptom","dryer":"dr_airflow"};
  const actions = {}, scenes = {}, undo = [], redo = [];
  Object.keys(data).forEach(key => {
    const [section, stage, heading, tip, answers = [], first = ''] = data[key];
    scenes[key] = {section, stage, heading, tip, first, rows: answers.map(row => {
      const [name, label, next, write, literal, tags, check, when, timed, timedNote] =
        row === 1 ? ['request', 'Request My Free Estimate', 'shortcut'] : row;
      const id = key + '.' + name, bits = {};
      if (tags) tags.split(' ').forEach(tag => {
        const [k,v] = tag.split('=');
        bits[k] = v;
      });
      return actions[id] = {id,key,label,next,write,literal:literal || label,bits,check,when,timed,timedNote};
    })};
  });
  const fresh = () => ({q:'home', places:[[]], active:0, service:[], cleaning:null, answers:{}, selected:''});
  let s = fresh();
  const at = () => s.places[s.active];
  const facts = ids => ids.reduce((t,id) => Object.assign(t, actions[id].bits),{});
  const selectedService = () => s.service.map(id => actions[id]).find(a => a.write === 'request');
  const serviceId = () => {
    const a = selectedService();
    return a && a.bits.request !== 'none' ? a.bits.request : '';
  };
  const safety = () => ['fire','hot'].includes(s.q) ? s.q : '';
  const stopped = () => scenes[s.q].stage === 'stop';
  const onForm = () => s.q === 'form' || s.q === 'checkout';
  const inReview = () => scenes[s.q].stage === 'review';
  const inDryer = () => [s.q].concat(s.service, ...s.places).some(id =>
    (actions[id] ? scenes[actions[id].key] : scenes[id]).section === 'Dryer' ||
    /^(home|areas|unsure)\.dryer$/.test(id)) || serviceId() === 'dryer' || !!safety();
  const role = () => s.q === 'exit' ? !!s.serviceExit : scenes[s.q].section === 'Service details';
  function context() {
    const t = Object.assign(facts(at()), facts(s.service));
    if (s.cleaning && (s.cleaning.date || s.cleaning.skip)) t.history = 'yes';
    if (role() && !t.exit && s.places.length === 1) t.exit = facts(s.places[0]).exit;
    return t;
  }
  function eligible(a,t) {
    switch (a.when) {
      case 'moving_only': return t.origin === 'yard' && ['out','in','both','rise'].includes(t.feature) && !t.delivery && !t.settled;
      case 'prior_rise': return t.delivery === 'rise';
      case 'hide_guard_repeat': return !t.guard;
      case 'has_request': return !!serviceId();
      case 'saw_water': return ['open','rise','splash'].includes(t.delivery) || ['out','both'].includes(t.feature);
      case 'no_history': return !t.history;
      case 'connection_only': return !!issues().find(x => !x.answer)?.structural;
      default: return true;
    }
  }
  function push(op) {
    undo.push([s,op]);
    // Each cleaning request owns one date, independent of navigation or flow edits.
    // A service switch starts fresh. Undoing that switch restores its original draft.
    const cleaning = s.cleaning;
    s = JSON.parse(JSON.stringify(s));
    s.cleaning = cleaning;
    s.selected = '';
    redo.length = 0;
  }
  function back() {
    if (safety() || !undo.length) return false;
    const [old,op] = undo.pop();
    redo.push([s,op]);
    s = Object.assign({},old,{selected:actions[op] ? op : old.selected});
    return true;
  }
  function urgent(kind) {
    if (!['fire','hot'].includes(kind) || safety() === 'fire' || kind === safety()) return false;
    if (!safety()) push('urgent');
    s.q = kind;
    if (kind === 'fire') undo.length = redo.length = 0;
    return true;
  }
  function correct() {
    if (safety() !== 'hot' || !undo.length) return false;
    s = undo.pop()[0];
    redo.length = 0;
    return true;
  }
  function reset() {
    if (safety()) return false;
    undo.length = redo.length = 0;
    s = fresh();
    return true;
  }
  function house() {
    if (!['services','ventless','form','checkout'].includes(s.q)) return false;
    if (s.cancelAt) {
      undo.length = s.cancelAt;
      s = undo.pop()[0];
      redo.length = 0;
      return true;
    }
    return reset();
  }
  function add() {
    if (!inReview() && !onForm()) return false;
    push('add');
    s.cancelAt = undo.length;
    if (at().some(id => actions[id].write)) s.active = s.places.push([]) - 1;
    else s.places[s.active] = [];
    s.q = 'areas';
    s.serviceExit = false;
    return true;
  }
  function change() {
    if (!onForm() && !inReview() && s.q !== 'conflict') return false;
    push('change');
    s.cancelAt = undo.length;
    s.q = s.direct || !s.places.some(p => p.length) ? 'services' : 'intent';
    s.selected = serviceId() ? s.q + '.' + (s.q === 'services' && serviceId() === 'clean' ? 'routine' : serviceId()) : selectedService() ? s.q + '.none' : '';
    s.changing = true;
    return true;
  }
  function historyDate(id) {
    if (!onForm() || !s.cleaning || s.cleaning.guided || s.cleaning.skip ||
        (id !== '' && !dateChoices().some(c => c.id === id))) return false;
    s.cleaning.date = id;
    redo.length = 0;
    return true;
  }
  const dateChoices = () => scenes.c_history.rows.filter(a => a.write).map(a => ({id:a.id,label:a.label}));

  function area(ids) {
    const names = {
      'pipe.bend':'Downspout · top bend','pipe.seam':'Along the downspout','pipe.bottom':'Downspout · ground',
      'pipe.else':'Another part of the downspout','gutters.miter':'Gutter corner','land.inside':'Indoors',
      'land.both':'House and yard','land.cap':'Yard · drain, pipe or outlet','land.layout':'Yard feature',
      'dryer.hood':'Dryer vent · outside cover'
    };
    let place = '';
    ids.forEach(id => {
      const a = actions[id];
      if (a.write === 'area') place = a.literal;
      if (names[id]) place = names[id];
      else if (a.write === 'location') place = [place,a.literal].filter(Boolean).join(' · ');
      if (a.bits.area && !place) place = scenes[a.next].section;
    });
    return place || 'Location unspecified';
  }
  function timingPlace(t) {
    if (t.scope === 'both') return 'House and yard';
    if (t.scope === 'yard' || t.scope === 'different' || t.settled === 'out' || t.settled === 'yard') return 'Yard';
    if (t.scope === 'house' || t.settled === 'wall' || t.settled === 'base' || (t.origin === 'yard' && t.delivery)) return 'House';
    if (t.origin === 'yard') return 'Yard';
    return 'Water duration';
  }
  function describe(a,t,service) {
    const {key,id,write,literal} = a;
    if (!write || write === 'request' || write === 'area' || (!service && write === 'location')) return '';
    const scoped = prefix => prefix + ' · ' + literal;
    if (key === 'timing_house') return scoped('House');
    if (key === 'timing') return scoped(timingPlace(t));
    if (key === 'exit') return scoped('Vent exit');
    if (key === 'c_history') return scoped('Last gutter cleaning');
    if (key === 'c_downspout') return scoped('Downspouts during heavy rain');
    if (key === 'upper_detail') return scoped('Top of downspout');
    if (key === 'o_where' && write === 'location') return scoped('Location selected');
    if (id === 'link.unknown' || id === 'destination.unknown') return literal;
    if (service || write === 'unknown' || /\.other$/.test(id)) return scoped(scenes[key].heading);
    if (write === 'recognized') return scoped('Feature recognized');
    if (write === 'link_basis') return scoped('Connection');
    if (write === 'feature_report') return scoped({daylight:'Yard pipe',far:'Lawn cap',grate:'Grate',drywell:'Dry well area',line:'Reported line'}[key]);
    if (write === 'settled') return scoped(t.fixture ? (t.delivery ? 'Water from the house area' : 'Water by the yard feature') : 'Where water settled');
    if (write === 'timing_scope') return scoped('Place for the timing question');
    if (key === 'duct') return scoped('Previously cleaned');
    if (key === 'inside') return scoped('Indoor wet spot');
    return literal;
  }

  function report(ids,i) {
    const t = facts(ids), factsList = [];
    let primary = '', secondary = '', fallback = '', art = '', best = -1;
    for (const id of ids) {
      const a = actions[id], row = scenes[a.key], line = describe(a,t,false);
      if (line) factsList.push(line);
      if (a.write === 'area' || a.bits.area) fallback = scenes[a.next].first;
      if (['location','observation','configuration'].includes(a.write) && scenes[a.next] && scenes[a.next].first) fallback = scenes[a.next].first;
      if (a.write === 'observation' && !a.bits.area && !['cap','exit'].includes(a.key)) fallback = row.first;
      if (a.check) {
        if (primary && ['along','timing','loose'].includes(a.key)) secondary = a.check;
        else primary = a.check;
      }
      if (a.write === 'feature_report') {
        if (primary) secondary = row.first;
        else primary = row.first;
      }
      if (id === 'cap.atHome') {
        secondary = primary;
        primary = row.first;
      }
      if (a.key === 'hood' && a.write === 'observation') primary = row.first;
      if (a.key === 'wallpath' && a.write === 'observation') secondary = row.first;
      if (id === 'land.inside') primary = scenes.inside.first;
      const rank = /^(bend\.(rim|above|elbow)|miter\.drops|bottom\.(open|buried|splash|dry|loose)|hood\.(limited|flowing|shut)|dryer\.weak|valley\.(past|full))$/.test(id) ? 5
        : /^(gutters\.(front|behind)|far\.both|daylight\.(out|dry)|grate\.(in|out|wet)|cap\.atHome|loose\.(wall|gap)|condition\.(gap|dip|mark)|duct\.(screen|run))$/.test(id) ? 4
        : /^(gutters\.(miter|guard)|along\.covers?|land\.(yard|wall)|load\.(usual|heavy)|bottom\.setup|settle\.(out|wall)|exit\.exit[012])$/.test(id) ? 3
        : /^pipe\.(bend|seam|bottom)$/.test(id) ? 2 : a.write === 'area' || a.key === 'unsure' && a.bits.area ? 1 : -1;
      if (rank >= 0 && rank >= best) {best = rank;art = id;}
    }
    if (t.delivery === 'rise' && t.feature_water && t.fixture) secondary = scenes[t.fixture].first;
    if (t.scope === 'different' && !secondary) secondary = scenes.scope.first;
    if (!factsList.length) factsList.push('Only the location was selected.');
    return {number:i+1,area:area(ids),facts:factsList,checks:[primary || fallback || scenes.unsure.first,secondary].filter(Boolean),art};
  }
  function history() {
    const result = [];
    function each(ids,spot) {
      const t = facts(ids);
      ids.forEach((id,n) => {
        const a = actions[id];
        if (!a.write && !id.endsWith('.spot') && id !== 'unsure.open') return;
        const key = spot + '/' + ids.slice(0,n+1).join('/');
        result.push({index:result.length,id,label:a.label,heading:scenes[a.key].heading,spot,key,n,
          text:(spot ? 'Spot ' + spot + ' · ' : 'Service details · ') +
            (describe(a,t,!spot) || a.literal),bits:a.bits});
      });
    }
    s.places.forEach((ids,i) => each(ids,i+1));
    each(s.cleaning?.guided ? s.service.concat(s.cleaning.date) : s.service,0);
    return result;
  }
  function issues() {
    const all = history(), found = [];
    const svc = all.filter(x => !x.spot);
    for (const x of all) {
      const p = x.bits;
      // d_outlet and d_rain describe one service outlet. Scope a distinction
      // to this observation only. A second spot or a timing issue is independent.
      const separate = p.connection === 'open' && svc.some(row =>
        ['buried_known','buried_unknown'].includes(row.bits.detail_outlet) &&
        s.answers[x.key + '|' + row.key] === 'conflict.different');
      for (const y of svc) {
        const d = y.bits;
        if (separate && d.detail_rain === 'backs_out') continue;
        const timing = ((p.time === 'soon' || p.house_time === 'soon') && d.detail_rain === 'never_drains') ||
          (p.settled === 'away' && (d.detail_discharge === 'pools' || d.flow_answer === 'pools_base' || d.detail_rain === 'never_drains'));
        const structural = (p.connection === 'buried' && (d.detail_outlet === 'above_ground' || d.detail_discharge === 'onto_ground')) ||
          (p.connection === 'open' && (['buried_known','buried_unknown'].includes(d.detail_outlet) || d.detail_discharge === 'into_ground' || d.flow_answer === 'buried'));
        const flow = structural || (['rise','dry'].includes(p.delivery) && d.flow_answer === 'flows_fine') ||
          (p.delivery === 'dry' && d.detail_discharge === 'onto_ground') ||
          (d.detail_rain === 'backs_out' && (p.detail_outlet === 'above_ground' || p.connection === 'open'));
        if (flow || timing) {
          const key = x.key + '|' + y.key, answer = actions[s.answers[key]];
          found.push({timing,structural,key,answer,pair:[x.text,y.text],indices:[x.index,y.index],
            unresolved: !answer || ['same','unknown'].includes(answer.bits.resolution) ||
              (structural && answer.bits.resolution === 'otherTime')});
        }
      }
    }
    return found;
  }
  function flag(list) {
    const open = list.filter(x => x.unresolved);
    if (!open.length) return '';
    const timing = open.some(x => x.timing), flow = open.some(x => !x.timing);
    return timing && flow ? 'Clarify your observations' : timing ? 'Clarify the timing' : 'Clarify the outlets';
  }
  function assemble() {
    const list = issues(), conflict = flag(list), pending = list.find(x => !x.answer);
    const spots = [], details = [], summary = [];
    const requestId = serviceId(), request = requestId ? selectedService().literal : '';
    s.places.forEach((ids,i) => {
      if (!ids.some(id => actions[id].write)) return;
      const item = report(ids,i);
      spots.push(item);
    });
    const service = facts(s.service);
    for (const id of s.service.concat(s.cleaning?.date || [])) {
      const line = describe(actions[id],service,true);
      if (line) details.push(line);
    }
    for (const x of list) {
      if (!x.answer) continue;
      const resolution = x.structural && x.answer.bits.resolution === 'otherTime'
        ? 'Different storms. Connection still unclear.' : x.timing ? x.answer.timedNote : x.answer.literal;
      details.push(x.pair.join(' / ') + ' — ' + resolution);
    }
    for (const item of spots) {
      const name = (spots.length > 1 ? 'Spot ' + item.number + ' · ' : '') + item.area;
      summary.push(name + ' — ' + item.facts.join(' · '));
    }
    summary.push(request || 'No service named');
    if (!request && spots.length) summary.push('Review observations');
    if (conflict) summary.push(conflict);
    return {spots,details,summary:summary.concat(details),request,requestId,conflict,pending};
  }
  function note(count) {
    if (stopped()) return '';
    const {spots,details,request,conflict} = assemble();
    const number = Number.isInteger(count) && count >= 0 ? count : 0;
    const places = spots.map(p => spots.length > 1 ? p.number + '. ' + p.area : p.area);
    const flags = [];
    if (conflict) flags.push(conflict);
    for (const id of s.service) {
      const a = actions[id];
      if (a.write && a.write !== 'unknown' && ['o_where','d_where'].includes(a.key))
        places.push('Service location · ' + a.literal);
      if (a.bits.exit) places.push('Vent exit · ' + a.literal);
      if (id === 'rp_reason.unsure') flags.push('Confirm whether replacement is wanted');
      if (/^(gu_condition\.(sagging|leaking)|r_condition\.(leak_seam|sagging|loose|damaged|fascia)|rp_reason\.(damaged|undersized)|rp_condition\.(leaks|overflow|sag)|c_downspout\.(pools_base|backs_up_top))$/.test(id))
        flags.push('Check reported condition · ' + a.literal);
    }
    const location = places.join(' / ') || (details.length ? 'See service details' : 'No Checkup observations');
    const intent = request === 'Yard drainage' ? 'Yard drainage request' : request || 'No service named';
    const lines = [[location,intent,number + (number === 1 ? ' photo' : ' photos'),
      flags.join(' / ') || 'No conflict flagged'].join(' | ')];
    for (const item of spots) {
      if (spots.length > 1) lines.push('Spot ' + item.number + ' · ' + item.area);
      // Keep the selected wording on screen. Use neutral descriptions in the staff note.
      for (const fact of item.facts) {
        if (fact === 'I only noticed a wet spot at the house.') lines.push('Only a wet spot was noticed at the house.');
        else if (fact === 'I saw no water at the house.') lines.push('No water was seen at the house.');
        else if (fact === 'Connection · I recognize the feature only. Connection unknown.') lines.push('Connection · Feature recognized. Connection unknown.');
        else lines.push(fact);
      }
    }
    if (details.length) lines.push('Additional details',...details);
    if (!request) lines.push(spots.length ? 'Review observations.' :
      number ? 'Estimate requested with photos and no Checkup observations.' : 'General estimate request.');
    return lines.join('\n');
  }
  function edit(index) {
    if (!onForm() && !inReview() && s.q !== 'conflict') return false;
    const e = history()[index];
    if (!e) return false;
    const a = actions[e.id];
    if (a.write === 'request') return change();
    push('edit');
    s.cancelAt = undo.length;
    s.q = a.key === 'home' ? 'areas' : a.key;
    s.selected = a.key === 'home' ? e.id.replace('home.','areas.') : e.id;
    s.edit = {spot:e.spot,n:e.n,id:s.selected};
    s.serviceExit = !e.spot && a.key === 'exit';
    if (e.spot) s.active = e.spot - 1;
    return true;
  }
  function beginReplace() {
    const e = s.edit;
    if (!e) return;
    if (e.spot) s.places[e.spot-1].length = e.n;
    else s.service.length = e.n;
    delete s.edit;
  }
  function follow(a) {
    const t = context();
    let q = a.next;
    if (q === 'by_fixture') q = t.fixture;
    if (q === 'after_fixture') q = t.origin === 'yard' ? 'cap' : t.feature_water || t.delivery ? 'settle' : 'result';
    if (q === 'yard_after_house') {
      const yard = t.feature_water || t.yard_report;
      q = t.delivery && yard ? 'scope' : t.delivery || yard ? 'timing' : 'result';
    }
    if (q === 'post_destination') q = t.yard_report ? 'timing' : t.delivery ? 'settle' : 'result';
    if (q === 'by_request') q = starts[t.request];
    if (q === 'wall_follow') q = t.delivery === 'open' ? 'wallpath' : 'base_follow';
    if (q === 'base_follow') q = t.delivery === 'puddle' ? 'timing' : 'result';
    if (q === 'overflow_top') q = 'upper_detail';
    if (q === 'service_exit') {
      q = t.exit ? 'service_end' : 'exit';
      s.serviceExit = q === 'exit';
    }
    if (q === 'after_exit') {
      q = s.serviceExit ? s.direct && !t.from_form ? 'form' : 'service_end' : 'result';
      s.serviceExit = false;
    }
    const conflicts = issues();
    Object.keys(s.answers).forEach(k => {
      if (!conflicts.some(x => x.key === k)) delete s.answers[k];
    });
    if (q === 'flow_end') q = conflicts.length || t.history ? 'service_end' : 'c_history';
    if (q === 'history_end' || q === 'service_end') q = t.from_form ? 'checkout' : 'review';
    if (q === 'shortcut') q = 'checkout';
    if (q === 'finish_details') q = s.afterConflict || (t.from_form ? 'checkout' : 'review');
    if (q === 'result' && serviceId()) q = 'review';
    if (['review','checkout','result','form'].includes(q)) {
      if (conflicts.some(x => !x.answer)) {
        s.afterConflict = q;
        q = 'conflict';
      } else {
        delete s.afterConflict;
        delete s.cancelAt;
      }
    }
    s.q = q;
  }
  function choose(id) {
    const a = actions[id];
    if (!a || a.key !== s.q || !eligible(a,context())) return false;
    if (a.write === 'safety') return urgent(a.next);
    // A saved date can outlive the navigation snapshot that first asked for it.
    const answered = s.q === 'c_downspout' && !!context().history;
    if (redo.length && redo[redo.length-1][1] === id && !(answered && redo[redo.length-1][0].q === 'c_history')) {
      undo.push([s,id]);
      s = redo.pop()[0];
      return true;
    }
    const unchanged = s.edit && id === (s.q === 'c_history' ? s.cleaning.date : s.edit.id);
    if (unchanged || (s.changing && (a.bits.request === serviceId() || (a.bits.request === 'none' && !serviceId())))) {
      s = undo.pop()[0];
      redo.length = 0;
      return true;
    }
    push(id);
    beginReplace();
    if (s.q === 'conflict') {
      const current = issues().find(x => !x.answer);
      s.answers[current.key] = id;
    } else if (a.write === 'request' || id === 'services.none') {
      s.cleaning = a.bits.request === 'clean' ? {date:''} : null;
      s.service = [id];
      s.direct = a.key !== 'intent';
      s.serviceExit = a.next === 'exit';
      s.changing = false;
    } else if (s.q === 'c_history' && a.next !== 'shortcut') {
      s.cleaning.date = a.write ? id : '';
      s.cleaning.guided = !!a.write;
      s.cleaning.skip = !a.write;
    } else if (id === 'form.extra' || (role() && a.next !== 'shortcut')) {
      s.service.push(id);
    } else if (a.write || id.endsWith('.spot') || id === 'unsure.open') {
      at().push(id);
    }
    follow(a);
    return true;
  }
  function state() {
    const q = s.q, scene = scenes[q], t = context(), stop = stopped(), mode = inDryer() ? 'dryer' : 'water';
    const {spots,details,summary,request,requestId,conflict,pending} = assemble();
    const timed = q === 'conflict' && pending && pending.timing;
    const choices = scene.rows.filter(a => eligible(a,t)).map(a => ({id:a.id,label:timed ? a.timed : a.label}));
    const list = stop ? [] : history().map(({id,label,heading,index,spot}) => ({index,id,label,heading,spot}));
    let heading = scene.heading, tip = scene.tip;
    if (timed) {
      heading = 'Is this the same spot and storm?';
      tip = 'Two spots can dry at different times, even after the same storm.';
    } else if (q === 'conflict' && pending?.structural) {
      heading = 'Did the connection change, or are these different downspouts?';
      tip = 'A different storm can change the flow. We still need to check where the downspout ends.';
    } else if (q === 'conflict' && Object.keys(s.answers).length) {
      heading = 'Do these two reports describe the same downspout and storm?';
    }
    if (q === 'timing') {
      const scope = timingPlace(t);
      if (scope === 'House') heading = 'How long did water stay by the house?';
      if (scope === 'Yard') heading = 'How long did water stay in the yard?';
      if (scope === 'House and yard') heading = 'How long did water stay in both places?';
    }
    if (q === 'settle' && t.fixture) heading = t.delivery ? 'Where did the water at the house settle?' : 'Where did water by that feature settle?';
    if (inReview() && conflict) {heading = conflict;tip = scenes.conflict.first;}
    return {screen:q,mode,stage:scene.stage,section:scene.section,heading,tip,first:scene.first,
      selected:s.selected,choices,history:list,optional:scene.stage === 'optional' || (s.serviceExit && !s.direct),
      safety:safety(),step:at().length+1,spot:s.active+1,canBack:!safety() && undo.length > 0,
      canEdit:(onForm() || inReview() || q === 'conflict') && !!list.length,
      canChange:onForm() || q === 'review',canAdd:onForm() || inReview(),
      canHouse:['services','ventless','form','checkout'].includes(q),cancelSpot:!!s.cancelAt,canReset:!safety() && q !== 'home',
      spots:stop ? [] : spots,details:stop ? [] : details,summary:stop ? [] : summary,
      conflict:stop ? '' : conflict, pair:pending && !stop ? pending.pair : [],pairIndices:pending && !stop ? pending.indices : [],
      request:stop ? '' : request,requestId:stop ? '' : requestId,
      quoteId:stop || conflict || requestId === 'drainage' || s.service.includes('rp_reason.unsure') ? '' : requestId,
      dates:onForm() && s.cleaning && !s.cleaning.guided && !s.cleaning.skip ? dateChoices() : [],
      date:stop ? '' : s.cleaning?.date || ''};
  }
  return {state,choose,back,add,edit,change,house,reset,urgent,correct,note,historyDate};
}

function plain(root) {
  const initial=root.cloneNode(true);
  for (const b of initial.querySelectorAll("[data-pending]")) {
    b.removeAttribute("data-pending");
    b.removeAttribute("aria-pressed");
  }
  function controls(v) {
    const box=document.createElement("div");
    const button=(id,label,host=box)=>{
      const b=document.createElement("button");
      b.type="button"; b.dataset.go=id; b.className="c77-btn"; b.textContent=label;
      host.appendChild(b);
    };
    if(v.canBack) button("back","Back");
    if(v.mode==="dryer" && !v.safety && v.screen!=="dryer") {
      button("urgent:hot","Unusual heat or a burning smell");
      button("urgent:fire","I suspect a fire");
    }
    if(v.canEdit) {
      const d=document.createElement("details");
      d.innerHTML="<summary>Edit answers</summary>";
      v.history.forEach(h=>button("edit:"+h.index,h.heading+" · "+h.label,d));
      box.appendChild(d);
    }
    if(v.canAdd) button("add","Add another spot");
    if(v.canChange) button("change","Change requested service");
    if(v.canHouse) button("house","Return to the house");
    if(v.canReset) button("reset","Start over");
    return box.innerHTML;
  }
  function show(v) {
    root.classList.add("gc77-text");
    if (v.screen==="home") {
      root.removeAttribute("role");
      if (!root.querySelector(".c77-home")) root.innerHTML=initial.innerHTML;
      return null;
    }
    root.textContent="";
    const line=(tag,text)=>{
      const node=document.createElement(tag);node.textContent=text;
      root.appendChild(node);return node;
    };
    if(v.optional)line("strong","Optional service details");
    const h=line("h3",v.heading);
    if(h){h.className="c77-heading";h.tabIndex=-1;}
    if(v.safety)root.setAttribute("role","alert");else root.removeAttribute("role");
    if(h && v.tip)line("p",v.tip);
    if(["result","review"].includes(v.screen)) {
      v.spots.forEach(s=>{
        line("h4","You noticed · "+s.area);
        s.facts.forEach(x=>line("p",x));
        line("strong","What we’d check first");
        s.checks.forEach(x=>line("p",x));
      });
      if(v.request)line("h4","You requested · "+v.request);
      v.details.forEach(x=>line("p",x));
    }
    function add(id,label){
      const b=line("button",label); b.type="button"; b.className="c77-btn"; b.dataset.go=id;
      if(id===v.selected)b.setAttribute("aria-current","true");
    }
    v.pair.forEach(x=>line("p",x)); // Deliberate edits stay in Edit answers.
    const nav=controls(v);
    if(v.mode==="dryer" && !v.safety && h)h.insertAdjacentHTML("afterend",nav);
    v.choices.forEach(a=>add(a.id,a.label));
    if(v.safety==="hot")add("correct","I chose this by mistake");
    if(v.mode!=="dryer" && !v.safety)root.insertAdjacentHTML("beforeend",nav);
    return h;
  }
  return {show,controls,close(){},silent(){}};
}

function initCleanFlowCheckup() {
  const by = id => document.getElementById(id);
  const scope = by("gutter-checkup"), root = by("cf77"), invite = by("gcInvite");
  if (!root || !scope || root.dataset.screen) return;
  const checkup = by("cleanFlowCheckup"), checkupForm = by("checkupForm"), resultPanel = by("gcResult");
  const hiddenMessage = by("gcHiddenMessage"), submitStatus = by("gcSubmitStatus");
  const checkupName = by("checkupName"), checkupPhone = by("checkupPhone"),
    checkupAddress = by("checkupAddress"), checkupNotes = by("checkupNotes"), checkupPhotos = by("checkupPhotos");
  const date = by("gcHistoryDate"), edit = by("gcEditAnswers");
  const h2 = invite.querySelector("h2"), dock = by("gcDock");
  // Narrow containers switch to numbered rows before text overlaps the house.
  function sizeHome() {
    const width=dock.clientWidth;
    if(width) dock.classList.toggle("gc78-list",width<parseFloat(getComputedStyle(document.documentElement).fontSize)*18);
  }
  sizeHome();
  if(window.ResizeObserver) {
    const resize=new ResizeObserver(sizeHome);
    resize.observe(dock);
    resize.observe(document.documentElement);
  }
  window.addEventListener("resize",sizeHome);
  const model = makeModel();
  let view = model.state(), version = 0, last = null, origin = null, busy = false;
      function warnAboutDraft(event) {
      event.preventDefault();
      event.returnValue = true;
    }

    function clearDraftWarning() {
      window.removeEventListener("beforeunload", warnAboutDraft);
    }

    document.addEventListener("cleanflow:accepted", clearDraftWarning);

    const CHECKUP_MAX_PHOTOS = 8;
    const CHECKUP_MAX_FILE_BYTES = 8 * 1024 * 1024;
    const CHECKUP_MAX_TOTAL_BYTES = 25 * 1024 * 1024;

    const CHECKUP_ALLOWED_IMAGE_TYPES = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/heic",
      "image/heic-sequence",
      "image/heif",
      "image/heif-sequence"
    ];

    const CHECKUP_ALLOWED_EXTENSIONS = [
      ".jpg",
      ".jpeg",
      ".png",
      ".webp",
      ".gif",
      ".heic",
      ".heif"
    ];

    const uploadError =
      document.getElementById("gcUploadError");
    const photoList = document.getElementById("gcPhotoList");
    const photoTotal = document.getElementById("gcPhotoTotal");

    const quote = document.getElementById("quoteForm");
    const useQuote = document.getElementById("gcUseQuote");
    const copyStatus = document.getElementById("gcCopyStatus");
    const quoteFields = [
      ["name", checkupName], ["phone", checkupPhone],
      ["address", checkupAddress], ["notes", checkupNotes]
    ];
    function canCopy([name, target]) {
      return !target.value.trim() && quote?.elements.namedItem(name)?.value.trim();
    }
    document.querySelector('#quotePhotoHelp a[href="#gutter-checkup"]')?.addEventListener("click", () => {
      useQuote.hidden = !quoteFields.some(canCopy);
      copyStatus.textContent = "";
    });
    useQuote.addEventListener("click", () => {
      const blanks = quoteFields.filter(canCopy);
      for (const [name, target] of blanks) {
        target.value = quote.elements.namedItem(name).value;
        target.dispatchEvent(new Event("input", { bubbles: true }));
      }
      useQuote.hidden = true;
      copyStatus.textContent = blanks.length
        ? "We filled in your blank fields. Please review your details below."
        : "Your existing details are unchanged.";
      copyStatus.focus({ preventScroll: true });
    });

    function escapeAttribute(value) {
      return String(value).replace(
        /"/g,
        "&quot;"
      );
    }

    function formatMegabytes(bytes) {
      const mb = bytes / (1024 * 1024);
      if (mb > 0 && mb < 0.1) return "<0.1 MB";
      return Math.ceil(mb * 10) / 10 + " MB";
    }

    function hasAllowedType(type) {
      if (!type) {
        return false;
      }

      return (
        CHECKUP_ALLOWED_IMAGE_TYPES.indexOf(
          type.toLowerCase()
        ) !== -1
      );
    }

    function hasAllowedExtension(name) {
      const lower = String(name).toLowerCase();

      return CHECKUP_ALLOWED_EXTENSIONS.some(
        function (extension) {
          return lower.endsWith(extension);
        }
      );
    }

    /**
     * Client-side photo checks. These catch the common failures before
     * the browser starts a multipart POST; they do not and cannot
     * guarantee that the form provider accepts the attachments.
     */
    function validateCheckupPhotos() {
      if (!checkupPhotos || !checkupPhotos.files) {
        return null;
      }

      const files = Array.prototype.slice.call(
        checkupPhotos.files
      );

      if (!files.length) {
        return null;
      }

      if (files.length > CHECKUP_MAX_PHOTOS) {
        return (
          "Please attach no more than " +
          CHECKUP_MAX_PHOTOS +
          " photos. You selected " +
          files.length +
          "."
        );
      }

      let totalBytes = 0;

      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];

        const typeAllowed =
          hasAllowedType(file.type) ||
          hasAllowedExtension(file.name);

        if (!typeAllowed) {
          return (
            '"' +
            file.name +
            '" is not a supported image. Please use JPG, PNG, WEBP, GIF, or HEIC.'
          );
        }

        if (file.size > CHECKUP_MAX_FILE_BYTES) {
          return (
            '"' +
            file.name +
            '" is ' +
            formatMegabytes(file.size) +
            ". Each photo must be at most " +
            formatMegabytes(CHECKUP_MAX_FILE_BYTES) +
            "."
          );
        }

        totalBytes += file.size;
      }

      if (totalBytes > CHECKUP_MAX_TOTAL_BYTES) {
        return (
          "Your photos total " +
          formatMegabytes(totalBytes) +
          ". The combined limit is " +
          formatMegabytes(CHECKUP_MAX_TOTAL_BYTES) +
          "."
        );
      }

      return null;
    }

    function showUploadError(message) {
      if (!uploadError) {
        return;
      }

      uploadError.textContent = message;
      uploadError.classList.add("active");
    }

    function clearUploadError() {
      if (!uploadError) {
        return;
      }

      uploadError.textContent = "";
      uploadError.classList.remove("active");
    }

    function updatePhotos() {
      const files = Array.from(checkupPhotos.files);
      const total = files.reduce((sum, file) => sum + file.size, 0);
      photoTotal.textContent = files.length
        ? files.length + " of " + CHECKUP_MAX_PHOTOS + " photos · " +
          formatMegabytes(total) + " of " + formatMegabytes(CHECKUP_MAX_TOTAL_BYTES)
        : "";
      photoList.textContent = "";
      files.forEach((file, index) => {
        const row = document.createElement("div");
        const label = document.createElement("span");
        const remove = document.createElement("button");
        label.textContent = file.name + " · " + formatMegabytes(file.size);
        remove.type = "button";
        remove.className = "gc-secondary-btn";
        remove.textContent = "Remove";
        remove.setAttribute("aria-label", "Remove " + file.name);
        remove.addEventListener("click", () => {
          if (files.length === 1) {
            checkupPhotos.value = "";
          } else {
            try {
              const remaining = new DataTransfer();
              files.forEach((entry, i) => {
                if (i !== index) remaining.items.add(entry);
              });
              checkupPhotos.files = remaining.files;
            } catch {
              showUploadError("Please select the photos you want to keep again on this device.");
              checkupPhotos.focus();
              return;
            }
          }
          updatePhotos();
          const buttons = photoList.querySelectorAll("button");
          (buttons[index] || buttons[index - 1] || checkupPhotos).focus();
        });
        row.append(label, remove);
        photoList.append(row);
      });
      const problem = validateCheckupPhotos();
      if (problem) showUploadError(problem);
      else clearUploadError();
      checkupPhotos.setAttribute("aria-invalid", String(!!problem));
      refreshMessage();
    }


  function onForm() { return view.screen === "form" || view.screen === "checkout"; }
  function refreshMessage() {
    if (onForm() && !view.safety && window.cleanflowSupportsAcceptanceEvent &&
      (checkupPhotos.files.length || quoteFields.some(([,el])=>el.value.trim()))) window.addEventListener("beforeunload",warnAboutDraft);
    hiddenMessage.value = onForm() && !view.safety ? [
      model.note(validateCheckupPhotos() ? 0 : checkupPhotos.files.length),
      ...(chosenQuote && service.value === chosenQuote
        ? ["Separate Quote selection · " + service.selectedOptions[0].textContent.trim()] : []),
      "", "Customer", "Name: "+checkupName.value.trim(), "Phone: "+checkupPhone.value.trim(),
      "Address or Area: "+(checkupAddress.value.trim() || "Not provided"), "",
      "Notes", checkupNotes.value.trim() || "None provided"
    ].join("\n") : "";
  }
  const params = new URLSearchParams(location.search);
  if (params.get("checkup")==="submitted") {
    if (window.cleanflowHasReceipt?.("checkupForm")) {
      invite.classList.add("is-hidden");

      checkup.hidden = false;

      checkup.classList.remove(
        "gc-tool--questions"
      );

      checkup.classList.add(
        "gc-tool--report"
      );

      checkup.classList.add("cf77-contact");
      resultPanel.hidden = false;

      

      resultPanel.innerHTML = `
        <div class="gc-result-ready">
          <div class="gc-result-icon">
            <i class="fas fa-check-circle"></i>
          </div>

          <span class="gc-result-label">
            <i class="fas fa-paper-plane"></i>
            Checkup Sent
          </span>

          <h3>
            Thank you. Your CleanFlow Checkup was sent successfully.
          </h3>

          <p>
            We’ll review your answers and any uploaded photos before following up.
            In most cases, we’ll follow up within a few hours. If we’re tied up on
            a job, we’ll do our best to get back with you by the end of the day.
          </p>

          <div class="gc-result-actions"></div>
        </div>
      `;
      resultPanel.querySelector(".gc-result-actions").append(
        checkupForm.querySelector(".gc-contact-links")
      );
      return;
    }
    const prompt = document.createElement("p");
    prompt.textContent = "You can start a new Checkup here or call us about an earlier request.";
    invite.querySelector(".gc77-intro").before(prompt);
  }
  let ui=plain(root), factory, styleReady=false, enhanced=false;
  function upgrade() {
    if(!factory || !styleReady || enhanced || view.safety) return;

    root.classList.remove("gc77-text");
    root.removeAttribute("role");
    ui=factory(root);
    enhanced=true;
  }
  function arrived() {
    if(view.screen==="home" && (!invite.contains(document.activeElement) || document.activeElement===h2) && !origin && !busy && !enhanced && factory && styleReady) {
      upgrade();
      ui.show(view);
    }
  }
  function prepare() {
    if(started) return;
    started=true;
    if(watcher)watcher.disconnect();
    const css=document.createElement("link"), code=document.createElement("script");
    css.rel="stylesheet";
    css.href="assets/checkup77/visuals.css?v=79";
    css.onload=()=>{styleReady=true;arrived();};
    root.addEventListener("cf77:art",e=>{factory=e.detail;arrived();},{once:true});
    code.src="assets/checkup77/visuals.js?v=79";
    document.head.append(css,code);
  }
  let started=false, watcher;
  if(window.IntersectionObserver) {
    watcher=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))prepare();},{rootMargin:"760px 0px"});
    watcher.observe(scope);
  } else prepare();
  scope.addEventListener("focusin",prepare,{once:true});

  const service = by("service");
  const quoteValues = {clean:"Gutter Cleaning", repair:"Gutter Repairs", guards:"Gutter Guards",
    replace:"Gutter Installation", dryer:"Dryer Vent Cleaning", drainage:"Underground Drainage / Downspout Extensions"};
  let owned = "", syncing = false, touched = !!service?.value || !!service?.dataset.cfTouched;
  let chosenQuote = service?.dataset.cfChosen || "";
  function manual(event) {
    if (syncing) return;
    touched = true;
    owned = "";
    // A pointerdown, focus or arrow key alone never records a separate request.
    if (event && (event.type === "change" || event.type === "input")) {
      chosenQuote = service.value;
      refreshMessage();
    }
  }
  function syncService() {
    if (!service || touched || service.disabled) return;
    if (service.value !== owned) return manual();
    const wanted = view.conflict || view.safety ? "" : (quoteValues[view.quoteId] || "");
    if (wanted===owned || !Array.from(service.options).some(o=>o.value===wanted)) return;
    syncing=true;
    try {
      service.value = owned = wanted;
      service.dispatchEvent(new Event("change"));
    } finally { syncing=false; }
  }
  if (service) {
    ["change","input","pointerdown"].forEach(type=>service.addEventListener(type,manual));
    service.addEventListener("keydown",e=>{ if (!/^(Tab|Shift|Escape|Control|Alt|Meta)$/.test(e.key)) manual(); });
    if (window.MutationObserver) new MutationObserver(syncService).observe(service,{attributes:true,attributeFilter:["disabled"]});
  }
  checkupPhotos.addEventListener("change",updatePhotos);
  checkupForm.addEventListener("input", refreshMessage);
  checkupForm.addEventListener("submit", event=>{
    if (!onForm() || view.safety || checkupForm.hidden || !window.cleanflowSupportsAcceptanceEvent) {
      event.preventDefault();
      if (onForm() && !window.cleanflowSupportsAcceptanceEvent) {
        submitStatus.textContent="Sending is unavailable. Please call or text us at 937-478-0689.";
        submitStatus.style.display="block";
        submitStatus.tabIndex=-1;
        submitStatus.focus();
      }
      return;
    }
    const problem=validateCheckupPhotos();
    if (problem) { event.preventDefault(); showUploadError(problem); checkupPhotos.focus(); return; }
    clearUploadError();
    refreshMessage();
  });
  function recap() {
    const lines = view.summary.filter(s=>s!==view.request && s!=="No service named" && s!=="Review observations");
    const list = by("gcReviewList");
    list.textContent="";
    for(const text of lines) {
      const li=document.createElement("li");
      li.textContent=text;
      list.appendChild(li);
    }
    list.hidden = !lines.length;
    by("gcResultService").textContent = view.request || (view.spots.length?"Please review what I noticed":"Help me decide what to check");
    refreshMessage();
  }
  function formView() {
    root.removeAttribute("role");
    ui.close();
    root.innerHTML = ui.controls({...view,canEdit:false});
    const edits=by("gcEdits");
    edits.hidden=true;
    edits.textContent="";
    edit.hidden=!view.canEdit;
    edit.setAttribute("aria-expanded","false");
    for (const h of view.history) {
      const b=document.createElement("button");
      b.type="button";
      b.dataset.go="edit:"+h.index;
      b.textContent=(h.spot>1?"Spot "+h.spot+" · ":"")+h.label;
      b.setAttribute("aria-label","Edit "+h.heading+" "+b.textContent);
      edits.appendChild(b);
    }
    date.parentElement.hidden=!view.dates.length;
    date.options.length=1;
    for(const item of view.dates) date.add(new Option(item.label,item.id));
    date.value=view.date;
    const extra=by("gcMoreDetails");
    extra.hidden=!view.choices.some(c=>c.id==="form.extra");
    by("gcResultTitle").textContent=view.heading;
    recap();
    return by("gcResultTitle");
  }
  date.addEventListener("change",()=>{
    if (model.historyDate(date.value)) {view=model.state();recap();}
  });
  function position(el,anchor) {
    if(!el) return;
    el.tabIndex=-1;
    el.focus({preventScroll:true});
    const offset=Math.max(0,by("header")?.getBoundingClientRect().bottom || 0)+10;
    const top=Math.max(anchor.getBoundingClientRect().top, el.getBoundingClientRect().bottom-innerHeight+offset+18);
    window.scrollTo({top:Math.max(0,scrollY+top-offset),behavior:"instant"});
  }
  function render(move) {
    version++;
    view=model.state();
    const home=view.screen==="home", form=onForm();
    invite.classList.toggle("is-hidden",!home);
    if(home) sizeHome();
    checkup.hidden=home;
    resultPanel.hidden=checkupForm.hidden=!form;
    checkup.classList.toggle("cf77-contact",form);
    if (home) dock.appendChild(root); else checkup.insertBefore(root,resultPanel);
    root.dataset.screen=view.screen;
    by("gcPhone77").hidden=!!view.safety;
    by("gcNotice").hidden=home || !!view.safety;
    syncService();
    if(!form) {
      hiddenMessage.value="";
      by("gcReviewList").textContent="";
      by("gcResultService").textContent="";
      by("gcEdits").textContent="";
    }
    upgrade();
    const heading = form?formView():ui.show(view);
    if (move && !view.safety && !form) prepare();
    if (move) position(home?h2:heading, scope.querySelector(".gc77-top"));
  }
  function resetAll() {
    if(!window.confirm("Start over? This clears your Checkup answers, contact details, notes and selected photos.")) return false;
    if(!model.reset()) return false;
    clearDraftWarning();
    view=model.state();
    checkupForm.reset();
    checkupName.setCustomValidity("");
    checkupPhone.setCustomValidity("");
    updatePhotos();
    useQuote.hidden=true;
    copyStatus.textContent="";
    submitStatus.textContent="";
    submitStatus.style.removeProperty("display");
    submitStatus.removeAttribute("tabindex");
    submitStatus.className="gc-submit-status";
    ui.silent();
    return true;
  }
  function apply(id) {
    if (id==="reset") return resetAll();
    if (id==="house" && onForm() && view.history.length && !window.confirm("Return to the house and clear your answers? Your contact details, notes and photos will stay here.")) return false;
    if (["back","add","change","house","correct"].includes(id)) return model[id]();
    if (/^edit:\d+$/.test(id)) return model.edit(Number(id.slice(5)));
    if (/^urgent:(hot|fire)$/.test(id)) return model.urgent(id.slice(7));
    return model.choose(id);
  }
  // Summary is a native disclosure. Its first click must be guarded too.
  function nearby(e) {
    return e.detail>0 && last && e.timeStamp-last.t>=0 && e.timeStamp-last.t<last.limit &&
      Math.hypot(e.clientX-last.x,e.clientY-last.y)<=22;
  }
  function remember(e,limit=320) {
    last=e.detail>0?{x:e.clientX,y:e.clientY,t:e.timeStamp,limit}:null;
  }
  const target = e=>e.target.closest("button,summary");
  scope.addEventListener("pointerdown",e=>{origin={v:version,b:target(e)};},true);
  scope.addEventListener("pointercancel",()=>{origin=null;},true);
  scope.addEventListener("keydown",e=>{
    if(e.repeat && (e.key==="Enter" || e.key===" ") && target(e)) e.preventDefault();
  },true);
  scope.addEventListener("click",e=>{
    const b=target(e), start=origin;
    origin=null;
    if (!b) return;
    const summary=b.tagName==="SUMMARY" && root.contains(b);
    if (!summary && !b.dataset.go && b!==edit && b.type!=="submit") return;
    if(busy || b.disabled || !b.isConnected || !b.getClientRects().length || b.closest("[hidden],.is-hidden") ||
       (e.detail>0 && start && (start.v!==version || start.b!==b)) || nearby(e)) {
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(summary) {
      remember(e,400);
      return; // Preserve keyboard and browser-native details behavior.
    }
    if(b.type==="submit") return;
    e.preventDefault();
    if(b===edit) {
      const panel=by("gcEdits");
      panel.hidden=!panel.hidden;
      edit.setAttribute("aria-expanded",String(!panel.hidden));
      remember(e,400);
      if(!panel.hidden && !e.detail) panel.querySelector("button")?.focus();
      return;
    }
    busy=true;
    try {
      if (!apply(b.dataset.go)) return;
      const next = model.state();
      // Consecutive clarifications can put a different answer in the
      // same place. Also protect the review reached by skipping a repeat.
      remember(e,view.screen==="conflict" || next.screen==="conflict" ? 800 : 320);
      if (next.safety || (!next.history.length && !checkupPhotos.files.length && !quoteFields.some(([,el])=>el.value.trim()))) clearDraftWarning();
      else if (window.cleanflowSupportsAcceptanceEvent) {
        window.addEventListener("beforeunload",warnAboutDraft);
      }
      render(true);
    } finally { busy=false; }
  },true);
  if(by("quotePhotoHelp")?.dataset.early)useQuote.hidden=!quoteFields.some(canCopy);
  render(false);
  scope.classList.add("cf77-ready");
  window.dispatchEvent(new Event("cf77:ready"));
}

  function initNavigation() {
    ensureSitewideServiceWheel();
    initMobileMenu();
    initRadialMenu();
    initShortcutClearance();
    initServicesIntro();
  }
  document.addEventListener(
    "DOMContentLoaded",
    function () {
      initSectionReveals();
      initSeasonTabs();
      initSmoothScrolling();
      initScrollEffects();
      initDryerRequest();
      initQuoteFormStatus();
      initActiveNavLinks();

    }
  );
  document.addEventListener("DOMContentLoaded", initCleanFlowCheckup);
  document.addEventListener("DOMContentLoaded", initReviewCarousel);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initNavigation);
  else initNavigation();
})();
