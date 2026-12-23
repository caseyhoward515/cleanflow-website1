// Preview and production use the same form UI. Only production sends leads and analytics.
(() => {
  const preview = location.hostname.endsWith(".vercel.app");
  if (!preview && !["www.cleanflowohio.com", "cleanflowohio.com"].includes(location.hostname)) return;

  const receiptKey = "cleanflow.confirmedLead";
  const forms = new Map([
    ["quoteForm", { name: "quote", message: "formMessage" }],
    ["cleaningQuoteForm", { name: "quote", message: "cleaningQuoteStatus", scope: "calculator" }],
    ["checkupForm", { name: "checkup", message: "gcSubmitStatus", scope: "gutter-checkup" }],
    ["giQuoteForm", { name: "gutter_installation", message: "giFormMessage", extra: "gutter-planner" }],
    ["dryerVentForm", { name: "dryer_vent", message: "dvFormMessage" }]
  ]);

  function gtag() { window.dataLayer.push(arguments); }

  function leadParameters(details, source) {
    const params = { form_name: details.name };
    if (details.name === "quote" && (source === "gutter_cleaning_calculator" || source === "gutter_cost_page")) {
      params.lead_source = source;
    }
    return params;
  }

  // A saved link alone cannot confirm a lead. Keep the confirmation on refresh
  // in this history entry, without storing customer details or tracking twice.
  let confirmedForm;
  window.cleanflowHasReceipt = formId => confirmedForm === formId;

  function rememberReceipt(formId, url, flags = {}) {
    const cleanflowReceipt = { formId, url, fresh: false, ...flags };
    history.replaceState({ ...history.state, cleanflowReceipt }, "", url);
  }

  const needsTapGuard = id => id === "giQuoteForm" || id === "dryerVentForm";

  // A second tap can land on Call or Text after the page moves. Leave keyboard
  // activation and Send retries alone. The deadline is relative to navigation.
  function guardContactTaps(until) {
    const remaining = until - performance.now();
    if (remaining <= 0) return;
    function guard(event) {
      if (event.detail > 0 && performance.now() < until &&
          event.target.closest('a[href^="tel:"], a[href^="sms:"]')) {
        event.preventDefault();
      }
    }
    document.addEventListener("click", guard, true);
    setTimeout(() => document.removeEventListener("click", guard, true), remaining);
  }

  if (!preview) {
    const measurementId = "G-6H7V6QZYK5";
    window.dataLayer = window.dataLayer || [];
    gtag("js", new Date());
    gtag("config", measurementId, { allow_google_signals: false });

    const saved = history.state?.cleanflowReceipt;
    let interrupted = false;
    if (saved?.url === location.href) {
      confirmedForm = saved.formId;
      // Consume each one-use flag without counting the same request again.
      interrupted = saved.interrupted === true;
      if (saved.fresh) guardContactTaps(1000);
      if (saved.fresh || interrupted) rememberReceipt(confirmedForm, saved.url);
    }
    try {
      const receipt = JSON.parse(sessionStorage.getItem(receiptKey));
      if (receipt) {
        sessionStorage.removeItem(receiptKey);
        const details = forms.get(receipt.formId);
        if (details && receipt.url === location.href) {
          confirmedForm = receipt.formId;
          if (needsTapGuard(confirmedForm)) guardContactTaps(1000);
          gtag("event", "generate_lead", leadParameters(details, receipt.leadSource));
          rememberReceipt(confirmedForm, receipt.url);
        }
      }
    } catch {
      // The send handler also works with storage disabled.
    }
    // Back can restore the old Send position over an interrupted confirmation.
    // Center that receipt once, then respect later history scroll positions.
    if (confirmedForm && (interrupted || performance.getEntriesByType("navigation")[0]?.type !== "back_forward")) {
      window.addEventListener("pageshow", () => {
        requestAnimationFrame(() => {
          const message = document.querySelector(confirmedForm === "checkupForm"
            ? "#gcResult > .gc-result-ready h3"
            : "#formMessage.success, #giFormMessage.success, #dvFormMessage.success");
          if (!message || (document.activeElement !== document.body && document.activeElement !== message)) return;
          message.tabIndex = -1;
          message.focus({ preventScroll: true });
          message.scrollIntoView({ behavior: "instant", block: "center" });
        });
      }, { once: true });
    }
    // Clone 71: count each Services wheel a visitor opens from the floating
    // button. script.js keeps the running total, so a tap that lands before
    // this file has loaded is still sent. The event adds no parameters of its
    // own; GA4 still records its standard page and device details.
    let wheelOpensSent = 0;
    function sendWheelOpens() {
      while (wheelOpensSent < (window.cleanflowWheelOpens || 0)) {
        wheelOpensSent++;
        gtag("event", "services_wheel_open");
      }
    }
    document.addEventListener("cleanflow:wheelopen", sendWheelOpens);
    sendWheelOpens();

    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
    document.head.appendChild(tag);
  }

  function accepted(request, destination, leadSource) {
    const formId = request.form.id;
    // Disarm draft warnings immediately before leaving, even if the visitor
    // answered another Checkup question during the analytics callback delay.
    const notifyAccepted = () => request.form.dispatchEvent(new Event("cleanflow:accepted", { bubbles: true }));
    try {
      sessionStorage.setItem(receiptKey, JSON.stringify({ formId, url: destination.href, leadSource }));
    } catch {
      // Restricted storage: use the current history entry. Give the event
      // time to dispatch without letting an analytics blocker delay the visit.
      // The event is queued below, but Back also needs a receipt if the
      // visitor leaves before the callback or its timeout.
      if (needsTapGuard(formId)) request.returnUrl = destination.href;
      let navigating = false;
      const navigate = () => {
        if (navigating || request !== pending) return;
        navigating = true;
        request.returnUrl = null;
        rememberReceipt(formId, destination.href, { fresh: needsTapGuard(formId) });
        notifyAccepted();
        location.reload();
      };
      setTimeout(navigate, 800);
      gtag("event", "generate_lead", {
        ...leadParameters(forms.get(formId), leadSource), event_callback: navigate
      });
      return;
    }

    notifyAccepted();
    if (location.pathname + location.search === destination.pathname + destination.search) {
      // A second submission from a thank-you URL must consume its own receipt.
      history.replaceState(null, "", destination);
      location.reload();
    } else {
      location.replace(destination);
    }
  }

  function validate(form) {
    const name = form.elements.namedItem("name");
    const phone = form.elements.namedItem("phone");
    name.value = name.value.trim();
    phone.value = phone.value.trim();
    if (form.id === "dryerVentForm") {
      const address = form.elements.namedItem("address");
      address.value = address.value.trim();
    }
    const number = phone.value.replace(/\s*(?:ext\.?|x|#)\s*\d+$/i, "").replace(/[\s().‐-―-]/g, "");
    name.setCustomValidity(name.value ? "" : "Please enter your name.");
    phone.setCustomValidity(/^\+?\d{7,15}$/.test(number) ? "" : "Please enter a phone number with an area code.");
    return form.reportValidity();
  }

  document.addEventListener("input", ({ target }) => {
    if (forms.has(target.form?.id) && (target.name === "phone" || target.name === "name")) {
      target.setCustomValidity("");
    }
  });

  function showStatus(status, message, error = false) {
    status.setAttribute("role", "status");
    status.classList.remove("success", "submitting");
    status.classList.toggle("error", error);
    status.classList.add("active");
    status.style.display = "block";
    status.textContent = message;
  }

  // Preserve each button's footprint and any controls disabled by the form itself.
  function lock(form, details, status) {
    const button = form.querySelector('button[type="submit"]');
    const label = [...button.childNodes];
    const { width, height } = getComputedStyle(button);
    button.style.width = width;
    button.style.height = height;
    button.setAttribute("aria-busy", "true");
    button.textContent = "Sending…";
    const roots = [details.scope ? document.getElementById(details.scope) : form];
    if (details.extra) roots.push(document.getElementById(details.extra));
    const controls = roots.filter(Boolean).flatMap(root =>
      [...root.querySelectorAll("input:enabled, select:enabled, textarea:enabled, button:enabled")]
    );
    controls.forEach(control => { control.disabled = true; });
    showStatus(status, preview ? "Preview only. No request will be sent." : "Sending your request…");

    return () => {
      controls.forEach(control => { control.disabled = false; });
      button.replaceChildren(...label);
      button.removeAttribute("aria-busy");
      button.style.removeProperty("width");
      button.style.removeProperty("height");
    };
  }

  // Validate before the individual forms build their summaries. Block attempts
  // from another form while a shared confirmation redirect is pending.
  let pending;
  document.addEventListener("submit", event => {
    if (!forms.has(event.target.id)) return;
    if (pending || !validate(event.target)) {
      event.preventDefault();
      event.stopPropagation();
      if (pending && pending.form !== event.target) {
        pending.status.scrollIntoView({ block: "center", behavior: "instant" });
      }
    }
  }, true);

  // Wait until calculator and photo checks have run. Snapshot before disabling
  // controls because disabled fields are omitted from FormData.
  document.addEventListener("submit", async event => {
    const form = event.target;
    const details = forms.get(form.id);
    if (!details || event.defaultPrevented) return;
    event.preventDefault();
    if (pending) return;
    const body = new FormData(form);
    const next = new URL(body.get("_next"));
    const destination = new URL(next.pathname + next.search + next.hash, location.origin);
    const status = document.getElementById(details.message);
    const controller = new AbortController();
    const restore = lock(form, details, status);
    const request = { form, status, controller, restore };
    pending = request;
    // A fast reply can move Call under a second tap or re-enable Send too soon.
    // Start the request now, but keep the installation and dryer vent forms still for 500 ms.
    const sentAt = performance.now();
    const tapGuard = needsTapGuard(form.id)
      ? new Promise(resolve => setTimeout(resolve, 500))
      : null;
    const timeout = setTimeout(() => controller.abort(), body.get("photos")?.size ? 120000 : 45000);
    try {
      if (preview) {
        await new Promise(resolve => setTimeout(resolve, 650));
        if (request !== pending) return;
        restore();
        pending = null;
        showStatus(status, "Preview only. No estimate request was sent.");
        status.scrollIntoView({ block: "nearest", behavior: "instant" });
        return;
      }
      const response = await fetch(form.action, {
        method: "POST", body, signal: controller.signal,
        headers: { Accept: "application/json" }, redirect: "error"
      });
      const result = await response.json();
      if (!response.ok || !result || result.errors?.length || result.error ||
          !(result.ok === true || (result.ok === undefined && result.next))) {
        throw new Error("Submission was not confirmed");
      }
      if (tapGuard) {
        // Only a confirmed request can be counted if the visitor leaves
        // during this wait. Normal navigation counts it on the receipt page.
        request.returnUrl = destination.href;
        request.leadDuringGuard = leadParameters(details, body.get("lead_source"));
        await tapGuard;
        request.leadDuringGuard = null;
        request.returnUrl = null;
      }
      if (request === pending) accepted(request, destination, body.get("lead_source"));
    } catch {
      if (tapGuard) await tapGuard;
      if (request !== pending) return;
      if (tapGuard) guardContactTaps(sentAt + 1000);
      restore();
      pending = null;
      showStatus(status, "We couldn’t confirm your request. Your entries are still here. You can retry or call or text 937-478-0689.", true);
      status.tabIndex = -1;
      status.focus({ preventScroll: true });
      status.scrollIntoView({ block: "center", behavior: "instant" });
    } finally {
      clearTimeout(timeout);
    }
  });

  // Going Back to a page restored from the browser cache must never strand a
  // locked form or let a late network response trigger a second navigation.
  window.addEventListener("pagehide", event => {
    if (!pending) return;
    const { form, returnUrl, leadDuringGuard } = pending;
    pending.controller.abort();
    pending.restore();
    pending.status.style.display = "none";
    pending = null;
    if (leadDuringGuard) gtag("event", "generate_lead", leadDuringGuard);
    if (!returnUrl) return;

    // The normal redirect was interrupted after confirmation. Keep only the
    // receipt in this history entry. A cached document still has the old UI.
    rememberReceipt(form.id, returnUrl, { interrupted: true });
    if (event.persisted) {
      window.addEventListener("pageshow", show => {
        if (show.persisted) location.reload();
      }, { once: true });
    }
  });

  // A stale submission script cannot dismiss a newer Checkup leave warning.
  window.cleanflowSupportsAcceptanceEvent = true;
})();
