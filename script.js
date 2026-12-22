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
        // Guard against duplicate triggers stacking up.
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

  // Supporting sections can fade once. The base HTML is always visible, even
  // before this script loads or when an observer cannot run.
  function initSectionReveals() {
    // The homepage coordinates its own entrances with shortcut navigation.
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

  // Keep clicks and assistive technology out of the page behind an open menu.
  // Leave elements that were already inert alone.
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
      // Both Fold widths can use the drawer. A width change dismisses it;
      // a height change from browser chrome or the keyboard leaves it open.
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

      // Clone 71: count a visitor opening the wheel from the floating button.
      // The running total lives here, so a tap that lands before analytics.js
      // has loaded is still reported once it does. Only a real tap or key
      // press counts: a script's click() is untrusted and is ignored.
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
        // Rotation or unfolding can replace the shortcut with header navigation.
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
      // Focus the destination, never the first input. This puts Tab in the
      // right section without summoning a phone keyboard before a tap.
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

    // Delegate so links inserted by the installation planner work too.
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
      // Let the browser place its fragment first and settle web fonts. Never
      // pull focus back if a visitor has already started filling in the form.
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
      // Updating the page offsets inside layout can trigger another resize.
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

  // A fixed shortcut must never take a tap intended for a form, review or CTA.
  // Visibility keeps its footprint measurable without leaving a tab or touch target.
  function initShortcutClearance() {
    const trigger = document.querySelector(".floating-service-trigger");
    const controlSelector = ".floating-service-trigger, .back-to-top, .gi-mobile-dock";
    let controls = document.querySelectorAll(controlSelector);
    if (!controls.length) return;
    const zones = document.querySelectorAll("#quoteForm, #gutter-quote, #calculator, #gutter-checkup, #gutter-planner, [data-review-area], .gi-reviews-section");
    const actionSelector = [
      "main a", "main button", "main summary", "footer a", ".gi-inline-cta",
      ".trust-bar", ".hero-content", ".services-hero-content", "#dryer-hero",
      "#service-selector .section-header", ".resource-hub-intro", ".resource-hero-grid > div:first-child",
      ".about-story-copy > h2", ".about-story-copy > p",
      ".services-hero-wow + .alt-bg .section-header", ".resource-photo-label",
      "#dryer-hero + section .warning-content", ".gi-local-proof"
    ].join(", ");
    const nearby = new Set();
    let frame;

    // On the homepage, the Services shortcut should not blink at every
    // accordion, link or passing edge of a form. Keep the other controls'
    // collision checks independent.
    const home = trigger && document.querySelector("main[data-home-motion]");
    const cards = home && home.querySelectorAll("#quoteForm, #gutter-checkup .gc-shell, #calculator, .special-offer, #contact");
    const priorityActions = home && home.querySelectorAll(".hero-btns a, .cta-buttons, #calendar a[href^='tel:'], .rc-controls");
    const header = document.getElementById("header");
    let settling;

    // A touch can straddle the scroll-settle timer. Keep the same hit target
    // through the browser's click, which can arrive after pointerup.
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
        // A drag off the control may end without a click.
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
      // Do not hide during a swipe. If we were already stopped at a form,
      // keep it clear until we leave it, even on a tiny scroll adjustment.
      if (settling && !trigger.classList.contains("shortcut-obstructed")) return false;
      if (!trigger.offsetWidth) return false;
      const middle = (innerHeight + (header?.getBoundingClientRect().bottom || 0)) / 2;
      // Offsets exclude the scale and lift of the introductory pulse.
      const top = trigger.offsetTop;
      const bottom = top + trigger.offsetHeight;
      const left = trigger.offsetLeft;
      const right = left + trigger.offsetWidth;
      const underButton = r => r.height && r.width && r.left < right + 6 &&
        r.right > left - 6 && r.bottom > top - 6 && r.top < bottom + 6;
      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        // A sliver of the quote card can peek into a tall phone's first screen.
        if ((scrollY > 0 && rect.top <= middle && rect.bottom > middle) ||
            (rect.top <= (top + bottom) / 2 && underButton(rect))) return true;
      }
      // Leave the actual call, estimate and review controls reachable.
      for (const group of priorityActions) {
        if (underButton(group.getBoundingClientRect())) return true;
      }
      // Keep a tap target on narrow controls like the season tabs. Wide
      // accordion rows still have plenty of room alongside the shortcut.
      for (const action of nearby) {
        const rect = action.getBoundingClientRect();
        if (rect.right < right + 44 && underButton(rect)) return true;
      }
      return false;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    // Only read the geometry of nearby links as the page scrolls.
    let observer;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) nearby.add(entry.target);
          else nearby.delete(entry.target);
        }
        schedule();
      }, { rootMargin: "150px 0px" });
    }

    function watchActions() {
      document.querySelectorAll(actionSelector).forEach(action => {
        if (observer) observer.observe(action);
        else nearby.add(action);
      });
    }
    watchActions();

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
    // A later deferred script adds both the dock and the inline contact links.
    // Reusing the observer keeps previously registered targets intact.
    if (document.body.classList.contains("gutter-install-page") && document.readyState !== "complete") {
      document.addEventListener("DOMContentLoaded", () => {
        controls = document.querySelectorAll(controlSelector);
        watchActions();
        schedule();
      }, { once: true });
    }
  }

  function initServicesIntro() {
    const trigger = document.querySelector(".floating-service-trigger");
    if (!trigger || !("IntersectionObserver" in window)) return;

    const visitKey = "cleanflow.servicesPulseSeen.v2";
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Clone 70: the homepage runs a continuous heartbeat in CSS
    // (assets/home-motion.css). It counts as this tab's cue, so other pages
    // stay calm afterward. Other pages keep the once-per-tab two rings below.
    if (document.querySelector("main[data-home-motion]")) {
      if (!motion.matches) {
        try {
          window.sessionStorage.setItem(visitKey, "seen");
        } catch {
          // Storage is optional; the heartbeat does not depend on it.
        }
      }
      return;
    }

    const navigation = performance.getEntriesByType("navigation")[0];
    let storage;
    try {
      storage = window.sessionStorage;
      if (storage.getItem(visitKey) === "seen") return;
      storage.setItem(visitKey, "pending");
    } catch {
      // With storage blocked, offer the cue on an entry page, and skip return navigation.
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
        // Give the headline and primary actions the first moment of attention.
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

    // Mark the visit only after both rings finish.
    trigger.addEventListener("animationend", event => {
      if (event.target !== trigger || event.animationName !== "services-intro-pulse") return;
      trigger.classList.remove("services-intro");
      try {
        storage?.setItem(visitKey, "seen");
      } catch {
        // This page still plays it once if storage becomes unavailable mid-visit.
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

  function initQuoteFormStatus() {
    if (location.hostname.endsWith(".vercel.app") ||
        new URLSearchParams(location.search).get("submitted") !== "true") return;

    // Cleaning requests return to the home quote form. Installation has its own return page.
    const status = document.querySelector("#quote #formMessage, #giFormMessage");
    if (!status) return;

    const received = status.id === "giFormMessage"
      ? window.cleanflowHasReceipt?.("giQuoteForm")
      : window.cleanflowHasReceipt?.("quoteForm") || window.cleanflowHasReceipt?.("cleaningQuoteForm");

    // A bookmark, copied URL or return without a receipt is not proof of a new lead.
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
        <span><strong>Thank you for reaching out to CleanFlow of Ohio.</strong> Someone from our team will call or text you to go over the details.</span>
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

        // The home link matches only the home page. Every other nav
        // link also matches its descendants, so a dedicated service
        // page keeps "Services" highlighted.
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
    // A mismatched script or stylesheet should leave the static reviews readable.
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

    // The orbit starts at origin. Everything interactive belongs to the face
    // nearest the center, even while a finger holds the orbit between cards.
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

    // Only the center and its immediate neighbors need faces. Keep the same
    // viewing angle as reviews are added, including across the last/first seam.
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
        // The edge catches the light as the face turns. Leave the text clear at rest.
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

    // One clock governs browsing, reading and the grace period at the top.
    // Own scroll events must not restart the six-second reading clock.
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

    // Settle immediately if a reader grabs a card in mid-turn.
    function settleTurn(index = current) {
      if (!turnFrame) return;
      cancelAnimationFrame(turnFrame);
      turnFrame = 0;
      display(index);
    }

    // A keyboard activation can arrive before the finger holding a drag lifts.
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

      // On rotation, the header and content above the reviews can reflow in
      // separate frames. Keep an existing reader in view until those settle.
      const now = performance.now();
      const documentTop = rect.top + window.scrollY;
      // A normal scroll or anchor jump moves the viewport but leaves the
      // card in the same document position. Never pull that visitor back.
      const scrollDelta = Math.abs(window.scrollY - lastScrollY);
      const layoutDelta = Math.abs(documentTop - lastDocumentTop);
      if (innerWidth === lastWidth && scrollDelta > 2 && layoutDelta < Math.max(1, scrollDelta * .05)) {
        reflowUntil = 0;
      }
      if (lastWidth !== innerWidth) {
        lastWidth = innerWidth;
        reflowUntil = readingOffset !== null && !dialog.open ? now + 820 : 0;
        if (reflowUntil) {
          // Browser scroll anchoring and fonts may settle after the resize event.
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
      // A large-text card can be taller than the whole usable landscape viewport.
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

    // Native vertical scrolling (including inertia) belongs to the quote. Only
    // capture a drag after its direction is clear, leaving links and zoom intact.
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
      // A press freezes the clock immediately. Wait for a tap, a horizontal
      // selection or a real scroll inside the quote to start the reading delay.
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
      // A touch transfers capture from the text to the stage during a swipe.
      if (event.target === stage) endGesture(event);
    });
    // Touch remains down even after pointercancel hands a pan to the browser.
    stage.addEventListener("touchstart", () => {
      touching = true;
      stopClock();
    }, { passive: true });
    function release(event) {
      if (!touching) return;
      touching = event.touches.length > 0;
      schedule();
    }
    // A second finger can lift last outside the stage after a pinch.
    window.addEventListener("touchend", release, { passive: true, capture: true });
    window.addEventListener("touchcancel", release, { passive: true, capture: true });
    window.addEventListener("blur", event => {
      touching = false;
      servicePointer = null;
      endGesture(event);
      schedule();
    });
    // Wheel events can simply move the page past the carousel. The quote's
    // scroll listener above handles reading, including trackpad momentum.
    // Keep the wide gutters around the track clear of invisible pause targets.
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

    // Lock a chosen destination on press. Crossing the link with the pointer
    // pauses the clock but must never undo a deliberate Next or Previous.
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

    // Back can rebuild the page instead of keeping the carousel in memory.
    // Wait until navigation actually happens, in case a draft warning cancels it.
    window.addEventListener("pagehide", () => {
      if (!current && !quotes[0].scrollTop && !history.state?.cleanflowReview) return;
      const cleanflowReview = { index: current, top: quotes[current].scrollTop };
      try {
        history.replaceState({ ...history.state, cleanflowReview }, "");
      } catch {
        // A restricted history API must not block the link.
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

    // A separate, untimed reader gives long reviews the whole screen.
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
      // The underlying page can reflow by several screens while the reader
      // is open on a rotating phone. Bring back the trigger only if obscured.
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

    // Optional, local chime. No audio context or playback before a user opts in.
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
      // Font readiness can precede the paint that changes the line breaks.
      // Restoring too early clamps the offset to the shorter fallback text.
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

  function initCleanFlowCheckup() {
    const checkup =
      document.querySelector(
        "[data-cleanflow-checkup]"
      );

    const invite =
      document.getElementById("gcInvite");

    const startBtn =
      document.getElementById("gcStartBtn");

    if (!checkup || !invite || !startBtn) {
      return;
    }

    const questionPanel =
      document.getElementById(
        "gcQuestionPanel"
      );

    const stepLabel =
      document.getElementById(
        "gcStepLabel"
      );

    const questionTitle =
      document.getElementById(
        "gcQuestion"
      );

    const questionHint =
      document.getElementById(
        "gcHint"
      );

    const optionsWrap =
      document.getElementById(
        "gcOptions"
      );

    const progressFill =
      document.getElementById(
        "gcProgressFill"
      );

    const progressBar =
      document.getElementById(
        "gcProgressBar"
      );

    const backBtn =
      document.getElementById(
        "gcBack"
      );

    const resetBtn =
      document.getElementById(
        "gcReset"
      );

    const resultPanel =
      document.getElementById(
        "gcResult"
      );

    const checkupForm =
      document.getElementById(
        "checkupForm"
      );

    const resultIcon =
      document.getElementById(
        "gcResultIcon"
      );

    const resultService =
      document.getElementById(
        "gcResultService"
      );

    const resultSummary =
      document.getElementById(
        "gcResultSummary"
      );

    const reviewList =
      document.getElementById(
        "gcReviewList"
      );

    const submitStatus =
      document.getElementById(
        "gcSubmitStatus"
      );

    const hiddenMessage =
      document.getElementById(
        "gcHiddenMessage"
      );

    const checkupName =
      document.getElementById(
        "checkupName"
      );

    const checkupPhone =
      document.getElementById(
        "checkupPhone"
      );

    const checkupAddress =
      document.getElementById(
        "checkupAddress"
      );

    const checkupNotes =
      document.getElementById(
        "checkupNotes"
      );

    const checkupPhotos =
      document.getElementById(
        "checkupPhotos"
      );

    if (
      !questionPanel ||
      !stepLabel ||
      !questionTitle ||
      !questionHint ||
      !optionsWrap ||
      !progressFill ||
      !backBtn ||
      !resetBtn ||
      !resultPanel ||
      !checkupForm ||
      !resultService ||
      !resultSummary ||
      !reviewList ||
      !hiddenMessage ||
      !checkupName ||
      !checkupPhone ||
      !checkupAddress ||
      !checkupNotes ||
      !checkupPhotos
    ) {
      return;
    }

    const serviceOrder = [
      "repairs",
      "drainage",
      "installation",
      "cleaning",
      "guards",
      "dryer"
    ];

    const services = {
      cleaning: {
        title: "Gutter Cleaning",
        icon: "fas fa-broom",
        serviceName: "Gutter Cleaning",
        nextStep:
          "Cleaning and downspout flow check",
        quoteValue: "Gutter Cleaning"
      },

      repairs: {
        title: "Gutter Repairs",
        icon: "fas fa-wrench",
        serviceName: "Gutter Repairs",
        nextStep:
          "Repair-focused inspection",
        quoteValue: "Gutter Repairs"
      },

      guards: {
        title: "Gutter Guard Installation",
        icon: "fas fa-shield-alt",
        serviceName: "Gutter Guards",
        nextStep:
          "Clean, inspection, and guard recommendation if the system is a good candidate",
        quoteValue: "Gutter Guards"
      },

      installation: {
        title: "Seamless Gutter Installation",
        icon: "fas fa-tools",
        serviceName: "Gutter Installation",
        nextStep:
          "Gutter installation estimate",
        quoteValue: "Gutter Installation"
      },

      drainage: {
        title:
          "Drainage & Downspout Solutions",
        icon: "fas fa-water",
        serviceName:
          "Underground Drainage / Downspout Extensions",
        nextStep:
          "Drainage and downspout assessment",
        quoteValue:
          "Underground Drainage / Downspout Extensions"
      },

      dryer: {
        title: "Dryer Vent Cleaning",
        icon: "fas fa-fire-extinguisher",
        serviceName: "Dryer Vent Cleaning",
        nextStep:
          "Dryer vent cleaning and airflow check",
        quoteValue: "Dryer Vent Cleaning"
      }
    };

    /* ============================================================
       ADAPTIVE CHECKUP ROUTING MODEL

       Questions form a directed graph keyed by stable ids. Each
       option names the question that follows it, so a customer's
       route is a pure function of the answers they have given.
       Nothing about the flow lives in click handlers.

       A route's length is measured from the graph itself, never
       declared alongside the questions, so a question whose options
       lead to routes of different lengths is reported as unknown
       instead of guessed at.
       ============================================================ */

    const ENTRY_QUESTION_ID = "start";

    const QUESTIONS = {
      start: {
        id: "start",
        theme: "Main concern",
        title: "What is the main thing you want checked?",
        hint: "Start with the concern that brought you here today.",
        options: [
          {
            id: "gutters",
            icon: "fas fa-home",
            title: "Gutters, downspouts, or drainage",
            detail: "Overflow, leaks, clogs, guards, new gutters, or water near the home.",
            echo: "Main concern: Gutters, downspouts, or drainage",
            track: "gutter",
            next: "g_intent",
            scores: {}
          },
          {
            id: "dryer",
            icon: "fas fa-fire-extinguisher",
            title: "Dryer vent airflow or lint buildup",
            detail: "Long dry times, hot dryer, lint concern, or vent cleaning.",
            echo: "Main concern: Dryer vent airflow or lint buildup",
            track: "dryer",
            next: "dr_symptom",
            scores: { dryer: 6 }
          }
        ]
      },

      /* ---------- gutter triage ---------- */
      g_intent: {
        id: "g_intent",
        theme: "What you need",
        title: "What best describes what you'd like help with?",
        hint: "Pick the closest match. We will narrow it down from here.",
        options: [
          {
            id: "clean",
            icon: "fas fa-broom",
            title: "Cleaning or clogged gutters",
            detail: "Routine cleaning, visible debris, or gutters that look full.",
            echo: "Looking for: Cleaning or clogged gutters",
            next: "c_history",
            scores: { cleaning: 4 }
          },
          {
            id: "overflow",
            icon: "fas fa-water",
            title: "Overflow or a downspout that will not drain",
            detail: "Water spills over, or a downspout backs up during rain.",
            echo: "Looking for: Overflow or a downspout that will not drain",
            next: "o_where",
            scores: { cleaning: 2, drainage: 1 }
          },
          {
            id: "repair",
            icon: "fas fa-wrench",
            title: "A leak, sag, loose or damaged section",
            detail: "Something is physically wrong with the gutter itself.",
            echo: "Looking for: A leak, sag, loose or damaged section",
            next: "r_condition",
            scores: { repairs: 4 }
          },
          {
            id: "drainage",
            icon: "fas fa-arrow-down",
            title: "Buried downspout, backup, or standing water",
            detail: "Underground pipe, water pooling, or a yard drainage concern.",
            echo: "Looking for: Buried downspout, backup, or standing water",
            next: "d_where",
            scores: { drainage: 4 }
          },
          {
            id: "guards",
            icon: "fas fa-shield-alt",
            title: "Recurring debris or gutter guards",
            detail: "They fill up again quickly, or you are considering guards.",
            echo: "Looking for: Recurring debris or gutter guards",
            next: "gu_debris",
            scores: { guards: 4 }
          },
          {
            id: "replace",
            icon: "fas fa-tools",
            title: "Old, undersized, or replacement gutters",
            detail: "You are thinking about replacing the gutters.",
            echo: "Looking for: Old, undersized, or replacement gutters",
            next: "rp_reason",
            scores: { installation: 4 }
          },
          {
            id: "unsure",
            icon: "fas fa-question-circle",
            title: "Not sure, please assess it",
            detail: "Something is off and you would like CleanFlow to look.",
            echo: "Looking for: Not sure, would like an assessment",
            next: "u_symptom",
            scores: {}
          }
        ]
      },

      /* ---------- cleaning route ---------- */
      c_history: {
        id: "c_history",
        theme: "Cleaning history",
        title: "When were the gutters last cleaned?",
        hint: "This tells us how much is likely sitting in the system.",
        options: [
          { id: "recent_refill", icon: "fas fa-redo-alt", title: "Recently, but they fill again fast",
            detail: "Cleaned within the last year and already filling up.",
            echo: "Cleaning history: Recent, but refills quickly",
            next: "c_downspout", scores: { cleaning: 1, guards: 5 } },
          { id: "within_year", icon: "fas fa-calendar-alt", title: "Within the last year",
            detail: "Serviced fairly recently.",
            echo: "Cleaning history: Within the last year",
            next: "c_downspout", scores: { cleaning: 2 } },
          { id: "one_two", icon: "fas fa-history", title: "One to two years ago",
            detail: "It has been a while.",
            echo: "Cleaning history: One to two years ago",
            next: "c_downspout", scores: { cleaning: 3 } },
          { id: "long_never", icon: "fas fa-exclamation-circle", title: "Over two years, or never",
            detail: "Debris has had a long time to build up.",
            echo: "Cleaning history: Over two years or never",
            next: "c_downspout", scores: { cleaning: 5 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I am not sure",
            detail: "You do not know when they were last done.",
            echo: "Cleaning history: Not sure",
            next: "c_downspout", scores: { cleaning: 3 } }
        ]
      },

      c_downspout: {
        id: "c_downspout",
        theme: "Downspout flow",
        title: "During heavy rain, what do the downspouts do?",
        hint: "Water movement tells us whether the problem stops at the gutter.",
        options: [
          { id: "flows_fine", icon: "fas fa-check", title: "Water runs out normally",
            detail: "The downspouts appear to drain the way they should.",
            echo: "Downspout flow: Runs out normally",
            next: null, scores: { cleaning: 4 } },
          { id: "backs_up_top", icon: "fas fa-arrow-up", title: "It backs up at the top",
            detail: "Water pools where the gutter meets the downspout.",
            echo: "Downspout flow: Backs up at the top of a downspout",
            next: null, scores: { cleaning: 5 } },
          { id: "buried", icon: "fas fa-arrow-down", title: "It goes into the ground",
            detail: "The downspout enters a buried pipe and you cannot see the outlet.",
            echo: "Downspout flow: Enters an underground line",
            next: null, scores: { cleaning: 1, drainage: 5 } },
          // Gating: the customer has watched water leave the downspout
          // and collect against the house. The gutter and downspout are
          // demonstrably moving water, so this is a direct observation
          // of a drainage failure rather than a clue about a clog, and
          // it outweighs the cleaning enquiry they arrived with.
          { id: "pools_base", icon: "fas fa-water", title: "Water pools at the bottom",
            detail: "It drains out but collects right beside the house.",
            echo: "Downspout flow: Pools at the base of the downspout",
            next: null, scores: { drainage: 12 } },
          { id: "not_watched", icon: "fas fa-question-circle", title: "I have not watched",
            detail: "You have not seen them during a real downpour.",
            echo: "Downspout flow: Not observed",
            next: null, scores: { cleaning: 2 } }
        ]
      },

      /* ---------- overflow route ---------- */
      o_where: {
        id: "o_where",
        theme: "Where it backs up",
        title: "Where does the water back up or spill?",
        hint: "This locates where the system stops moving water.",
        options: [
          { id: "front_edge", icon: "fas fa-water", title: "Over the front edge",
            detail: "Water sheets over the outside of the gutter.",
            echo: "Backup location: Over the front edge",
            next: "o_discharge", scores: { cleaning: 5 } },
          { id: "downspout_top", icon: "fas fa-arrow-up", title: "At the top of a downspout",
            detail: "It pools where the gutter feeds into the downspout.",
            echo: "Backup location: Top of a downspout",
            next: "o_discharge", scores: { cleaning: 5 } },
          { id: "behind", icon: "fas fa-home", title: "Behind the gutter",
            detail: "Water gets behind the gutter or runs down the fascia.",
            echo: "Backup location: Behind the gutter or fascia",
            next: "o_discharge", scores: { repairs: 6, installation: 1 } },
          { id: "bottom", icon: "fas fa-arrow-down", title: "At the bottom of the downspout",
            detail: "The top drains but water backs up where it discharges.",
            echo: "Backup location: Bottom of the downspout",
            next: "o_discharge", scores: { drainage: 6 } }
        ]
      },

      o_discharge: {
        id: "o_discharge",
        theme: "Downspout discharge",
        title: "What does the downspout do at the bottom?",
        hint: "Where the water goes next matters as much as the gutter itself.",
        options: [
          { id: "onto_ground", icon: "fas fa-check", title: "Runs out onto the ground",
            detail: "It discharges above ground and flows away.",
            echo: "Downspout discharge: Onto the ground, flows away",
            next: "o_cleaned", scores: { cleaning: 2 } },
          { id: "into_ground", icon: "fas fa-arrow-down", title: "Goes into a buried pipe",
            detail: "It disappears into the ground.",
            echo: "Downspout discharge: Into a buried pipe",
            next: "o_cleaned", scores: { drainage: 5 } },
          { id: "pools", icon: "fas fa-water", title: "Water pools right there",
            detail: "It collects beside the foundation instead of draining away.",
            echo: "Downspout discharge: Pools beside the home",
            next: "o_cleaned", scores: { drainage: 6 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I am not sure",
            detail: "You have not looked at where it ends up.",
            echo: "Downspout discharge: Not sure",
            next: "o_cleaned", scores: { cleaning: 1, drainage: 1 } }
        ]
      },

      o_cleaned: {
        id: "o_cleaned",
        theme: "Has cleaning helped",
        title: "Has a cleaning fixed this before?",
        hint: "If cleaning has already been tried, the cause is usually elsewhere.",
        options: [
          { id: "yes_returns", icon: "fas fa-redo-alt", title: "Yes, but it comes back",
            detail: "Cleaning helps for a while, then the problem returns.",
            echo: "Cleaning outcome: Helps, but the problem returns",
            next: null, scores: { guards: 4, drainage: 3 } },
          { id: "no_change", icon: "fas fa-ban", title: "No, it did not help",
            detail: "It was cleaned and the problem stayed the same.",
            echo: "Cleaning outcome: Cleaning did not resolve it",
            next: null, scores: { repairs: 4, drainage: 3, installation: 1 } },
          { id: "never_tried", icon: "fas fa-broom", title: "It has not been cleaned",
            detail: "No recent cleaning to compare against.",
            echo: "Cleaning outcome: Not cleaned recently",
            next: null, scores: { cleaning: 5 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I am not sure",
            detail: "You do not know the service history.",
            echo: "Cleaning outcome: Not sure",
            next: null, scores: { cleaning: 2 } }
        ]
      },

      /* ---------- repair route ---------- */
      r_condition: {
        id: "r_condition",
        theme: "Visible condition",
        title: "What can you see?",
        hint: "Describe the part that looks wrong.",
        options: [
          { id: "leak_seam", icon: "fas fa-tint", title: "A leak at a seam, corner, or end cap",
            detail: "Water drips from a joint rather than over the edge.",
            echo: "Visible condition: Leaking seam, corner, or end cap",
            next: "r_extent", scores: { repairs: 6 } },
          { id: "sagging", icon: "fas fa-weight-hanging", title: "Sagging or pulling away",
            detail: "A section droops or has separated from the fascia.",
            echo: "Visible condition: Sagging or pulling away",
            next: "r_extent", scores: { repairs: 5, installation: 2 } },
          { id: "loose", icon: "fas fa-unlink", title: "Loose or missing fasteners",
            detail: "Hangers, spikes, or brackets have come out.",
            echo: "Visible condition: Loose or missing fasteners",
            next: "r_extent", scores: { repairs: 6 } },
          { id: "damaged", icon: "fas fa-exclamation-circle", title: "Dented or damaged section",
            detail: "Physical damage from ice, a ladder, or a branch.",
            echo: "Visible condition: Dented or damaged section",
            next: "r_extent", scores: { repairs: 5, installation: 3 } },
          { id: "fascia", icon: "fas fa-home", title: "Water damage behind the gutter",
            detail: "Staining or soft wood on the fascia or soffit.",
            echo: "Visible condition: Water damage behind the gutter",
            next: "r_extent", scores: { repairs: 5, installation: 2 } }
        ]
      },

      r_extent: {
        id: "r_extent",
        theme: "How widespread",
        title: "Is it one area or much of the home?",
        hint: "Scope is what separates a repair from a replacement.",
        options: [
          { id: "one_spot", icon: "fas fa-map-marker-alt", title: "One spot",
            detail: "A single section or corner.",
            echo: "Extent: One spot",
            next: null, scores: { repairs: 5 } },
          { id: "few_spots", icon: "fas fa-stream", title: "A few separate spots",
            detail: "More than one area, but not everywhere.",
            echo: "Extent: A few separate spots",
            next: null, scores: { repairs: 4, installation: 2 } },
          { id: "most", icon: "fas fa-house-user", title: "Most of the gutters",
            detail: "The whole system looks tired or is failing in several places.",
            echo: "Extent: Most of the gutters",
            next: null, scores: { installation: 11, repairs: 1 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I am not sure",
            detail: "Hard to tell from the ground.",
            echo: "Extent: Not sure",
            next: null, scores: { repairs: 3 } }
        ]
      },

      /* ---------- drainage route ---------- */
      d_where: {
        id: "d_where",
        theme: "Where water collects",
        title: "Where does the water show up?",
        hint: "This tells us where the water is stopping.",
        options: [
          { id: "foundation", icon: "fas fa-home", title: "Against the foundation",
            detail: "Water pools right beside the house.",
            echo: "Water collects: Against the foundation",
            next: "d_outlet", scores: { drainage: 6 } },
          { id: "downspout_base", icon: "fas fa-arrow-down", title: "At the base of a downspout",
            detail: "It backs up where the downspout meets the ground.",
            echo: "Water collects: At the base of a downspout",
            next: "d_outlet", scores: { drainage: 6 } },
          { id: "yard", icon: "fas fa-seedling", title: "Standing water in the yard",
            detail: "Puddles that sit for a long time after rain.",
            echo: "Water collects: Standing water in the yard",
            next: "d_outlet", scores: { drainage: 6 } },
          { id: "low_area", icon: "fas fa-mountain", title: "A low area away from the house",
            detail: "Water gathers somewhere downhill.",
            echo: "Water collects: A low area away from the house",
            next: "d_outlet", scores: { drainage: 5 } },
          { id: "indoors", icon: "fas fa-exclamation-circle", title: "Damp basement or crawlspace",
            detail: "Moisture is showing up inside.",
            echo: "Water collects: Damp basement or crawlspace",
            next: "d_outlet", scores: { drainage: 7 } }
        ]
      },

      d_outlet: {
        id: "d_outlet",
        theme: "Underground line",
        title: "Does the downspout go into the ground?",
        hint: "Buried lines behave very differently from open discharge.",
        options: [
          { id: "buried_unknown", icon: "fas fa-arrow-down", title: "Yes, and I do not know where it goes",
            detail: "It enters a buried pipe with no visible outlet.",
            echo: "Underground line: Buried, outlet unknown",
            next: "d_rain", scores: { drainage: 6 } },
          { id: "buried_known", icon: "fas fa-route", title: "Yes, and I know where it comes out",
            detail: "There is a visible outlet or pop-up.",
            echo: "Underground line: Buried, outlet known",
            next: "d_rain", scores: { drainage: 5 } },
          { id: "above_ground", icon: "fas fa-check", title: "No, it discharges on the ground",
            detail: "The downspout ends above ground.",
            echo: "Underground line: None, discharges above ground",
            next: "d_rain", scores: { drainage: 4 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I am not sure",
            detail: "You have not looked closely.",
            echo: "Underground line: Not sure",
            next: "d_rain", scores: { drainage: 4 } }
        ]
      },

      d_rain: {
        id: "d_rain",
        theme: "During heavy rain",
        title: "What happens during heavy rain?",
        hint: "How the system behaves under load points to the cause.",
        options: [
          { id: "backs_out", icon: "fas fa-arrow-up", title: "Water backs up out of the ground",
            detail: "It surfaces at the connection instead of draining.",
            echo: "Heavy rain: Backs up out of the ground connection",
            next: null, scores: { drainage: 6 } },
          { id: "drains_slow", icon: "fas fa-clock", title: "It pools, then drains slowly",
            detail: "The water eventually goes away.",
            echo: "Heavy rain: Pools, then drains slowly",
            next: null, scores: { drainage: 5 } },
          { id: "never_drains", icon: "fas fa-ban", title: "It never really drains",
            detail: "Water sits there for days.",
            echo: "Heavy rain: Never really drains",
            next: null, scores: { drainage: 6 } },
          { id: "gutters_overflow", icon: "fas fa-water", title: "The gutters overflow too",
            detail: "Water is coming over the gutters as well as collecting below.",
            echo: "Heavy rain: Gutters overflow as well",
            next: null, scores: { cleaning: 8, drainage: 3 } },
          { id: "not_watched", icon: "fas fa-question-circle", title: "I have not watched",
            detail: "You have only seen the aftermath.",
            echo: "Heavy rain: Not observed",
            next: null, scores: { drainage: 4 } }
        ]
      },

      /* ---------- gutter guard route ---------- */
      gu_debris: {
        id: "gu_debris",
        theme: "Debris type",
        title: "What keeps filling the gutters?",
        hint: "Debris type decides whether guards will actually help.",
        options: [
          { id: "leaves", icon: "fas fa-leaf", title: "Leaves",
            detail: "Mostly broad leaves in autumn.",
            echo: "Debris type: Leaves",
            next: "gu_existing", scores: { guards: 6 } },
          { id: "needles", icon: "fas fa-tree", title: "Pine needles or seeds",
            detail: "Fine material that packs down.",
            echo: "Debris type: Pine needles or seeds",
            next: "gu_existing", scores: { guards: 5, cleaning: 2 } },
          { id: "grit", icon: "fas fa-mountain", title: "Roof grit or shingle granules",
            detail: "Sandy material washing off the roof.",
            echo: "Debris type: Roof grit or shingle granules",
            next: "gu_existing", scores: { cleaning: 6 } },
          { id: "mixed", icon: "fas fa-stream", title: "A mix of everything",
            detail: "Leaves, needles, grit, and whatever blows in.",
            echo: "Debris type: Mixed",
            next: "gu_existing", scores: { guards: 5, cleaning: 2 } }
        ]
      },

      gu_existing: {
        id: "gu_existing",
        theme: "Existing guards",
        title: "Do you already have gutter guards?",
        hint: "Existing guards change what we would recommend.",
        options: [
          { id: "none", icon: "fas fa-ban", title: "No guards",
            detail: "The gutters are open.",
            echo: "Existing guards: None",
            next: "gu_condition", scores: { guards: 3 } },
          { id: "yes_clog", icon: "fas fa-redo-alt", title: "Yes, and they still clog",
            detail: "Guards are installed but debris still gets in.",
            echo: "Existing guards: Installed, still clogging",
            next: "gu_condition", scores: { cleaning: 6 } },
          { id: "yes_damaged", icon: "fas fa-exclamation-circle", title: "Yes, but they are damaged",
            detail: "Guards are loose, bent, or falling out.",
            echo: "Existing guards: Installed but damaged",
            next: "gu_condition", scores: { repairs: 5, guards: 2 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I am not sure",
            detail: "You cannot tell from the ground.",
            echo: "Existing guards: Not sure",
            next: "gu_condition", scores: { guards: 2, cleaning: 2 } }
        ]
      },

      gu_condition: {
        id: "gu_condition",
        theme: "Gutter condition",
        title: "How do the gutters themselves look?",
        hint: "Guards only work on a system that is sound and draining.",
        options: [
          { id: "solid", icon: "fas fa-check", title: "Solid and straight",
            detail: "No obvious sagging or leaks.",
            echo: "Gutter condition: Solid and straight",
            next: null, scores: { guards: 6 } },
          { id: "sagging", icon: "fas fa-weight-hanging", title: "Some sagging or loose sections",
            detail: "Parts of the run are not sitting right.",
            echo: "Gutter condition: Some sagging or loose sections",
            next: null, scores: { repairs: 12 } },
          { id: "leaking", icon: "fas fa-tint", title: "Leaking in places",
            detail: "Joints or corners drip.",
            echo: "Gutter condition: Leaking in places",
            next: null, scores: { repairs: 12 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I am not sure",
            detail: "Hard to judge from the ground.",
            echo: "Gutter condition: Not sure",
            next: null, scores: { guards: 2, cleaning: 3 } }
        ]
      },

      /* ---------- replacement route ---------- */
      rp_reason: {
        id: "rp_reason",
        theme: "Reason for replacing",
        title: "What is driving the replacement?",
        hint: "This tells us whether replacement is really the right step.",
        options: [
          { id: "old", icon: "fas fa-history", title: "They are simply old",
            detail: "Original gutters that have done their time.",
            echo: "Reason: Gutters are old",
            next: "rp_extent", scores: { installation: 6 } },
          { id: "undersized", icon: "fas fa-water", title: "They overflow in heavy rain",
            detail: "They cannot keep up with the roof.",
            echo: "Reason: Overflow in heavy rain, possibly undersized",
            next: "rp_extent", scores: { installation: 4, cleaning: 4 } },
          { id: "damaged", icon: "fas fa-exclamation-circle", title: "Damaged or sagging badly",
            detail: "Physical condition has deteriorated.",
            echo: "Reason: Damaged or sagging badly",
            next: "rp_extent", scores: { installation: 4, repairs: 4 } },
          { id: "cosmetic", icon: "fas fa-paint-brush", title: "Appearance or a remodel",
            detail: "New roof, new siding, or you want them to look right.",
            echo: "Reason: Appearance or remodel",
            next: "rp_extent", scores: { installation: 6 } },
          { id: "unsure", icon: "fas fa-question-circle", title: "I am not sure they need replacing",
            detail: "You would like an honest opinion first.",
            echo: "Reason: Not sure replacement is needed",
            next: "rp_condition", scores: {} }
        ]
      },

      rp_condition: {
        id: "rp_condition",
        theme: "Current condition",
        title: "What is actually wrong with them today?",
        hint: "Asked only because replacement may not be the right first step.",
        options: [
          { id: "leaks", icon: "fas fa-tint", title: "They leak in places",
            detail: "Drips at joints or corners.",
            echo: "Current condition: Leaking in places",
            next: "rp_extent", scores: { repairs: 7 } },
          { id: "overflow", icon: "fas fa-water", title: "They overflow",
            detail: "Water comes over the edge in rain.",
            echo: "Current condition: Overflowing",
            next: "rp_extent", scores: { cleaning: 7 } },
          { id: "sag", icon: "fas fa-weight-hanging", title: "They sag or feel loose",
            detail: "Sections are not held properly.",
            echo: "Current condition: Sagging or loose",
            next: "rp_extent", scores: { repairs: 6, installation: 2 } },
          { id: "look_bad", icon: "fas fa-paint-brush", title: "They just look bad",
            detail: "They work, but they are stained or dated.",
            echo: "Current condition: Cosmetic only",
            next: "rp_extent", scores: { installation: 6 } }
        ]
      },

      rp_extent: {
        id: "rp_extent",
        theme: "How much of the home",
        title: "How much of the home is affected?",
        hint: "Scope decides whether this is a section or a full system.",
        options: [
          { id: "one", icon: "fas fa-map-marker-alt", title: "One section",
            detail: "A single run or elevation.",
            echo: "Scope: One section",
            next: null, scores: { repairs: 6, installation: 2 } },
          { id: "few", icon: "fas fa-stream", title: "A few sections",
            detail: "Several runs, but not everything.",
            echo: "Scope: A few sections",
            next: null, scores: { installation: 5, repairs: 2 } },
          { id: "whole", icon: "fas fa-house-user", title: "The whole home",
            detail: "You are thinking about the full system.",
            echo: "Scope: The whole home",
            next: null, scores: { installation: 7 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I am not sure",
            detail: "You would like a recommendation.",
            echo: "Scope: Not sure",
            next: null, scores: { installation: 3, repairs: 2 } }
        ]
      },

      /* ---------- not-sure route ---------- */
      u_symptom: {
        id: "u_symptom",
        theme: "What you noticed",
        title: "What have you noticed?",
        hint: "Anything you have seen is enough to start from.",
        options: [
          { id: "overflow", icon: "fas fa-water", title: "Water spilling over in rain",
            detail: "It comes over the edge during a downpour.",
            echo: "Noticed: Water spilling over during rain",
            next: "u_when", scores: { cleaning: 6, drainage: 2 } },
          { id: "drip_stain", icon: "fas fa-tint", title: "Dripping, staining, or a leak",
            detail: "Marks on the fascia, siding, or a steady drip.",
            echo: "Noticed: Dripping, staining, or a leak",
            next: "u_when", scores: { repairs: 6 } },
          { id: "full", icon: "fas fa-leaf", title: "The gutters look full",
            detail: "You can see debris or plants growing.",
            echo: "Noticed: Gutters look full of debris",
            next: "u_when", scores: { cleaning: 7 } },
          { id: "pooling", icon: "fas fa-arrow-down", title: "Water pooling near the house",
            detail: "Wet ground or puddles against the foundation.",
            echo: "Noticed: Water pooling near the house",
            next: "u_when", scores: { drainage: 7 } },
          { id: "old", icon: "fas fa-history", title: "They look old or damaged",
            detail: "Sagging, dents, or general wear.",
            echo: "Noticed: Gutters look old or damaged",
            next: "u_when", scores: { installation: 5, repairs: 3 } },
          { id: "nothing", icon: "fas fa-question-circle", title: "Nothing specific",
            detail: "You would just like them looked at.",
            echo: "Noticed: Nothing specific, wants an assessment",
            next: "u_when", scores: {} }
        ]
      },

      u_when: {
        id: "u_when",
        theme: "When it happens",
        title: "When do you notice it?",
        hint: "Timing separates a blockage from a capacity or drainage issue.",
        options: [
          { id: "heavy_rain", icon: "fas fa-water", title: "Only in heavy rain",
            detail: "Light rain seems fine.",
            echo: "When: Only in heavy rain",
            next: "u_history", scores: { cleaning: 3, installation: 2, drainage: 2 } },
          { id: "every_rain", icon: "fas fa-cloud-showers-heavy", title: "Every time it rains",
            detail: "It happens consistently.",
            echo: "When: Every time it rains",
            next: "u_history", scores: { cleaning: 4, repairs: 2 } },
          { id: "always", icon: "fas fa-clock", title: "All the time",
            detail: "It is visible even when it is dry.",
            echo: "When: All the time, even when dry",
            next: "u_history", scores: { repairs: 4, drainage: 3 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "It has not rained recently",
            detail: "You have not been able to watch it.",
            echo: "When: Not recently observed",
            next: "u_history", scores: {} }
        ]
      },

      u_history: {
        id: "u_history",
        theme: "Service history",
        title: "When were the gutters last serviced?",
        hint: "Last, so we know where to start.",
        options: [
          { id: "within_year", icon: "fas fa-calendar-alt", title: "Within the last year",
            detail: "Cleaned or serviced fairly recently.",
            echo: "Service history: Within the last year",
            next: null, scores: { repairs: 4, drainage: 3 } },
          { id: "one_two", icon: "fas fa-history", title: "One to two years ago",
            detail: "It has been a while.",
            echo: "Service history: One to two years ago",
            next: null, scores: { cleaning: 4 } },
          { id: "long_never", icon: "fas fa-exclamation-circle", title: "Over two years, or never",
            detail: "No recent service.",
            echo: "Service history: Over two years or never",
            next: null, scores: { cleaning: 7 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I am not sure",
            detail: "You do not know the history.",
            echo: "Service history: Not sure",
            next: null, scores: { cleaning: 3 } }
        ]
      },

      /* ---------- dryer route ---------- */
      dr_symptom: {
        id: "dr_symptom",
        theme: "Dryer symptoms",
        title: "What is happening with the dryer?",
        hint: "Pick the closest match to what you are seeing.",
        options: [
          { id: "slow", icon: "fas fa-clock", title: "Clothes take too long",
            detail: "Loads need more than one cycle.",
            echo: "Dryer symptoms: Clothes take too long",
            next: "dr_airflow", scores: { dryer: 6 } },
          { id: "hot", icon: "fas fa-temperature-high", title: "Hot laundry area",
            detail: "The dryer, room, or clothes feel hotter than expected.",
            echo: "Dryer symptoms: Hot laundry area",
            next: "dr_airflow", scores: { dryer: 6 } },
          { id: "weak_flap", icon: "fas fa-wind", title: "Exterior flap barely opens",
            detail: "The outside vent does not push air strongly.",
            echo: "Dryer symptoms: Exterior flap barely opens",
            next: "dr_history", scores: { dryer: 7 } },
          { id: "lint", icon: "fas fa-fire-extinguisher", title: "Lint or safety concern",
            detail: "You are concerned about lint buildup or fire risk.",
            echo: "Dryer symptoms: Lint or safety concern",
            next: "dr_airflow", scores: { dryer: 6 } },
          { id: "hose", icon: "fas fa-compress-arrows-alt", title: "Crushed or kinked hose",
            detail: "The transition hose looks bent or restricted.",
            echo: "Dryer symptoms: Crushed or restricted hose",
            next: "dr_airflow", scores: { dryer: 6 } }
        ]
      },

      dr_airflow: {
        id: "dr_airflow",
        theme: "Exterior airflow",
        title: "What is the airflow like outside?",
        hint: "Check the exterior vent hood while the dryer runs.",
        options: [
          { id: "strong", icon: "fas fa-check", title: "Strong airflow",
            detail: "The vent pushes air well.",
            echo: "Exterior airflow: Strong",
            next: "dr_history", scores: { dryer: 4 } },
          { id: "weak", icon: "fas fa-wind", title: "Weak airflow",
            detail: "Some air, but not much.",
            echo: "Exterior airflow: Weak",
            next: "dr_history", scores: { dryer: 6 } },
          { id: "none", icon: "fas fa-ban", title: "Little or no airflow",
            detail: "The vent barely moves air or does not open.",
            echo: "Exterior airflow: Little or none",
            next: "dr_history", scores: { dryer: 7 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I have not checked",
            detail: "You are not sure what it does outside.",
            echo: "Exterior airflow: Not checked",
            next: "dr_history", scores: { dryer: 5 } }
        ]
      },

      dr_history: {
        id: "dr_history",
        theme: "Cleaning history",
        title: "When was the full vent run last cleaned?",
        hint: "The full run, not just the lint trap.",
        options: [
          { id: "within_year", icon: "fas fa-calendar-alt", title: "Within the last year",
            detail: "Cleaned recently, but something still feels off.",
            echo: "Dryer vent cleaning history: Within the last year",
            next: "dr_exit", scores: { dryer: 4 } },
          { id: "over_year", icon: "fas fa-history", title: "Over a year ago",
            detail: "More than a year since service.",
            echo: "Dryer vent cleaning history: Over a year ago",
            next: "dr_exit", scores: { dryer: 7 } },
          { id: "never", icon: "fas fa-exclamation-circle", title: "Never, as far as I know",
            detail: "It has not been done since you moved in.",
            echo: "Dryer vent cleaning history: Never",
            next: "dr_exit", scores: { dryer: 8 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I am not sure",
            detail: "You do not know when it was last cleaned.",
            echo: "Dryer vent cleaning history: Not sure",
            next: "dr_exit", scores: { dryer: 7 } }
        ]
      },

      dr_exit: {
        id: "dr_exit",
        theme: "Vent exit",
        title: "Where does the vent exit?",
        hint: "Access affects how we quote and schedule the work.",
        options: [
          { id: "wall_low", icon: "fas fa-home", title: "Side wall, ground level",
            detail: "Reachable from the ground.",
            echo: "Vent exit: Side wall at ground level",
            next: null, scores: { dryer: 6 } },
          { id: "wall_high", icon: "fas fa-level-up-alt", title: "Upper wall",
            detail: "Above the first floor.",
            echo: "Vent exit: Upper wall",
            next: null, scores: { dryer: 6 } },
          { id: "roof", icon: "fas fa-mountain", title: "Through the roof",
            detail: "The vent terminates on the roof.",
            echo: "Vent exit: Through the roof",
            next: null, scores: { dryer: 6 } },
          { id: "unknown", icon: "fas fa-question-circle", title: "I am not sure",
            detail: "You have not located the exterior vent.",
            echo: "Vent exit: Not sure",
            next: null, scores: { dryer: 6 } }
        ]
      }
    };

    /* ---------- routing helpers (pure, testable) ---------- */

    function findOption(question, optionId) {
      if (!question || !optionId) {
        return null;
      }

      for (let i = 0; i < question.options.length; i += 1) {
        if (question.options[i].id === optionId) {
          return question.options[i];
        }
      }

      return null;
    }

    /* ---------- route length, measured from the graph ----------

       Both figures below are derived from the graph itself rather than
       from hand-written projection hints, so adding a branch can never
       leave the displayed total out of step with the real flow.

       exactRemaining  the number of questions still to come, counting
                       the unanswered one, but ONLY when every option
                       from here leads to a route of the same length.
                       null means the length genuinely depends on an
                       answer the customer has not given yet.

       maxRemaining    the longest that tail can possibly be. Used for
                       the bar, never for the label: answering a
                       question can only shorten the longest remaining
                       tail, so a denominator built from it can never
                       force the bar backward.
       -------------------------------------------------------------- */

    const exactRemainingCache = {};
    const maxRemainingCache = {};

    function exactRemaining(questionId) {
      if (!questionId || !QUESTIONS[questionId]) {
        return 0;
      }

      if (questionId in exactRemainingCache) {
        return exactRemainingCache[questionId];
      }

      // Seeded as unknown so a malformed cycle degrades to "unknown"
      // rather than recursing forever.
      exactRemainingCache[questionId] = null;

      const options = QUESTIONS[questionId].options;
      let agreed = null;

      for (let i = 0; i < options.length; i += 1) {
        const tail = exactRemaining(options[i].next);

        if (tail === null) {
          return null;
        }

        if (i === 0) {
          agreed = tail;
        } else if (tail !== agreed) {
          // Two options lead to routes of different lengths, so the
          // total cannot honestly be stated until one is chosen.
          return null;
        }
      }

      exactRemainingCache[questionId] = agreed + 1;

      return exactRemainingCache[questionId];
    }

    function maxRemaining(questionId) {
      if (!questionId || !QUESTIONS[questionId]) {
        return 0;
      }

      if (questionId in maxRemainingCache) {
        return maxRemainingCache[questionId];
      }

      maxRemainingCache[questionId] = 0;

      const options = QUESTIONS[questionId].options;
      let longest = 0;

      options.forEach(function (option) {
        const tail = maxRemaining(option.next);

        if (tail > longest) {
          longest = tail;
        }
      });

      maxRemainingCache[questionId] = longest + 1;

      return maxRemainingCache[questionId];
    }

    /**
     * Walk the graph using the answers given so far.
     *
     * route     every answered question, plus the one now being asked
     * answered  how many of those carry an answer
     * exact     the true total, or null while it is not yet knowable
     * upper     the largest the total could still turn out to be
     */
    function routeState(current) {
      const route = [];
      const seen = {};
      let answered = 0;
      let id = ENTRY_QUESTION_ID;

      while (id && QUESTIONS[id] && !seen[id]) {
        seen[id] = true;
        route.push(id);

        const option = findOption(QUESTIONS[id], current[id]);

        if (!option) {
          break;
        }

        answered += 1;
        id = option.next || null;
      }

      const pending =
        route.length > answered
          ? route[route.length - 1]
          : null;

      if (pending === null) {
        return {
          route: route,
          answered: answered,
          exact: answered,
          upper: answered
        };
      }

      const tail = exactRemaining(pending);

      return {
        route: route,
        answered: answered,
        exact: tail === null ? null : answered + tail,
        upper: answered + maxRemaining(pending)
      };
    }

    /** Only the questions the customer has actually answered. */
    function computeRoute(current) {
      const state = routeState(current);

      return state.route.slice(0, state.answered);
    }

    /** Drop answers whose questions are no longer on the route. */
    function pruneAnswers(current) {
      const route = routeState(current).route;
      const allowed = {};

      route.forEach(function (questionId) {
        allowed[questionId] = true;
      });

      Object.keys(current).forEach(function (questionId) {
        if (!allowed[questionId]) {
          delete current[questionId];
        }
      });
    }

    /* ---------- scoring policy ----------

       Each answer awards points on a 0-12 scale:

         1-3   context: consistent with a service but not evidence for it
         4-8   diagnostic: this answer genuinely points at that service
         9-12  gating: this answer alone should decide the starting point,
               e.g. guards cannot go on a gutter run that is sagging, and
               water pooling at the foot of a working downspout is a
               drainage problem whatever the customer came in asking for

       Totals are divided by the number of *scored* answers before the
       thresholds below are applied. Precisely what that division does,
       and does not, do:

         - It makes AMBIGUITY_MARGIN comparable across routes. The margin
           is an absolute number of points, so without normalising, a
           four-question route would clear a fixed gap more easily than a
           three-question one purely by having more answers to add up.

         - It does NOT change the ranking within a route. Every service
           is divided by the same count, so the order is untouched.

         - It does NOT affect SECONDARY_MIN_SHARE either, because that
           test is a ratio of two normalised scores and the common
           divisor cancels. The threshold is stated on the normalised
           figures only for consistency with the margin above.
       ------------------------------------------------------ */

    // Gap, in points per scored answer, within which two services are
    // treated as tied rather than ranked.
    const AMBIGUITY_MARGIN = 0.75;

    // A secondary service is only offered when it reaches this share of the
    // primary's score. Below it, there is no "also worth checking" line.
    const SECONDARY_MIN_SHARE = 0.45;

    // Used only to break a genuine tie: least-committal service first, so
    // ambiguous evidence never lands on the largest job.
    const CONSERVATIVE_ORDER = [
      "cleaning",
      "repairs",
      "drainage",
      "guards",
      "installation"
    ];

    // Index into the current route. The route itself is never stored.
    let currentStep = 0;

    let currentBestService = null;
    let currentSecondService = null;
    let currentAmbiguous = false;

    // questionId -> optionId. The single source of truth for the whole
    // checkup: route, progress, score, result, and submitted message are
    // all derived from this object.
    const answers = {};

    // Only answered Checkups need a leave warning. Never persist a draft
    // containing contact details or attachments in browser storage.
    function warnAboutDraft(event) {
      event.preventDefault();
      event.returnValue = true;
    }

    function clearDraftWarning() {
      window.removeEventListener("beforeunload", warnAboutDraft);
    }

    // Any verified lead can redirect this page, including a separate quote.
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

    // Offer a one-time copy only on the quote form's explicit photo path.
    // Read the current form values at the moment of consent, never from storage.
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
      // Never round an over-limit selection down to the advertised maximum.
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

        // Mobile browsers report HEIC inconsistently: sometimes
        // image/heic, sometimes an empty string, sometimes a generic
        // binary type. Accept when either the MIME type or the file
        // extension is one we support, so a genuine photo is not
        // rejected, while unsupported formats still fail both checks.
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
      photoList.replaceChildren();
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
    }

    function scrollCheckupIntoView(element) {
      if (!element) {
        return;
      }

      const header = document.getElementById("header");

      const offset =
        (header ? header.getBoundingClientRect().height : 0) + 16;

      const top =
        element.getBoundingClientRect().top +
        window.pageYOffset -
        offset;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: scrollBehaviour()
      });
    }

    function openCheckup() {
      invite.classList.add("is-hidden");

      checkup.hidden = false;

      checkup.classList.remove(
        "gc-tool--report"
      );

      checkup.classList.add(
        "gc-tool--questions"
      );

      questionPanel.hidden = false;
      resultPanel.hidden = true;
      checkupForm.hidden = true;

      startBtn.setAttribute(
        "aria-expanded",
        "true"
      );

      window.setTimeout(
        function () {
          scrollCheckupIntoView(checkup);
        },
        80
      );
    }

    /** The track is a property of the opening answer, never stored state. */
    function getActiveTrack() {
      const option = findOption(
        QUESTIONS[ENTRY_QUESTION_ID],
        answers[ENTRY_QUESTION_ID]
      );

      return option && option.track
        ? option.track
        : null;
    }

    // The longest the route could still turn out to be. Once every
    // question is answered this is simply the route length.
    function getTotalSteps() {
      return routeState(answers).upper;
    }

    /**
     * The funnel is every diagnostic question plus the contact-and-photo
     * form, which is a real step the customer still has to complete. Using
     * that as the denominator is what keeps the bar honest: answering the
     * last question cannot read as 100% when the checkup has not been sent.
     */
    function getTotalStages() {
      return getTotalSteps() + 1;
    }

    function setProgress(percent, label) {
      const clamped = Math.max(0, Math.min(100, Math.round(percent)));

      progressFill.style.width = clamped + "%";
      stepLabel.textContent = label;

      if (progressBar) {
        progressBar.setAttribute(
          "aria-valuenow",
          String(clamped)
        );

        progressBar.setAttribute("aria-valuetext", label);
      }
    }

    function updateProgress() {
      const state = routeState(answers);

      const position = Math.min(
        currentStep + 1,
        Math.max(1, state.route.length)
      );

      // The denominator is stated only when the total is genuinely
      // settled. While the question on screen can still lead to routes
      // of different lengths -- the opening triage, the replacement
      // reason, the dryer symptom -- no total is claimed at all.
      const label =
        state.exact === null
          ? "Question " + position
          : "Question " +
            position +
            " of " +
            state.exact;

      // The bar uses the longest the route could still be, which only
      // ever shrinks as questions are answered, so it cannot slip back.
      setProgress(
        (state.answered / (state.upper + 1)) * 100,
        label
      );
    }

    // Every question answered, contact form still outstanding.
    function setFinalStepProgress() {
      setProgress(
        (getTotalSteps() / getTotalStages()) * 100,
        "Final step \u00b7 Your details and photos"
      );
    }

    // Only reachable once the form provider has accepted the submission.
    function setCompletedProgress() {
      setProgress(100, "Checkup sent");
    }

    const hotWarning = 'If the dryer or laundry area is unusually hot, stop using the dryer and have it inspected by a qualified professional before using it again.';

    // A new question can put a different answer under the same finger.
    // Keep only the point that opened this question. Keyboard and assistive
    // clicks without a pointer are exempt from the repeat guard.
    function checkupTap(event) {
      if (!event.detail && !event.pointerType) return null;
      return { x: event.clientX, y: event.clientY, at: event.timeStamp };
    }

    function renderQuestion(previousTap) {
      const route = routeState(answers).route;

      if (currentStep > route.length - 1) {
        currentStep = route.length - 1;
      }

      if (currentStep < 0) {
        currentStep = 0;
      }

      const questionId = route[currentStep];

      const question = QUESTIONS[questionId];

      if (!question) {
        return;
      }

      questionTitle.textContent =
        question.title;

      const afterHeat = answers.dr_symptom === "hot" &&
        ["dr_airflow", "dr_history", "dr_exit"].includes(questionId);
      const hint = questionId === "dr_airflow"
        ? "Use only what you already know. No need to run the dryer or go outside."
        : question.hint;
      questionHint.textContent = afterHeat ? hotWarning + " " + hint : hint;

      optionsWrap.innerHTML = "";

      optionsWrap.classList.toggle(
        "gc-options--compact",
        question.options.length > 4
      );

      question.options.forEach(
        function (option) {
          const button =
            document.createElement("button");

          const isActive =
            answers[question.id] ===
            option.id;

          button.type = "button";

          button.className =
            "gc-option" +
            (
              isActive
                ? " active"
                : ""
            );

          button.setAttribute(
            "aria-pressed",
            String(isActive)
          );

          button.setAttribute(
            "aria-label",
            option.title
          );

          button.innerHTML = `
            <span class="gc-option-icon">
              <i class="${escapeAttribute(option.icon)}"></i>
            </span>

            <span>
              <span class="gc-option-title">
                ${option.title}
              </span>

              <span class="gc-option-detail">
                ${option.detail}
              </span>
            </span>
          `;

          button.addEventListener(
            "click",
            function (event) {
              if (!optionsWrap.contains(button) || questionPanel.hidden) return;
              const tap = checkupTap(event);
              if (tap && previousTap &&
                  tap.at - previousTap.at < 320 &&
                  Math.hypot(tap.x - previousTap.x, tap.y - previousTap.y) <= 22) {
                previousTap.at = tap.at;
                return;
              }

              answers[question.id] =
                option.id;
              if (window.cleanflowSupportsAcceptanceEvent) {
                window.addEventListener("beforeunload", warnAboutDraft);
              }

              // Choosing a different answer can move the customer onto a
              // different route. Anything the old route asked that the new
              // one does not is dropped here, so it can never reach the
              // score, the recommendation, or the submitted message.
              pruneAnswers(answers);

              const nextRoute =
                routeState(answers).route;

              if (
                currentStep <
                nextRoute.length - 1
              ) {
                currentStep += 1;

                renderQuestion(tap);
                updateProgress();
              } else {
                renderQuestion();
                updateProgress();
                renderResult();
              }
            }
          );

          optionsWrap.appendChild(button);
        }
      );

      backBtn.disabled =
        currentStep === 0;

      updateProgress();
    }

    /**
     * Sum the answers actually on the customer's route, then divide by the
     * number of answers that carried any weight. Returns both figures so a
     * recommendation can be audited from the submitted message.
     */
    function getScores() {
      const totals = {};

      serviceOrder.forEach(
        function (serviceKey) {
          totals[serviceKey] = 0;
        }
      );

      let scoredAnswers = 0;

      computeRoute(answers).forEach(
        function (questionId) {
          const option = findOption(
            QUESTIONS[questionId],
            answers[questionId]
          );

          if (!option || !option.scores) {
            return;
          }

          const serviceKeys =
            Object.keys(option.scores);

          if (!serviceKeys.length) {
            return;
          }

          scoredAnswers += 1;

          serviceKeys.forEach(
            function (serviceKey) {
              if (serviceKey in totals) {
                totals[serviceKey] +=
                  option.scores[serviceKey];
              }
            }
          );
        }
      );

      const divisor = Math.max(1, scoredAnswers);
      const normalised = {};

      serviceOrder.forEach(
        function (serviceKey) {
          normalised[serviceKey] =
            totals[serviceKey] / divisor;
        }
      );

      return {
        totals: totals,
        normalised: normalised,
        scoredAnswers: scoredAnswers
      };
    }

    /**
     * Rank the gutter services by normalised score. When the leaders are
     * within AMBIGUITY_MARGIN of each other, or when barely any answer
     * carried weight, the least-committal contender is promoted instead of
     * asserting a precision the answers do not support.
     */
    function getRankedServiceKeys(scored) {
      if (getActiveTrack() === "dryer") {
        currentAmbiguous = false;

        return ["dryer"];
      }

      const result = scored || getScores();
      const normalised = result.normalised;

      const ranked = serviceOrder
        .filter(function (serviceKey) {
          return serviceKey !== "dryer";
        })
        .sort(function (first, second) {
          if (
            normalised[second] ===
            normalised[first]
          ) {
            return (
              serviceOrder.indexOf(first) -
              serviceOrder.indexOf(second)
            );
          }

          return (
            normalised[second] -
            normalised[first]
          );
        });

      const top = normalised[ranked[0]];

      const contenders = ranked.filter(
        function (serviceKey) {
          return (
            normalised[serviceKey] > 0 &&
            top - normalised[serviceKey] <=
              AMBIGUITY_MARGIN
          );
        }
      );

      currentAmbiguous =
        contenders.length > 1 ||
        result.scoredAnswers < 2 ||
        top <= 0;

      if (contenders.length > 1) {
        const conservative = contenders
          .slice()
          .sort(function (first, second) {
            return (
              CONSERVATIVE_ORDER.indexOf(first) -
              CONSERVATIVE_ORDER.indexOf(second)
            );
          })[0];

        return [conservative].concat(
          ranked.filter(
            function (serviceKey) {
              return serviceKey !== conservative;
            }
          )
        );
      }

      return ranked;
    }

    /**
     * Only the questions the customer was actually shown, each with the
     * answer they chose. Questions the route skipped are absent entirely
     * rather than reported as unanswered.
     */
    function getAnswerSummary() {
      const lines = [];

      let number = 0;

      computeRoute(answers).forEach(
        function (questionId) {
          const question = QUESTIONS[questionId];

          const option = findOption(
            question,
            answers[questionId]
          );

          if (!question || !option) {
            return;
          }

          number += 1;

          lines.push(
            number +
            ". " +
            question.title
          );

          lines.push(
            "   " +
            (option.echo || option.title)
          );
        }
      );

      return lines.join("\n");
    }

    /** Which route the customer took, in the words they chose. */
    function getRouteSummary() {
      const startOption = findOption(
        QUESTIONS[ENTRY_QUESTION_ID],
        answers[ENTRY_QUESTION_ID]
      );

      const intentOption = findOption(
        QUESTIONS.g_intent,
        answers.g_intent
      );

      const lines = [
        "Concern: " +
        (
          startOption
            ? startOption.title
            : "Not selected"
        )
      ];

      if (intentOption) {
        lines.push(
          "What they want help with: " +
          intentOption.title
        );
      }

      lines.push(
        "Questions asked: " +
        computeRoute(answers).length
      );

      return lines.join("\n");
    }

    const serviceSelect = document.getElementById("service");
    let suggestedService = "";
    serviceSelect?.addEventListener("change", () => { suggestedService = ""; });

    function preselectQuoteService(service) {
      if (!serviceSelect || serviceSelect.disabled) return;
      // Only replace an empty selection or our own untouched suggestion.
      if (serviceSelect.value && serviceSelect.value !== suggestedService) return;
      if (!Array.from(serviceSelect.options).some(option => option.value === service.quoteValue)) return;
      serviceSelect.value = service.quoteValue;
      serviceSelect.dispatchEvent(new Event("change"));
      suggestedService = service.quoteValue;
    }

    if ("IntersectionObserver" in window &&
        !window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)").matches) {
      const once = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < 0.95) return;
        once.disconnect();
        startBtn.classList.add("cf76-cue");
        function clearCue(event) {
          if (event.animationName !== "cf76Invite") return;
          startBtn.classList.remove("cf76-cue");
          startBtn.removeEventListener("animationend", clearCue);
        }
        startBtn.addEventListener("animationend", clearCue);
      }, { threshold: 0.95 });
      once.observe(startBtn);
    }

    // The visual guide is optional. Keep the original questions available if
    // either asset is blocked, offline, or too slow to respond.
    let guide = null;
    let openingGuide = false;
    let guideSummary = null;
    let manualQuote = false;
    let syncingQuote = false;
    serviceSelect?.addEventListener("change", () => {
      if (!syncingQuote && (guide || openingGuide)) manualQuote = true;
    });

    // Decide once for both the visual guide and the original text questionnaire.
    // Keep the route, point weights and the original tie breaker intact.
    function checkupDecision() {
      const scored = getScores();
      let primary = getRankedServiceKeys(scored)[0];
      const totals = scored.totals;
      const count = scored.scoredAnswers;
      const noChange = answers.o_cleaned === "no_change";
      const repairSign = !!answers.r_condition || answers.gu_condition === "sagging" ||
        answers.gu_condition === "leaking" || answers.o_where === "behind";
      const appearance = answers.rp_reason === "unsure" && answers.rp_condition === "look_bad";
      const needsClarification = answers.d_outlet === "above_ground" && answers.d_rain === "backs_out";
      const ranked = CONSERVATIVE_ORDER.slice().sort((x,y) =>
        totals[y] - totals[x] || serviceOrder.indexOf(x) - serviceOrder.indexOf(y));
      const close = CONSERVATIVE_ORDER.filter(key => totals[key] > 0 &&
        totals[ranked[0]] - totals[key] <= AMBIGUITY_MARGIN * Math.max(count, 1));

      if (noChange && primary === "cleaning") {
        primary = close.find(key => key !== "cleaning" && totals[key] >= totals.cleaning) || primary;
      }
      if (repairSign && primary === "cleaning" && close.includes("repairs")) primary = "repairs";
      const neutral = count < 2 || (noChange && primary === "cleaning") ||
        answers.u_symptom === "nothing" || appearance || needsClarification;
      if (neutral) primary = "general";
      let secondary = "";
      if (CONSERVATIVE_ORDER.includes(primary)) {
        const next = ranked.find(key => key !== primary);
        if (totals[next] > 0 && totals[next] / totals[primary] >= SECONDARY_MIN_SHARE &&
            !(noChange && next === "cleaning")) secondary = next;
      }
      const review = currentAmbiguous || noChange || neutral;
      let reason = "";
      if (needsClarification) reason = "We’d clarify the outlet details before suggesting a service.";
      else if (noChange) reason = "Since cleaning didn’t help, we’d want to see where the water goes before suggesting work.";
      else if (count < 2) reason = "One answer alone doesn’t tell us which service would help.";
      else if (answers.u_symptom === "nothing") reason = "There’s no specific symptom pointing to a single service.";
      else if (appearance) reason = "Appearance alone doesn’t establish that the gutters need replacing.";
      else if (review) reason = "More than one service could fit. Use this as a starting point for a closer look.";
      return {primary, secondary, review, neutral, reason, needsClarification};
    }

    function publishGuideResult(summary) {
      guideSummary = summary;
      const primary = summary && services[summary.primary];
      const secondary = summary && services[summary.secondary];
      currentBestService = primary || null;
      currentSecondService = secondary || null;
      currentAmbiguous = !!summary?.review;
      if (serviceSelect && !serviceSelect.disabled && !manualQuote) {
        syncingQuote = true;
        try {
          if (primary && summary.quote) {
            preselectQuoteService(primary);
          } else if (suggestedService && serviceSelect.value === suggestedService) {
            serviceSelect.value = "";
            serviceSelect.dispatchEvent(new Event("change"));
          }
        } finally {
          syncingQuote = false;
        }
      }
      hiddenMessage.value = summary ? buildMessage() : "";
      if (!summary) return;
      if (resultIcon) {
        const glyph = document.createElement("i");
        glyph.className = primary?.icon || "fas fa-clipboard-check";
        glyph.setAttribute("aria-hidden", "true");
        resultIcon.replaceChildren(glyph);
      }
      resultService.textContent = primary?.title || summary.title;
      resultSummary.replaceChildren(resultService, document.createTextNode(". " + summary.observation));
      reviewList.textContent = "";
      for (const line of [
        secondary && "Also worth checking: " + secondary.title,
        summary.advice, summary.reason,
        "Your answers, notes, and photos will help us understand what you’re seeing."
      ]) {
        if (!line) continue;
        const item = document.createElement("li");
        item.textContent = line;
        reviewList.appendChild(item);
      }
    }

    function beginGuide(event) {
      if (openingGuide || guide) return;
      openingGuide = true;
      const point = checkupTap(event);
      const directory = "/assets/checkup76/";
      const sheet = document.createElement("link");
      const script = document.createElement("script");
      sheet.rel = "stylesheet";
      sheet.href = directory + "checkup.css";
      script.src = directory + "checkup.js";
      startBtn.setAttribute("aria-busy", "true");
      startBtn.setAttribute("aria-disabled", "true");
      const status = document.createElement("span");
      status.className = "cf76-status";
      status.setAttribute("role", "status");
      startBtn.after(status);
      status.textContent = "Opening your Checkup…";
      const root = document.createElement("div");
      root.id = "cf76";
      const oldProgress = checkup.querySelector(".gc-progress-wrap");
      let loaded = 0;
      const timer = setTimeout(fallback, 4200);
      function finish() {
        clearTimeout(timer);
        openingGuide = false;
        status.remove();
        startBtn.removeAttribute("aria-busy");
        startBtn.removeAttribute("aria-disabled");
        sheet.onload = sheet.onerror = script.onload = script.onerror = null;
      }
      function fallback() {
        if (!openingGuide) return;
        finish();
        root.remove();
        sheet.remove();
        script.remove();
        checkup.classList.remove("gc-guided");
        oldProgress.hidden = false;
        openCheckup();
        renderQuestion(point);
        updateProgress();
      }
      function ready() {
        if (!openingGuide || ++loaded !== 2) return;
        try {
          resultPanel.before(root);
          checkup.hidden = false;
          invite.classList.add("is-hidden");
          checkup.classList.add("gc-guided", "gc-tool--questions");
          startBtn.setAttribute("aria-expanded", "true");
          oldProgress.hidden = questionPanel.hidden = true;
          guide = window.CleanFlowCheckup76({
            root, point, directory, resetCheckup, publishGuideResult,
            questions: QUESTIONS, services, findOption, hotWarning,
            routeState, computeRoute,
            score(input) {
              Object.keys(answers).forEach(key => delete answers[key]);
              Object.assign(answers, input);
              return checkupDecision();
            },
            draft() {
              if (window.cleanflowSupportsAcceptanceEvent) {
                window.addEventListener("beforeunload", warnAboutDraft);
              }
            },
            view(contact) {
              questionPanel.hidden = true;
              root.hidden = contact;
              resultPanel.hidden = checkupForm.hidden = !contact;
              checkup.classList.toggle("gc-tool--questions", !contact);
              checkup.classList.toggle("gc-tool--report", contact);
              return contact ? document.getElementById("gcResultTitle") : null;
            }
          });
          finish();
        } catch (error) {
          fallback();
        }
      }
      sheet.onload = script.onload = ready;
      sheet.onerror = script.onerror = fallback;
      document.head.append(sheet, script);
    }


    function buildMessage() {
      const name =
        checkupName.value.trim() ||
        "Not provided";

      const phone =
        checkupPhone.value.trim() ||
        "Not provided";

      const address =
        checkupAddress.value.trim() ||
        "Not provided";

      const notes =
        checkupNotes.value.trim() ||
        "None provided";

      const photoCount =
        checkupPhotos.files
          ? checkupPhotos.files.length
          : 0;

      return [
        "New CleanFlow Checkup",
        "",
        "Customer:",
        "Name: " + name,
        "Phone: " + phone,
        "Address or Area: " + address,
        "",
        "Checkup Route:",
        guideSummary ? guideSummary.route : getRouteSummary(),
        "",
        "Best Starting Point:",
        currentBestService
          ? currentBestService.title
          : guideSummary ? guideSummary.title : "Not calculated",
        "",
        "Also Worth Checking:",
        currentSecondService
          ? currentSecondService.title
          : "None indicated by the answers",
        "",
        "Confidence:",
        guideSummary ? guideSummary.confidence : currentAmbiguous
          ? "Answers point in more than one direction. Confirm on site."
          : "Answers point consistently in one direction.",
        "",
        "Questions Asked And Answered:",
        guideSummary ? guideSummary.staff : getAnswerSummary(),
        "",
        "Notes:",
        notes,
        "",
        "Photos:",
        photoCount > 0
          ? photoCount +
            " photo(s) attached"
          : "No photos uploaded"
      ].join("\n");
    }

    function renderResult() {
      const decision = checkupDecision();
      const bestService = services[decision.primary] || {
        title: decision.needsClarification ? "Clarify the outlets" : "General check",
        icon: "fas fa-clipboard-check",
        nextStep: decision.reason,
        quoteValue: ""
      };
      const secondService = services[decision.secondary] || null;
      currentBestService = bestService;
      currentSecondService = secondService;
      currentAmbiguous = decision.review;
      // A neutral result may only clear our own untouched suggestion.
      preselectQuoteService(bestService);
      const heat = answers.dr_symptom === "hot";
      guideSummary = {
        route: getRouteSummary(),
        title: bestService.title,
        confidence: decision.neutral ? "No single service selected. " + decision.reason :
          decision.review ? decision.reason : "Answers point consistently in one direction.",
        staff: getAnswerSummary() + (heat ? "\n" + hotWarning : "")
      };

      if (resultIcon) {
        resultIcon.innerHTML =
          '<i class="' +
          escapeAttribute(
            bestService.icon
          ) +
          '"></i>';
      }

      resultService.textContent =
        bestService.title;

      resultSummary.innerHTML =
        decision.neutral
          ? '<span class="gc-result-service">' + bestService.title + "</span>. " + decision.reason
          : currentAmbiguous
          ? 'Your answers point in more than one direction, so the safest place to start looks like <span class="gc-result-service">' +
            bestService.title +
            "</span>. Add your contact details and any photos below. We\u2019ll confirm what\u2019s actually needed before any work begins."
          : 'Based on your answers, the best starting point appears to be <span class="gc-result-service">' +
            bestService.title +
            "</span>. Add your contact details and any photos below. We\u2019ll review everything before following up.";

      reviewList.innerHTML = "";
      if (heat) {
        const warning = document.createElement("li");
        warning.setAttribute("role", "alert");
        warning.textContent = hotWarning;
        reviewList.appendChild(warning);
      }

      const mainItem =
        document.createElement("li");

      mainItem.textContent =
        "Best starting point: " +
        bestService.title;

      reviewList.appendChild(
        mainItem
      );

      if (
        secondService &&
        secondService.title !==
          bestService.title
      ) {
        const secondItem =
          document.createElement("li");

        secondItem.textContent =
          "Also worth checking: " +
          secondService.title;

        reviewList.appendChild(
          secondItem
        );
      }

      const nextItem =
        document.createElement("li");

      nextItem.textContent =
        "Suggested next step: " +
        bestService.nextStep;

      reviewList.appendChild(
        nextItem
      );

      if (currentAmbiguous) {
        const confirmItem =
          document.createElement("li");

        confirmItem.textContent =
          "This is a starting point, not a diagnosis. We\u2019ll confirm it on site.";

        reviewList.appendChild(
          confirmItem
        );
      }

      const photoItem =
        document.createElement("li");

      photoItem.textContent =
        "Your answers, notes, and photos will help us understand what you\u2019re seeing.";

      reviewList.appendChild(
        photoItem
      );

      hiddenMessage.value =
        buildMessage();

      questionPanel.hidden = true;
      resultPanel.hidden = false;
      checkupForm.hidden = false;

      checkup.classList.remove(
        "gc-tool--questions"
      );

      checkup.classList.add(
        "gc-tool--report"
      );

      setFinalStepProgress();

      document.getElementById("gcResultTitle").focus({ preventScroll: true });
      scrollCheckupIntoView(checkup);
    }

    function resetCheckup() {
      const hasDraft = guide?.dirty() || Object.keys(answers).length ||
        quoteFields.some(([, field]) => field.value.trim()) ||
        checkupPhotos.files.length;
      if (hasDraft && !window.confirm("Start over? This clears your Checkup answers, contact details, notes and selected photos.")) {
        return;
      }
      clearDraftWarning();
      checkupForm.reset();
      checkupName.setCustomValidity("");
      checkupPhone.setCustomValidity("");
      updatePhotos();
      useQuote.hidden = true;
      copyStatus.textContent = "";

      if (guide) publishGuideResult(null);
      guideSummary = null;
      // Leave the quote form alone except for our own untouched suggestion.
      if (suggestedService && serviceSelect?.value === suggestedService && !serviceSelect.disabled) {
        serviceSelect.value = "";
        serviceSelect.dispatchEvent(new Event("change"));
      }
      suggestedService = "";
      currentStep = 0;

      // Route state is derived entirely from the answers, so clearing them
      // clears the route as well.
      Object.keys(answers).forEach(
        function (questionId) {
          delete answers[questionId];
        }
      );

      currentBestService = null;
      currentSecondService = null;
      currentAmbiguous = false;

      resultPanel.hidden = true;
      checkupForm.hidden = true;
      questionPanel.hidden = false;

      checkup.classList.remove(
        "gc-tool--report"
      );

      checkup.classList.add(
        "gc-tool--questions"
      );

      hiddenMessage.value = "";

      if (submitStatus) {
        submitStatus.textContent = "";
        submitStatus.style.removeProperty("display");
        submitStatus.removeAttribute("tabindex");
        submitStatus.className =
          "gc-submit-status";
      }

      if (guide) {
        guide.reset();
        return;
      }
      renderQuestion();
      updateProgress();
      questionTitle.focus({ preventScroll: true });
      scrollCheckupIntoView(checkup);
    }

    function showSubmissionSuccess() {
      invite.classList.add("is-hidden");

      checkup.hidden = false;

      checkup.classList.remove(
        "gc-tool--questions"
      );

      checkup.classList.add(
        "gc-tool--report"
      );

      questionPanel.hidden = true;
      resultPanel.hidden = false;

      setCompletedProgress();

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
    }

    startBtn.addEventListener(
      "click",
      function (event) {
        beginGuide(event);
      }
    );

    backBtn.addEventListener(
      "click",
      function (event) {
        if (currentStep === 0) {
          return;
        }

        currentStep -= 1;

        // Stepping back can leave answers behind that the shortened route
        // no longer contains. Drop them before anything reads the route
        // again, so progress, scoring, and the submitted message are all
        // recalculated from what is still on the route.
        pruneAnswers(answers);

        renderQuestion(checkupTap(event));
        updateProgress();
      }
    );

    resetBtn.addEventListener(
      "click",
      resetCheckup
    );

    document.getElementById("gcEditAnswers").addEventListener("click", (event) => {
      if (guide) return guide.edit(checkupTap(event));
      // Reopen the last question. Back still works and the original form stays mounted.
      openCheckup();
      renderQuestion(checkupTap(event));
      questionTitle.focus({ preventScroll: true });
    });

    checkupPhotos.addEventListener("change", updatePhotos);

    checkupForm.addEventListener(
      "submit",
      function (event) {
        const problem = validateCheckupPhotos();

        if (problem) {
          event.preventDefault();

          showUploadError(problem);
          checkupPhotos.focus();
          return;
        }

        clearUploadError();

        hiddenMessage.value =
          buildMessage();
      }
    );

    const params =
      new URLSearchParams(
        window.location.search
      );

    if (params.get("checkup") === "submitted") {
      if (window.cleanflowHasReceipt?.("checkupForm")) {
        showSubmissionSuccess();
        return;
      }
      const prompt = document.createElement("p");
      prompt.textContent = "You can start a new Checkup here or call us about an earlier request.";
      startBtn.before(prompt);
    }

    renderQuestion();
    updateProgress();
  }

  // All pages defer this file. The DOM is already parsed when it runs, so
  // navigation need not wait for later calculator, analytics or motion scripts.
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
      initQuoteFormStatus();
      initActiveNavLinks();
      initCleanFlowCheckup();
    }
  );
  // A carousel failure must never interrupt Checkup or navigation setup.
  document.addEventListener("DOMContentLoaded", initReviewCarousel);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initNavigation);
  else initNavigation();
})();
