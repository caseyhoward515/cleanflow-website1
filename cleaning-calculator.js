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

  function getAccessAdjustment(accessLevel) {
    const accessAdjustments = {
      easy: -10,
      typical: 0,
      difficult: 45
    };

    return accessAdjustments[accessLevel] || 0;
  }

  function getEstimateRange(options) {
    const base =
      CALCULATOR_STORY_BASE[options.stories] ||
      CALCULATOR_STORY_BASE["1"];

    const centre =
      base +
      getSizeAdjustment(options.linearFeet) +
      getDebrisAdjustment(options.debris) +
      getAccessAdjustment(options.access);

    let low = centre - CALCULATOR_RANGE_HALF_WIDTH;
    let high = centre + CALCULATOR_RANGE_HALF_WIDTH;

    if (low < CALCULATOR_FLOOR_PRICE) {
      // Shift the whole range up to the published starting price
      // instead of quietly reducing anyone else's estimate.
      high += CALCULATOR_FLOOR_PRICE - low;
      low = CALCULATOR_FLOOR_PRICE;
    }

    return {
      low: roundToNearestFive(low),
      high: roundToNearestFive(high)
    };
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
      <details class="cleaning-options">
        <summary>Refine my estimate (optional)</summary>
        <div class="cleaning-fields">
          <div class="form-group">
            <label for="cleaningFeet">Gutter length, if known</label>
            <input type="number" id="cleaningFeet" min="50" max="500" step="any" inputmode="decimal" placeholder="50–500 linear ft.">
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
            <label for="cleaningAccess">Ladder access</label>
            <select id="cleaningAccess">
              <option value="easy">Easy</option>
              <option value="typical" selected>Typical</option>
              <option value="difficult">Tight or sloped</option>
            </select>
          </div>
        </div>
      </details>
      <button type="submit" class="btn btn-primary">Show my price range</button>
    </form>

    <div id="cleaningResult" tabindex="-1" role="region" aria-labelledby="cleaningResultTitle" hidden>
      <h3 id="cleaningResultTitle">Your estimated range</h3>
      <p id="cleaningPrice"></p>
      <p id="cleaningBasis"></p>
      <button type="button" id="showCleaningQuote" class="btn btn-primary" aria-expanded="false" aria-controls="cleaningQuoteForm">Request my exact quote</button>
    </div>
    <form id="cleaningQuoteForm" action="https://formspree.io/f/xpqqeklz" method="post" aria-labelledby="cleaningQuoteTitle" hidden>
      <input type="hidden" name="_next" value="https://www.cleanflowohio.com/?submitted=true#formMessage">
      <input type="hidden" name="_subject" value="New CleanFlow Quote Request">
      <input type="hidden" name="company" value="CleanFlow of Ohio">
      <input type="hidden" name="service" value="Gutter Cleaning">
      <input type="hidden" name="lead_source" value="gutter_cleaning_calculator">
      <input type="hidden" name="calculator_estimate">
      <h3 id="cleaningQuoteTitle">Where can we reach you?</h3>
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
      <button type="submit" class="btn btn-primary">Send quote request</button>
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
    const debris = document.getElementById("cleaningDebris");
    const access = document.getElementById("cleaningAccess");
    const result = document.getElementById("cleaningResult");
    const price = document.getElementById("cleaningPrice");
    const basis = document.getElementById("cleaningBasis");
    const showQuote = document.getElementById("showCleaningQuote");
    const quote = document.getElementById("cleaningQuoteForm");
    const estimateField = quote.elements.namedItem("calculator_estimate");

    function invalidate() {
      size.required = !feet.value;
      result.hidden = true;
      quote.hidden = true;
      estimateField.value = "";
      showQuote.setAttribute("aria-expanded", "false");
    }

    form.addEventListener("input", invalidate);
    form.addEventListener("change", invalidate);
    // Reveal any invalid optional field before the browser moves focus to it.
    form.addEventListener("invalid", function (event) {
      const details = event.target.closest("details");
      if (details) details.open = true;
    }, true);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const measured = feet.value !== "";
      const [shortRun, longRun] = measured
        ? [feet.valueAsNumber, feet.valueAsNumber]
        : homeSizeFeet[size.value];
      const conditions = { stories: stories.value, debris: debris.value, access: access.value };
      const low = getEstimateRange({ ...conditions, linearFeet: shortRun }).low;
      const high = getEstimateRange({ ...conditions, linearFeet: longRun }).high;
      const lengthBasis = measured
        ? feet.value + " ft of gutter"
        : shortRun + "–" + longRun + " ft of gutter";

      price.textContent = formatMoney(low) + "–" + formatMoney(high);
      basis.textContent = (measured ? "Based on " : "Assumes ") + lengthBasis +
        ", " + debris.value + " debris and " + access.value + " access. We confirm your price on site.";
      const sizeLabel = measured ? "entered length" : size.selectedOptions[0].textContent.trim();
      estimateField.value = price.textContent + " (" + sizeLabel + ", " +
        stories.selectedOptions[0].textContent.trim() + "). " + basis.textContent;
      result.hidden = false;
      result.focus({ preventScroll: true });
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    });

    showQuote.addEventListener("click", function () {
      quote.hidden = false;
      showQuote.setAttribute("aria-expanded", "true");
      document.getElementById("cleaningQuoteName").focus();
    });

    invalidate();
    form.hidden = false;
    fallback.hidden = true;
  }

  initCleaningEstimate();
})();
