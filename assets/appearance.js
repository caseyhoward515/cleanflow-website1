// Resolve the preference in the head so the first paint uses the selected theme.
(function () {
  "use strict";

  const storageKey = "cleanflow.appearance";
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const controls = [];
  let preference = "device";
  let storage;

  function readPreference() {
    try {
      const saved = storage.getItem(storageKey);
      preference = saved === "light" || saved === "dark" ? saved : "device";
    } catch {
      // Storage can be unavailable in private or restricted browsing.
      storage = null;
    }
  }

  function applyPreference() {
    const theme = preference === "device" ? (systemDark.matches ? "dark" : "light") : preference;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    for (const select of controls) select.value = preference;
  }

  try {
    storage = window.localStorage;
  } catch {
    storage = null;
  }
  if (storage) readPreference();
  applyPreference();

  function changePreference(event) {
    preference = event.currentTarget.value;
    applyPreference();
    if (!storage) return;
    try {
      if (preference === "device") storage.removeItem(storageKey);
      else storage.setItem(storageKey, preference);
    } catch {
      storage = null;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    for (const mount of document.querySelectorAll(".appearance-control")) {
      const isNav = mount.classList.contains("appearance-control--nav");
      const select = document.createElement("select");
      select.id = isNav ? "appearance-nav" : "appearance-footer";
      select.setAttribute("data-appearance-select", "");
      for (const name of ["Device", "Light", "Dark"]) {
        select.add(new Option(name, name.toLowerCase()));
      }
      const label = document.createElement("label");
      label.htmlFor = select.id;
      label.textContent = "Appearance";
      select.value = preference;
      select.addEventListener("change", changePreference);
      controls.push(select);
      mount.append(label, select);
      mount.hidden = false;
    }
  });

  if (systemDark.addEventListener) systemDark.addEventListener("change", applyPreference);
  else systemDark.addListener(applyPreference);

  function refreshPreference() {
    if (storage) readPreference();
    applyPreference();
  }

  window.addEventListener("storage", event => {
    if (event.storageArea === storage && (event.key === null || event.key === storageKey)) {
      refreshPreference();
    }
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) refreshPreference();
  });
})();
