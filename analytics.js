// Keep preview traffic out of the production Analytics property.
(() => {
  const measurementId = "G-6H7V6QZYK5";
  const receiptKey = "cleanflow.confirmedLead";
  const forms = new Map([
    ["quoteForm", { name: "quote", message: "formMessage" }],
    ["cleaningQuoteForm", { name: "quote", message: "cleaningQuoteStatus" }],
    ["checkupForm", { name: "checkup", message: "gcSubmitStatus" }],
    ["giQuoteForm", { name: "gutter_installation", message: "giFormMessage" }]
  ]);

  if (location.hostname.endsWith(".vercel.app")) {
    document.addEventListener("submit", (event) => {
      const details = forms.get(event.target.id);
      if (!details || event.defaultPrevented) return;
      event.preventDefault();
      const status = document.getElementById(details.message);
      status.setAttribute("role", "status");
      status.style.display = "block";
      status.textContent = "Preview only. No estimate request was sent.";
    });
    return;
  }
  if (!["www.cleanflowohio.com", "cleanflowohio.com"].includes(location.hostname)) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", measurementId, { allow_google_signals: false });

  function leadParameters(details, source) {
    const params = { form_name: details.name };
    if (details.name === "quote" && source === "gutter_cleaning_calculator") {
      params.lead_source = source;
    }
    return params;
  }

  // The POST handler stores this only after Formspree accepts the request.
  // Consume it on arrival, when the queued event has time to reach Google.
  try {
    const receipt = JSON.parse(sessionStorage.getItem(receiptKey));
    if (receipt) {
      sessionStorage.removeItem(receiptKey);
      const details = forms.get(receipt.formId);
      if (details && receipt.url === location.href) {
        gtag("event", "generate_lead", leadParameters(details, receipt.leadSource));
      }
    }
  } catch {
    // Page views and form delivery also work with storage disabled.
  }

  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
  document.head.appendChild(tag);

  // Run after the form's own validation and checkup summary builder.
  // Without JavaScript the existing native POST remains available.
  const inFlight = new WeakSet();
  document.addEventListener("submit", async (event) => {
    const form = event.target;
    const details = forms.get(form.id);
    if (!details || event.defaultPrevented) return;
    event.preventDefault();
    if (inFlight.has(form)) return;

    const button = form.querySelector('button[type="submit"]');
    const status = document.getElementById(details.message);
    const next = new URL(form.elements.namedItem("_next").value);
    inFlight.add(form);
    button.disabled = true;
    status.setAttribute("role", "status");
    status.style.display = "block";
    status.classList.remove("error", "success");
    status.textContent = "Sending your request…";

    let leadSource;
    try {
      const body = new FormData(form);
      leadSource = body.get("lead_source");
      const response = await fetch(form.action, {
        method: "POST",
        body,
        headers: { Accept: "application/json" },
        redirect: "error"
      });
      const result = await response.json();
      if (!response.ok || !result || result.errors?.length || result.error ||
          !(result.ok === true || (result.ok === undefined && result.next))) {
        throw new Error("Submission was not confirmed");
      }
    } catch {
      inFlight.delete(form);
      button.disabled = false;
      status.classList.remove("submitting");
      status.classList.add("active", "error");
      status.textContent = "We couldn’t confirm your request. Your entries are still here. You can retry or call or text 937-478-0689.";
      return;
    }

    // Use the current origin so a browser session stays on its original host.
    const destination = location.origin + next.pathname + next.search + next.hash;
    let navigating = false;
    function navigate() {
      if (navigating) return;
      navigating = true;
      if (location.pathname + location.search === next.pathname + next.search) {
        // A repeat request from a thank-you URL must run the receipt handler again.
        history.replaceState(history.state, "", destination);
        location.reload();
      } else {
        location.replace(destination);
      }
    }
    try {
      sessionStorage.setItem(receiptKey, JSON.stringify({ formId: form.id, url: destination, leadSource }));
      navigate();
    } catch {
      // Restricted storage: let GA dispatch before navigation, with a deadline
      // so analytics blockers cannot hold up the confirmation page.
      const timer = setTimeout(navigate, 800);
      gtag("event", "generate_lead", {
        ...leadParameters(details, leadSource),
        event_callback() { clearTimeout(timer); navigate(); }
      });
    }
  });
})();
