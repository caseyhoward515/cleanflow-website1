(function () {
  "use strict";

  /**
   * Gutter-cleaning estimate model.
   *
   * Anchors supplied by the business owner:
   *   - a genuinely small, simple, easy-access one-story home can
   *     reach a $150 low end
   *   - a typical smaller one-story home centres near $185
   *   - a typical two-story home centres near $235
   *
   * Size, debris, access difficulty and height all move the estimate
   * up. The output is always a range and is never a binding quote.
   */
  const CALCULATOR_MIN_LINEAR_FEET = 50;
  const CALCULATOR_MAX_LINEAR_FEET = 500;
  const CALCULATOR_FLOOR_PRICE = 150;
  const CALCULATOR_RANGE_HALF_WIDTH = 20;
  const ACCESS_PREMIUM = 45;

  const CALCULATOR_STORY_BASE = {
    "1": 185,
    "2": 235
  };

  const CALCULATOR_TYPICAL_LINEAR_FEET = 160;

  function roundToNearestFive(amount) {
    return Math.round(amount / 5) * 5;
  }

  function formatMoney(amount) {
    return "$" + Math.round(amount).toLocaleString("en-US");
  }

  function getSizeAdjustment(linearFeet) {
    if (linearFeet <= 120) {
      return -25;
    }

    if (linearFeet <= CALCULATOR_TYPICAL_LINEAR_FEET) {
      return 0;
    }

    if (linearFeet <= 200) {
      return 20;
    }

    if (linearFeet <= 250) {
      return 45;
    }

    if (linearFeet <= 320) {
      return 80;
    }

    if (linearFeet <= 400) {
      return 120;
    }

    return 170;
  }

  function getDebrisAdjustment(debrisLevel) {
    const debrisAdjustments = {
      light: -15,
      medium: 0,
      heavy: 45
    };

    return debrisAdjustments[debrisLevel] || 0;
  }

  function getEstimateRange(options) {
    const base =
      CALCULATOR_STORY_BASE[options.stories] ||
      CALCULATOR_STORY_BASE["1"];

    const easyAccessCredit = options.access === "easy" ? 10 : 0;
    const centre =
      base +
      getSizeAdjustment(options.linearFeet) +
      getDebrisAdjustment(options.debris) - easyAccessCredit;

    let low = centre - CALCULATOR_RANGE_HALF_WIDTH;
    let high = centre + CALCULATOR_RANGE_HALF_WIDTH;

    if (low < CALCULATOR_FLOOR_PRICE) {
      // Shift the whole range up to the published starting price
      // instead of quietly reducing anyone else's estimate.
      high += CALCULATOR_FLOOR_PRICE - low;
      low = CALCULATOR_FLOOR_PRICE;
    }

    // Ground and roof conditions share one allowance for repeated ladder moves.
    // Apply it to the floor-adjusted range so the stated $45 is consistent.
    const difficultAccess = options.access === "difficult" || options.roof === "steep";
    if (difficultAccess) low += ACCESS_PREMIUM;
    if (difficultAccess || options.roof === "mixed") high += ACCESS_PREMIUM;
    return { low: roundToNearestFive(low), high: roundToNearestFive(high) };
  }

  // Approximate lengths for the cleaning ballpark, using the existing
  // pricing tiers. The bands overlap because floor area cannot determine
  // gutter length. Check these assumptions against measured jobs before launch.
  const homeSizeFeet = {
    small: [CALCULATOR_MIN_LINEAR_FEET, CALCULATOR_TYPICAL_LINEAR_FEET],
    medium: [120, 250],
    large: [CALCULATOR_TYPICAL_LINEAR_FEET, CALCULATOR_MAX_LINEAR_FEET],
    unknown: [CALCULATOR_MIN_LINEAR_FEET, CALCULATOR_MAX_LINEAR_FEET]
  };

  const roofChoices = [
    ["gentle", "Mostly gentle slopes"],
    ["mixed", "Some steep sections"],
    ["steep", "Mostly steep slopes"],
    ["unknown", "I’m not sure"]
  ];

  const roofOptions = roofChoices.map(([value, label]) => {
    const unknown = value === "unknown";
    const illustration = unknown ? "" : `
      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 68">
        <use href="/assets/cleaning-roof-shapes.svg#${value}"></use>
      </svg>`;
    return `
      <label class="cleaning-roof-choice${unknown ? " cleaning-roof-unknown" : ""}">
        <input type="radio" name="cleaningRoof" value="${value}"${unknown ? " checked" : ""}>
        <span class="cleaning-roof-tile">${illustration}<span>${label}</span></span>
      </label>`;
  }).join("");

  const calculatorForms = `
    <form id="cleaningEstimateForm" aria-labelledby="cleaningCalculatorTitle" hidden>
      <div class="cleaning-fields">
        <div class="form-group">
          <label for="homeSize">About how big is your home?</label>
          <select id="homeSize" required>
            <option value="" disabled selected>Choose a size</option>
            <option value="small">Under 1,500 sq. ft.</option>
            <option value="medium">1,500–2,500 sq. ft.</option>
            <option value="large">Over 2,500 sq. ft.</option>
            <option value="unknown">I’m not sure</option>
          </select>
        </div>
        <div class="form-group">
          <label for="cleaningStories">How many stories?</label>
          <select id="cleaningStories" required>
            <option value="" disabled selected>Choose stories</option>
            <option value="1">1 story</option>
            <option value="2">2 stories</option>
          </select>
        </div>
      </div>
      <button type="submit" id="showCleaningRange" class="btn btn-primary">Show my price range</button>

      <div id="cleaningResult" tabindex="-1" role="region" aria-labelledby="cleaningResultTitle" hidden>
        <h3 id="cleaningResultTitle">Your estimated range</h3>
        <p id="cleaningPrice" aria-live="polite" aria-atomic="true"></p>
        <button type="button" id="showCleaningQuote" class="btn btn-primary" aria-expanded="false" aria-controls="cleaningQuoteForm">Request my free on-site estimate</button>
        <p class="cleaning-reassurance">We’ll confirm the price with you before any work begins.</p>

        <details class="cleaning-options cleaning-roof-details">
          <summary>Refine my range</summary>
          <fieldset class="cleaning-roof-fieldset">
            <legend>From the yard, which picture looks most like the roof above your gutters?</legend>
            <div class="cleaning-roof-options">${roofOptions}
            </div>
            <p class="form-helper">Steeper sections can take longer to clean because we may need to move the ladder more often.</p>
          </fieldset>
          <div class="cleaning-fields">
            <div class="form-group">
              <label for="cleaningAccess">Is there room to set a ladder along the house?</label>
              <div class="cleaning-access-picker">
                <select id="cleaningAccess">
                  <option value="easy">Plenty of level, open ground</option>
                  <option value="typical">Mostly clear, with a few obstacles</option>
                  <option value="difficult">Tight spaces, sloped ground or large obstacles</option>
                  <option value="unknown" selected>I’m not sure</option>
                </select>
                <span id="cleaningAccessLabel" aria-hidden="true">I’m not sure</span>
              </div>
            </div>
            <div class="form-group">
              <label for="cleaningDebris">Debris level</label>
              <select id="cleaningDebris">
                <option value="light">Light</option>
                <option value="medium" selected>Typical</option>
                <option value="heavy">Heavy buildup</option>
              </select>
            </div>
            <div class="form-group">
              <label for="cleaningFeet">Gutter length, if known</label>
              <input type="number" id="cleaningFeet" min="50" max="500" step="any" inputmode="decimal" placeholder="50–500 linear ft." aria-describedby="cleaningFeetError">
              <span id="cleaningFeetError" hidden>Enter 50–500 ft, or leave this blank to use your home size.</span>
            </div>
          </div>
          <p id="cleaningBasis"></p>
          <button type="button" id="updateCleaningRange" class="btn" aria-controls="refinedResult">Show my updated range</button>
          <div id="refinedResult" tabindex="-1" role="region" aria-labelledby="refinedResultHeading" aria-describedby="refinedPrice" hidden>
            <h3 id="refinedResultHeading">Your updated range</h3>
            <p id="refinedPrice"></p>
            <button type="button" id="refinedVisit" class="btn btn-primary" aria-expanded="false" aria-controls="cleaningQuoteForm">Request my free on-site estimate</button>
          </div>
        </details>
      </div>
    </form>

    <form id="cleaningQuoteForm" action="https://formspree.io/f/xpqqeklz" method="post" aria-labelledby="cleaningQuoteTitle" hidden>
      <input type="hidden" name="_next" value="https://www.cleanflowohio.com/?submitted=true#formMessage">
      <input type="hidden" name="_subject" value="New CleanFlow Quote Request">
      <input type="hidden" name="company" value="CleanFlow of Ohio">
      <input type="hidden" name="service" value="Gutter Cleaning">
      <input type="hidden" name="lead_source" value="gutter_cleaning_calculator">
      <input type="hidden" name="calculator_estimate">
      <h3 id="cleaningQuoteTitle" tabindex="-1">Where can we reach you?</h3>
      <div class="cleaning-fields">
        <div class="form-group">
          <label for="cleaningQuoteName">Your name</label>
          <input type="text" id="cleaningQuoteName" name="name" autocomplete="name" required>
        </div>
        <div class="form-group">
          <label for="cleaningQuotePhone">Phone number</label>
          <input type="tel" id="cleaningQuotePhone" name="phone" autocomplete="tel" required>
        </div>
        <div class="form-group cleaning-address">
          <label for="cleaningQuoteAddress">Service address (optional)</label>
          <input type="text" id="cleaningQuoteAddress" name="address" autocomplete="street-address" placeholder="Street address and city">
        </div>
      </div>
      <p id="cleaningQuoteRange">Your estimated range <strong id="cleaningQuotePrice"></strong></p>
      <button type="submit" class="btn btn-primary" aria-describedby="cleaningQuoteRange">Send estimate request</button>
      <div id="cleaningQuoteStatus" class="form-message" role="status"></div>
    </form>`;

  function initCleaningEstimate() {
    const fallback = document.getElementById("cleaningEstimateFallback");
    if (!fallback) return;
    fallback.insertAdjacentHTML("afterend", calculatorForms);

    const form = document.getElementById("cleaningEstimateForm");
    const size = document.getElementById("homeSize");
    const stories = document.getElementById("cleaningStories");
    const feet = document.getElementById("cleaningFeet");
    const refinements = feet.closest("details");
    const feetError = document.getElementById("cleaningFeetError");
    const debris = document.getElementById("cleaningDebris");
    const access = document.getElementById("cleaningAccess");
    const accessLabel = document.getElementById("cleaningAccessLabel");
    const result = document.getElementById("cleaningResult");
    const price = document.getElementById("cleaningPrice");
    const basis = document.getElementById("cleaningBasis");
    const updateButton = document.getElementById("updateCleaningRange");
    const refinedResult = document.getElementById("refinedResult");
    const refinedPrice = document.getElementById("refinedPrice");
    const refinedVisit = document.getElementById("refinedVisit");
    const showQuote = document.getElementById("showCleaningQuote");
    const quote = document.getElementById("cleaningQuoteForm");
    const estimateField = quote.elements.namedItem("calculator_estimate");
    const quotePrice = document.getElementById("cleaningQuotePrice");
    const quoteTitle = document.getElementById("cleaningQuoteTitle");

    function updateRange() {
      if (result.hidden) return;
      accessLabel.textContent = access.selectedOptions[0].label;
      feetError.hidden = feet.validity.valid;
      feet.setAttribute("aria-invalid", String(!feet.validity.valid));
      showQuote.disabled = !size.validity.valid || !stories.validity.valid || !feet.validity.valid;
      if (showQuote.disabled) {
        price.textContent = feet.validity.valid ? "Choose a home size and story count" : "Check your gutter length";
        basis.textContent = "";
        estimateField.value = "";
        resetRefinement();
        quotePrice.textContent = price.textContent;
        return;
      }

      const measured = feet.value !== "";
      const [shortRun, longRun] = measured
        ? [feet.valueAsNumber, feet.valueAsNumber]
        : homeSizeFeet[size.value];
      const roof = form.elements.namedItem("cleaningRoof").value;
      const conditions = { stories: stories.value, debris: debris.value, access: access.value, roof };
      const low = getEstimateRange({ ...conditions, linearFeet: shortRun }).low;
      const high = getEstimateRange({ ...conditions, linearFeet: longRun }).high;
      const lengthBasis = measured
        ? "Based on " + feet.value + " ft of gutter."
        : "Assumes " + shortRun + "–" + longRun + " ft of gutter.";

      price.textContent = formatMoney(low) + "–" + formatMoney(high);
      quotePrice.textContent = price.textContent;
      refinedPrice.textContent = price.textContent;
      basis.textContent = lengthBasis;
      const roofLabel = roofChoices.find(([value]) => value === roof)[1];
      estimateField.value = price.textContent + ". " + size.selectedOptions[0].label +
        ", " + stories.selectedOptions[0].label + ". " + lengthBasis +
        " Roof: " + roofLabel + ". Ladder space: " + access.selectedOptions[0].label +
        ". Debris: " + debris.selectedOptions[0].label + ".";
    }

    function resetRefinement() {
      refinedResult.hidden = true;
      refinedPrice.textContent = "";
      updateButton.hidden = false;
      basis.hidden = false;
    }

    function refreshAnswers() {
      resetRefinement();
      updateRange();
    }

    function hasRefinements() {
      return feet.value !== "" || !feet.validity.valid || access.value !== "unknown" ||
        debris.value !== "medium" || form.elements.namedItem("cleaningRoof").value !== "unknown";
    }

    function showRange() {
      // Back can restore form controls without restoring the surrounding UI.
      if ((result.hidden && hasRefinements()) || !feet.validity.valid) refinements.open = true;
      result.hidden = false;
      document.getElementById("showCleaningRange").hidden = true;
      updateRange();
    }

    function showRefinedRange() {
      if (!form.reportValidity()) return;
      updateRange();
      updateButton.hidden = true;
      basis.hidden = true;
      refinedResult.hidden = false;
      refinedResult.focus({ preventScroll: true });
      refinedResult.scrollIntoView({ block: "nearest", behavior: "instant" });
      // The browser can count content behind the sticky header as visible.
      const headerBottom = document.getElementById("header")?.getBoundingClientRect().bottom || 0;
      const offset = refinedResult.getBoundingClientRect().top - headerBottom - 12;
      if (offset < 0) window.scrollBy({ top: offset, behavior: "instant" });
    }

    form.addEventListener("input", refreshAnswers);
    form.addEventListener("change", refreshAnswers);
    // Restored values can arrive after pageshow, without firing input or change.
    window.addEventListener("pageshow", () => requestAnimationFrame(() => {
      if (!result.hidden || (size.value && stories.value && hasRefinements())) showRange();
    }));
    // Native validation runs before submit. Reveal the field so it can receive focus.
    feet.addEventListener("invalid", showRange);
    updateButton.addEventListener("click", showRefinedRange);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!result.hidden) {
        if (refinements.open) showRefinedRange();
        return;
      }
      showRange();
      result.focus({ preventScroll: true });
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });

    function openQuote() {
      quote.hidden = false;
      showQuote.setAttribute("aria-expanded", "true");
      refinedVisit.setAttribute("aria-expanded", "true");
      // Focus the heading so opening the form does not summon a phone keyboard.
      // Scroll only on an explicit request. On short screens prioritize Name.
      quoteTitle.focus({ preventScroll: true });
      const header = document.getElementById("header");
      const available = window.innerHeight - (header?.offsetHeight || 0) - 40;
      quote.scrollIntoView({
        block: quote.offsetHeight <= available ? "nearest" : "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
      });
    }
    showQuote.addEventListener("click", openQuote);
    refinedVisit.addEventListener("click", openQuote);
    quote.addEventListener("submit", function (event) {
      // Recompute from the current answers before the shared submit handler reads FormData.
      updateRange();
      if (estimateField.value) return;
      event.preventDefault();
      if (!feet.validity.valid) {
        refinements.open = true;
        feet.scrollIntoView({ block: "center", behavior: "instant" });
      }
      form.reportValidity();
    });

    form.hidden = false;
    fallback.hidden = true;
  }

  initCleaningEstimate();
})();
