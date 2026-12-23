// Gutter cleaning cost calculator page only. The calculator itself is the
// shared cleaning-calculator.js; this adds the page's shortcuts around it.
(() => {
  const by = id => document.getElementById(id);

  // The price table is written into the page; refresh it from the model so a
  // price change in cleaning-calculator.js reaches it as well.
  const cells = document.querySelectorAll(".cost-price");
  if (window.cleanflowTypicalRange) {
    cells.forEach(cell => { cell.textContent = window.cleanflowTypicalRange(cell.dataset.size, cell.dataset.stories); });
  }

  const form = by("cleaningEstimateForm");
  if (!form) return;
  const section = by("calculator"), result = by("cleaningResult"), quote = by("cleaningQuoteForm");
  const size = by("homeSize"), stories = by("cleaningStories"), show = by("showCleaningRange");
  const price = by("cleaningPrice"), summary = by("homeSummary"), request = by("showCleaningQuote");
  const dock = by("costDock"), dockMain = by("costDockMain");

  // Tells the lead email and analytics that the request started on this page.
  quote.elements.namedItem("lead_source").value = "gutter_cost_page";

  // Buttons move when the page answers a tap. Do not let a second tap land on
  // Call, Text or Send. Keyboard activation is never blocked.
  let quietUntil = 0;
  const hush = () => { quietUntil = performance.now() + 700; };
  document.addEventListener("click", event => {
    if (event.detail > 0 && (event.timeStamp ?? performance.now()) < quietUntil &&
        event.target.closest('a[href^="tel:"], a[href^="sms:"], #cleaningQuoteForm button[type="submit"]')) {
      event.preventDefault();
    }
  }, true);
  section.addEventListener("click", event => { if (event.target.closest("button")) hush(); }, true);

  // One tap per answer. The original selects stay as the values the
  // calculator reads and validates.
  const groups = [];
  function choices(select, labels, legend) {
    const group = select.closest(".form-group");
    const label = group.querySelector("label");
    label.id = select.id + "Label";
    label.textContent = legend;
    label.removeAttribute("for");
    const row = document.createElement("div");
    row.className = "cost-choices cost-choices-" + labels.length;
    row.setAttribute("role", "group");
    row.setAttribute("aria-labelledby", label.id);
    for (const [value, text] of labels) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.value = value;
      button.textContent = text;
      button.addEventListener("click", () => choose(select, value));
      row.append(button);
    }
    select.classList.add("cost-source");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    group.append(row);
    groups.push({ select, row });
  }
  function sync() {
    for (const { select, row } of groups) {
      for (const button of row.children) {
        button.setAttribute("aria-pressed", String(button.dataset.value === select.value));
      }
    }
  }
  function choose(select, value) {
    select.value = value;
    sync();
    select.dispatchEvent(new Event("change", { bubbles: true }));
    if (result.hidden && size.value && stories.value) {
      hush();
      if (form.requestSubmit) form.requestSubmit(); else show.click();
    }
  }
  choices(size, [["small", "Under 1,500"], ["medium", "1,500–2,500"], ["large", "Over 2,500"], ["unknown", "Not sure"]], "Home size (sq. ft.)");
  choices(stories, [["1", "1 story"], ["2", "2 stories"]], "Stories");
  sync();
  section.classList.add("cost-ready");

  by("editHome").addEventListener("click", () => {
    groups[0].row.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  });

  // Text the range to CleanFlow with the message already written.
  const quick = document.createElement("div");
  quick.className = "cost-quick";
  quick.innerHTML = '<a data-cost-text href="sms:9374780689"><i class="fas fa-comment" aria-hidden="true"></i>Text this range</a>' +
    '<a href="tel:9374780689"><i class="fas fa-phone-alt" aria-hidden="true"></i>Call</a>';
  result.append(quick);
  const textLinks = [...document.querySelectorAll('main a[href^="sms:"]:not(#cleaningEstimateFallback a)'), dock.querySelector('a[href^="sms:"]')];

  const hasRange = () => !result.hidden && !request.disabled;
  function update() {
    const ready = hasRange();
    const body = ready
      ? "Hi CleanFlow, I got " + price.textContent + " on your cost calculator (" + summary.textContent + "). Can you give me a free estimate?"
      : "Hi CleanFlow, I'd like a free gutter cleaning estimate.";
    for (const link of textLinks) link.href = "sms:9374780689?&body=" + encodeURIComponent(body);
    quick.firstElementChild.hidden = !ready;
    dockMain.textContent = ready ? "Request estimate" : "See my price";
  }
  // Watch only the calculator's own values; update() must not retrigger itself.
  const changes = new MutationObserver(update);
  changes.observe(price, { childList: true, characterData: true, subtree: true });
  changes.observe(summary, { childList: true, characterData: true, subtree: true });
  changes.observe(request, { attributes: true, attributeFilter: ["disabled"] });
  changes.observe(result, { attributes: true, attributeFilter: ["hidden"] });
  update();

  // A table price opens the calculator showing that same number.
  cells.forEach(cell => cell.addEventListener("click", event => {
    event.preventDefault();
    hush();
    if (!quote.hidden) by("editEstimate").click();
    if (!result.hidden && by("cleaningFeet").value !== "") by("useHomeSize").click();
    by("cleaningDebris").value = "medium";
    by("cleaningAccess").value = "unknown";
    form.elements.namedItem("cleaningRoof").value = "unknown";
    size.value = cell.dataset.size;
    stories.value = cell.dataset.stories;
    sync();
    size.dispatchEvent(new Event("change", { bubbles: true }));
    if (result.hidden) {
      if (form.requestSubmit) form.requestSubmit(); else show.click();
    } else if (!by("homeInputs").hidden) {
      show.click();
    }
    result.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: "instant", block: "start" });
  }));

  dockMain.addEventListener("click", event => {
    hush();
    if (!hasRange()) return; // The link's own jump to the calculator.
    event.preventDefault();
    if (quote.hidden) request.click();
    else {
      const title = by("cleaningQuoteTitle");
      title.focus({ preventScroll: true });
      quote.scrollIntoView({ behavior: "instant", block: "start" });
    }
  });

  // The bar appears only while the calculator and the footer are off screen.
  if ("IntersectionObserver" in window) {
    const seen = new Set();
    const watch = new IntersectionObserver(entries => {
      for (const entry of entries) entry.isIntersecting ? seen.add(entry.target) : seen.delete(entry.target);
      const on = seen.size === 0;
      if (on && !dock.classList.contains("is-on")) hush();
      dock.classList.toggle("is-on", on);
    });
    [section, document.querySelector(".cost-final"), document.querySelector("footer")].forEach(node => node && watch.observe(node));
  }

  // Back can restore both answers without the price. Show it again without
  // moving the page, and bring the buttons into step.
  window.addEventListener("pageshow", () => requestAnimationFrame(() => requestAnimationFrame(() => {
    if (result.hidden && size.value && stories.value) {
      const y = window.scrollY;
      if (form.requestSubmit) form.requestSubmit(); else show.click();
      document.activeElement?.blur();
      window.scrollTo({ top: y, behavior: "instant" });
    }
    sync();
    update();
  })));
})();
