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
      <div id="homeInputs">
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

      <p class="calc-privacy">No contact details needed to see your range.</p>
      </div>
      <div id="cleaningResult" tabindex="-1" role="region" aria-labelledby="cleaningResultTitle" hidden>
        <div class="calc-line" id="homeReview">
          <strong id="homeSummary"></strong>
          <button type="button" class="calc-edit" id="editHome" aria-label="Edit home size and stories">Edit</button>
        </div>
        <div class="calc-total">
          <h3 id="cleaningResultTitle">Your estimated range</h3>
          <p id="cleaningPrice" aria-live="polite" aria-atomic="true"></p>
          <p id="cleaningBasis"></p>
        </div>
        <button type="button" id="adjustLength" aria-controls="lengthControls" aria-expanded="false">Adjust by gutter length</button>
        <div id="lengthControls" hidden>
          <div class="calc-line">
            <label for="cleaningFeet">Gutter length</label>
            <button type="button" class="calc-edit" id="useHomeSize">Use home size</button>
          </div>
          <div class="calc-line">
            <button type="button" id="feetMinus" aria-label="Subtract one foot">−</button>
            <div class="calc-input">
              <input type="number" id="cleaningFeet" min="50" max="500" step="any" inputmode="decimal" placeholder="50–500" aria-label="Gutter length in linear feet" aria-describedby="cleaningFeetError">
              <span aria-hidden="true">ft</span>
            </div>
            <button type="button" id="feetPlus" aria-label="Add one foot">+</button>
          </div>
          <span id="cleaningFeetError" hidden>Enter 50–500 ft, or leave this blank to use your home size.</span>
          <input type="range" id="feetSlider" min="50" max="500" step="1" aria-label="Adjust gutter length in feet">
          <div class="calc-line calc-ticks" aria-hidden="true"><span>50 ft</span><span>500 ft</span></div>
        </div>
        <details class="cleaning-options cleaning-roof-details">
          <summary><span>Refine my estimate<small>Roof, ladder access &amp; debris</small></span></summary>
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
          </div>
        </details>
        <button type="button" id="showCleaningQuote" class="btn btn-primary" aria-expanded="false" aria-controls="cleaningQuoteForm">Request my free on-site estimate</button>
        <p class="cleaning-reassurance">We’ll confirm the price with you before any work begins.</p>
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
      <div id="cleaningQuoteRange" class="calc-line">
        <div><span id="cleaningQuoteBasis"></span><strong id="cleaningQuotePrice"></strong></div>
        <button type="button" id="editEstimate" class="calc-edit">Edit details</button>
      </div>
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
      <button type="submit" class="btn btn-primary" aria-describedby="cleaningQuoteRange">Send estimate request</button>
      <p class="cleaning-reassurance">We’ll confirm the price with you before any work begins.</p>
      <div id="cleaningQuoteStatus" class="form-message" role="status"></div>
    </form>`;

  function initCleaningEstimate() {
    const fallback = document.getElementById("cleaningEstimateFallback");
    if (!fallback) return;
    fallback.insertAdjacentHTML("afterend", calculatorForms);

    const by = id => document.getElementById(id);
    const section = by("calculator"), form = by("cleaningEstimateForm"), quote = by("cleaningQuoteForm");
    const size = by("homeSize"), stories = by("cleaningStories"), feet = by("cleaningFeet");
    const debris = by("cleaningDebris"), access = by("cleaningAccess"), roof = form.elements.namedItem("cleaningRoof");
    const result = by("cleaningResult"), price = by("cleaningPrice"), basis = by("cleaningBasis");
    const slider = by("feetSlider"), adjust = by("adjustLength"), controls = by("lengthControls");
    const request = by("showCleaningQuote"), quotePrice = by("cleaningQuotePrice");
    const estimate = quote.elements.namedItem("calculator_estimate");
    const lowLimit = CALCULATOR_MIN_LINEAR_FEET, highLimit = CALCULATOR_MAX_LINEAR_FEET;
    const clamp = n => Math.max(lowLimit, Math.min(highLimit, n));
    const validHome = () => !!(size.value && stories.value);
    const hasLength = () => feet.value !== "" || !feet.validity.valid;
    const chosen = select => select.selectedOptions[0].label;
    const focus = node => node.focus({ preventScroll:true });
    const card = form.parentNode;
    function reveal(node) {
      focus(node);
      const top = (by("header")?.getBoundingClientRect().bottom || 0) + 12;
      const rect = card.getBoundingClientRect();
      const start = section.getBoundingClientRect().top;
      const y = rect.bottom - start < innerHeight - top ? start : rect.top;
      if (y < top || rect.bottom > innerHeight - 8)
        window.scrollBy({top:y - top, behavior:"instant"});
    }
    function homeInputs(edit) {
      by("homeInputs").hidden = !edit;
      by("homeReview").hidden = edit;
      by("showCleaningRange").textContent = edit && !result.hidden ? "Done" : "Show my price range";
    }
    function measuredMode(active) {
      adjust.hidden = active;
      adjust.setAttribute("aria-expanded", String(active));
      controls.hidden = !active;
      section.classList.toggle("calc-measuring", active);
      section.querySelector(".calc-short").hidden = !active;
    }
    let dragStart = null;
    slider.addEventListener("pointerdown", () => { dragStart = price.textContent; });
    for (const type of ["pointerup","pointercancel","blur"]) {
      slider.addEventListener(type, () => { dragStart = null; });
    }
    feet.addEventListener("invalid", () => {
      if (result.hidden && validHome()) openResult();
      else if (controls.hidden) measuredMode(true);
    });
    function refresh(event) {
      if (result.hidden) return;
      by("cleaningAccessLabel").textContent = chosen(access);
      const valid = feet.validity.valid;
      const measured = valid && feet.value !== "";
      const length = measured ? feet.valueAsNumber : CALCULATOR_TYPICAL_LINEAR_FEET;
      if (hasLength() && controls.hidden) measuredMode(true);
      feet.setAttribute("aria-invalid", String(!valid));
      by("cleaningFeetError").hidden = valid;
      by("feetMinus").disabled = !valid || !measured || length <= lowLimit;
      by("feetPlus").disabled = !valid || !measured || length >= highLimit;
      // The drag control works in whole feet. A typed fraction remains exact until a drag.
      slider.value = String(Math.round(length));
      slider.style.setProperty("--position", ((+slider.value - lowLimit) / (highLimit - lowLimit) * 100) + "%");
      slider.classList.toggle("calc-unset", !measured);
      slider.setAttribute("aria-valuetext", measured ? feet.value + " feet" : "No measured length. Slide to set feet.");
      request.disabled = !valid || !validHome();
      if (request.disabled) {
        price.textContent = valid ? "Choose a home size and story count" : "Check your gutter length";
        price.classList.add("calc-error");
        quotePrice.textContent = basis.textContent = by("cleaningQuoteBasis").textContent = estimate.value = "";
        return;
      }
      price.classList.remove("calc-error");
      const [shortRun,longRun] = measured ? [length,length] : homeSizeFeet[size.value];
      const conditions = { stories:stories.value, debris:debris.value, access:access.value, roof:roof.value };
      const low = getEstimateRange({...conditions,linearFeet:shortRun}).low;
      const high = getEstimateRange({...conditions,linearFeet:longRun}).high;
      const range = formatMoney(low) + "–" + formatMoney(high);
      const lengthBasis = measured ? "Based on " + feet.value + " ft of gutter."
        : "Assumes " + shortRun + "–" + longRun + " ft of gutter.";
      const reference = event && event.target === slider && dragStart !== null ? dragStart : price.textContent;
      const unchanged = event && measured && reference === range &&
        (event.target === feet || event.target === slider || event.target === by("feetMinus") || event.target === by("feetPlus"));
      // Ignore duplicate native change events after input. Never count a crossed tier as unchanged.
      if (range !== price.textContent) price.textContent = range;
      if (!event || event.type !== "change" || (event.target !== slider && event.target !== feet) || basis.dataset.last !== feet.value) {
        basis.textContent = !measured ? "Based on your home size" :
          unchanged ? feet.value + " ft · Same price range" : lengthBasis;
        basis.dataset.last = feet.value;
      }
      by("homeSummary").textContent = chosen(size) + " · " + chosen(stories);
      by("cleaningQuoteBasis").textContent = "Gutter cleaning · " + (measured ? feet.value + " ft" : chosen(stories));
      quotePrice.textContent = range;
      const roofLabel = roofChoices.find(([value]) => value === roof.value)[1];
      estimate.value = range + ". " + chosen(size) + ", " + chosen(stories) + ". " + lengthBasis +
        " Roof: " + roofLabel + ". Ladder space: " + chosen(access) + ". Debris: " + chosen(debris) + ".";
    }
    function openResult() {
      result.hidden = false;
      homeInputs(false);
      refresh();
    }
    function editQuote() {
      quote.hidden = true;
      form.hidden = false;
      request.setAttribute("aria-expanded","false");
      refresh();
      if (!validHome()) homeInputs(true);
      reveal(result);
    }
    function change(event) {
      if (event.target === slider) feet.value = slider.value;
      refresh(event);
    }
    form.addEventListener("input",change);
    form.addEventListener("change",change);
    form.addEventListener("submit",event => {
      event.preventDefault();
      // Enter on a length is a completed edit, never an estimate submission.
      openResult();
      reveal(result);
    });
    by("editHome").addEventListener("click",() => {
      homeInputs(true);
      reveal(size);
    });
    adjust.addEventListener("click",() => {
      measuredMode(true);
      refresh();
      reveal(feet);
    });
    by("useHomeSize").addEventListener("click",() => {
      feet.value = "";
      measuredMode(false);
      refresh();
      reveal(adjust);
    });
    for (const [id, amount] of [["feetMinus",-1],["feetPlus",1]]) {
      by(id).addEventListener("click",event => {
        if (!feet.value || !feet.validity.valid) return;
        feet.value = String(clamp(+(feet.valueAsNumber + amount).toFixed(10)));
        refresh(event);
      });
    }
    // After editing a filled draft, Send can occupy the spot just tapped.
    // Match the pointer position and timing, leaving keyboard activation alone.
    let openedBy = null;
    quote.querySelector('button[type="submit"]').addEventListener("click", event => {
      if (!openedBy || !event.detail) return;
      const elapsed = event.timeStamp - openedBy.time;
      if (elapsed >= 0 && elapsed < 800 &&
          Math.hypot(event.clientX - openedBy.x, event.clientY - openedBy.y) <= 22) {
        event.preventDefault();
      }
    });
    request.addEventListener("click",event => {
      refresh();
      if (request.disabled) return;
      openedBy = event.detail ? { time:event.timeStamp, x:event.clientX, y:event.clientY } : null;
      form.hidden = true;
      quote.hidden = false;
      request.setAttribute("aria-expanded","true");
      reveal(by("cleaningQuoteTitle"));
    });
    by("editEstimate").addEventListener("click",editQuote);
    quote.addEventListener("submit",event => {
      refresh();
      if (estimate.value) return;
      event.preventDefault();
      editQuote();
      form.reportValidity();
    });
    window.addEventListener("pageshow",() => requestAnimationFrame(() => {
      if (!result.hidden) {
        refresh();
        if (!quote.hidden && !estimate.value) editQuote();
      } else if (validHome() && (hasLength() || access.value !== "unknown" ||
          debris.value !== "medium" || roof.value !== "unknown")) openResult();
    }));
    form.hidden = false;
    fallback.hidden = true;
    // The homepage already schedules the headline cue. Observe once on the service page.
    if (!section.classList.contains("cleaning-calculator-home") && window.IntersectionObserver) {
      const title = by("cleaningCalculatorTitle");
      const cue = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) {
          cue.disconnect();
          title.classList.add("cf-arrive");
        }
      }, {threshold:0.7});
      cue.observe(title);
    }
  }

  // The cost calculator page's price table reads the same model, so a price
  // change here reaches it too. Typical debris, roof and access not stated.
  window.cleanflowTypicalRange = (size, stories) => {
    const [shortRun, longRun] = homeSizeFeet[size];
    const at = linearFeet => getEstimateRange({ stories, linearFeet, debris:"medium", access:"unknown", roof:"unknown" });
    return formatMoney(at(shortRun).low) + "–" + formatMoney(at(longRun).high);
  };

  initCleaningEstimate();
})();
