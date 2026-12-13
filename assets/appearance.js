// Apply a returning visitor's choice in the head, before the first paint.
(function () {
  "use strict";

  const storageKey = "cleanflow.appearance";
  let storage;
  let theme = "light";
  let unavailable = false;

  function applyTheme(value) {
    if (unavailable) return;
    theme = value === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    for (const radio of document.querySelectorAll('cleanflow-appearance input[type="radio"]')) {
      radio.checked = radio.value === theme;
    }
  }

  function readSavedTheme() {
    try {
      storage = window.localStorage;
      applyTheme(storage.getItem(storageKey));
    } catch {
      storage = null;
      applyTheme(theme);
    }
  }

  // The stylesheet sets color-scheme. If its request fails, keep the
  // ordinary light page and avoid offering a switch that cannot work.
  window.addEventListener("error", event => {
    if (!event.target?.matches?.('link[rel="stylesheet"][href^="/assets/appearance.css"]')) return;
    unavailable = true;
    document.documentElement.removeAttribute("data-theme");
    document.querySelector("cleanflow-appearance")?.remove();
  }, true);

  readSavedTheme();

  // Render as soon as the parser reaches the strip so its contents never jump.
  customElements.define("cleanflow-appearance", class extends HTMLElement {
    connectedCallback() {
      if (this.childElementCount || unavailable) return;
      for (const name of ["Light", "Dark"]) {
        const label = document.createElement("label");
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.autocomplete = "off";
        radio.name = "cleanflow-appearance";
        radio.value = name.toLowerCase();
        radio.checked = radio.value === theme;
        radio.addEventListener("change", () => {
          applyTheme(radio.value);
          try {
            storage?.setItem(storageKey, theme);
          } catch {
            storage = null;
          }
        });
        const text = document.createElement("span");
        text.textContent = name;
        label.append(radio, text);
        this.append(label);
      }
      this.hidden = false;
    }
  });

  window.addEventListener("storage", event => {
    if (storage && event.storageArea === storage && (event.key === null || event.key === storageKey)) {
      readSavedTheme();
    }
  });
  window.addEventListener("pageshow", event => {
    // Back/Forward can restore an older radio value after the first paint.
    // Keep the control in sync with the current preference, even without storage.
    if (event.persisted && storage) readSavedTheme();
    else applyTheme(theme);
  });
})();
