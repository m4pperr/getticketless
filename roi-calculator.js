/* GetTicketless — ROI & sizing engine.
 * Plain-JS port of the spec in the technical brief (src/lib/roi-calculator.ts, section 4).
 * Same constants and formulas; input validation replaces the Zod schema.
 * Works in the browser (window.GTRoi) and in Node (require).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.GTRoi = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var CHANNELS = ["email", "chat", "voice", "social"];

  /* Fully loaded monthly cost of one in-house agent, by client region (EUR). */
  var IN_HOUSE_MONTHLY_COST_BY_REGION = { FR: 3800, UK: 3600, EU_OTHER: 4200, US_CA: 4100 };

  var COVERAGE_MULTIPLIER = { business_5_7: 1.0, extended_7_7: 1.1, "24_7": 1.2 };

  var PRODUCTIVE_HOURS_PER_FTE = 140;
  var VOICE_FACTOR = 1.15;
  var UNIT_RATE_EUR = 1450;            // per seat per month
  var UNIT_RATE_VOLUME_EUR = 1320;     // from VOLUME_THRESHOLD_FTE seats
  var VOLUME_THRESHOLD_FTE = 10;
  var AI_ADDON_EUR_PER_BLOCK = 190;    // per started block of AI_BLOCK_TICKETS monthly tickets
  var AI_BLOCK_TICKETS = 5000;

  var DEFAULTS = { locale: "fr", avgHandlingMinutes: 7, aiDeflectionPct: 20 };

  function fail(field, msg) { throw new RangeError("RoiInput." + field + ": " + msg); }
  function num(v, field, min, max) {
    if (typeof v !== "number" || !isFinite(v)) fail(field, "expected a number");
    if (v < min || v > max) fail(field, "must be between " + min + " and " + max);
    return v;
  }

  function parseInput(raw) {
    raw = raw || {};
    var input = {
      locale: raw.locale === undefined ? DEFAULTS.locale : raw.locale,
      monthlyTickets: raw.monthlyTickets,
      channels: raw.channels,
      coverage: raw.coverage,
      clientRegion: raw.clientRegion,
      avgHandlingMinutes: raw.avgHandlingMinutes === undefined ? DEFAULTS.avgHandlingMinutes : raw.avgHandlingMinutes,
      aiDeflectionPct: raw.aiDeflectionPct === undefined ? DEFAULTS.aiDeflectionPct : raw.aiDeflectionPct,
    };
    if (input.locale !== "fr" && input.locale !== "en") fail("locale", "must be fr or en");
    num(input.monthlyTickets, "monthlyTickets", 100, 500000);
    if (Math.floor(input.monthlyTickets) !== input.monthlyTickets) fail("monthlyTickets", "must be an integer");
    if (!Array.isArray(input.channels) || input.channels.length < 1) fail("channels", "at least one channel is required");
    input.channels.forEach(function (c) { if (CHANNELS.indexOf(c) === -1) fail("channels", "unknown channel " + c); });
    if (!(input.coverage in COVERAGE_MULTIPLIER)) fail("coverage", "unknown coverage mode");
    if (!(input.clientRegion in IN_HOUSE_MONTHLY_COST_BY_REGION)) fail("clientRegion", "unknown region");
    num(input.avgHandlingMinutes, "avgHandlingMinutes", 2, 45);
    num(input.aiDeflectionPct, "aiDeflectionPct", 0, 60);
    return input;
  }

  function calculateRoi(rawInput) {
    var input = parseInput(rawInput);

    // 1. Tickets left after AI deflection
    var netMonthlyTickets = Math.round(input.monthlyTickets * (1 - input.aiDeflectionPct / 100));

    // 2. Hours required (+15% when the voice channel is active)
    var voiceFactor = input.channels.indexOf("voice") !== -1 ? VOICE_FACTOR : 1.0;
    var totalHoursRequired = ((netMonthlyTickets * input.avgHandlingMinutes) / 60) * voiceFactor;

    // 3. FTE with coverage multiplier, rounded up to the next 0.5
    var rawFte = (totalHoursRequired / PRODUCTIVE_HOURS_PER_FTE) * COVERAGE_MULTIPLIER[input.coverage];
    var requiredFte = Math.max(1, Math.ceil(rawFte * 2) / 2);

    // 4. Compared monthly costs
    var inHouseMonthlyCostEur = Math.round(requiredFte * IN_HOUSE_MONTHLY_COST_BY_REGION[input.clientRegion]);
    var unitRateEur = requiredFte >= VOLUME_THRESHOLD_FTE ? UNIT_RATE_VOLUME_EUR : UNIT_RATE_EUR;
    var aiAddOnEur = input.aiDeflectionPct > 0
      ? Math.ceil(input.monthlyTickets / AI_BLOCK_TICKETS) * AI_ADDON_EUR_PER_BLOCK
      : 0;
    var ticketlessMonthlyCostEur = Math.round(requiredFte * unitRateEur + aiAddOnEur);

    // 5. Savings & launch lead time
    var monthlySavingsEur = Math.max(0, inHouseMonthlyCostEur - ticketlessMonthlyCostEur);
    var annualSavingsEur = monthlySavingsEur * 12;
    var savingsPercentage = inHouseMonthlyCostEur > 0
      ? Math.round((monthlySavingsEur / inHouseMonthlyCostEur) * 100)
      : 0;
    var estimatedLaunchWeeks = requiredFte <= 5 ? 3 : requiredFte <= 12 ? 4 : 6;

    return {
      netMonthlyTickets: netMonthlyTickets,
      requiredFte: requiredFte,
      inHouseMonthlyCostEur: inHouseMonthlyCostEur,
      ticketlessMonthlyCostEur: ticketlessMonthlyCostEur,
      monthlySavingsEur: monthlySavingsEur,
      annualSavingsEur: annualSavingsEur,
      savingsPercentage: savingsPercentage,
      estimatedLaunchWeeks: estimatedLaunchWeeks,
    };
  }

  return { calculateRoi: calculateRoi, parseInput: parseInput };
});
