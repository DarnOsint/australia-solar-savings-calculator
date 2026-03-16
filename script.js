/* ============================================================
   SOLAR CALC AUSTRALIA — script.js
   Real 2025 Australian solar data & calculation engine
   ============================================================ */

'use strict';

/* ── State Data ── */
const STATE_DATA = {
  QLD: {
    name: 'Queensland',
    peakSunHours: 4.8,
    electricityRate: 28,     // c/kWh
    feedInTariff: 8,         // c/kWh
    stcZone: 1.382,
    hint: 'QLD averages 4.8 peak sun hours/day — one of Australia\'s sunniest states.'
  },
  NSW: {
    name: 'New South Wales',
    peakSunHours: 4.6,
    electricityRate: 32,
    feedInTariff: 6,
    stcZone: 1.185,
    hint: 'NSW averages 4.6 peak sun hours/day. Sydney has excellent solar resources.'
  },
  VIC: {
    name: 'Victoria',
    peakSunHours: 4.2,
    electricityRate: 30,
    feedInTariff: 7,         // mid-range of 4–10c
    stcZone: 1.185,
    hint: 'VIC averages 4.2 peak sun hours/day. FiT varies by retailer (typically 4–10c).'
  },
  SA: {
    name: 'South Australia',
    peakSunHours: 5.1,
    electricityRate: 44,     // highest in Australia
    feedInTariff: 5,
    stcZone: 1.185,
    hint: 'SA has the highest electricity rates in Australia (44c/kWh avg) — solar ROI is exceptional.'
  },
  WA: {
    name: 'Western Australia',
    peakSunHours: 5.5,
    electricityRate: 28,
    feedInTariff: 3,
    stcZone: 1.356,
    hint: 'WA gets 5.5 peak sun hours/day. FiT is low (3c) — self-consumption is key to savings.'
  },
  TAS: {
    name: 'Tasmania',
    peakSunHours: 3.8,
    electricityRate: 35,
    feedInTariff: 8,
    stcZone: 0.914,
    hint: 'TAS has lower sun hours (3.8/day) but competitive electricity rates still make solar viable.'
  },
  NT: {
    name: 'Northern Territory',
    peakSunHours: 5.8,
    electricityRate: 26,
    feedInTariff: 0,         // NT has no FiT
    stcZone: null,           // NT is not in the STC scheme
    hint: 'NT has excellent sun (5.8 hrs/day) but no feed-in tariff. NT is not part of the STC scheme.'
  },
  ACT: {
    name: 'Australian Capital Territory',
    peakSunHours: 4.5,
    electricityRate: 22,
    feedInTariff: 0,         // ACT has no standard FiT (competitive market)
    stcZone: 1.185,
    hint: 'ACT has the lowest electricity rates in Australia. No standard FiT — check your retailer.'
  }
};

/* ── STC Constants (2025) ── */
const STC_PRICE           = 39;     // AUD per STC, 2025 market price
const STC_DEEMING_YEARS   = 10;     // Years remaining (scheme ends 2030)
const STC_ADJ_FACTOR      = 1.23;   // Inverter efficiency adjustment per CEC methodology

/* ── Usage Pattern Split ── */
const USAGE_PATTERNS = {
  standard: { self: 0.30, export: 0.70, label: '30% self-consumed, 70% exported' },
  battery:  { self: 0.70, export: 0.30, label: '70% self-consumed, 30% exported' },
  daytime:  { self: 0.50, export: 0.50, label: '50% self-consumed, 50% exported' }
};

/* ── Efficiency / Degradation Factor ── */
const EFFICIENCY_FACTOR = 0.80;

/* ── DOM References ── */
const stateEl        = document.getElementById('state');
const dailyUsageEl   = document.getElementById('daily-usage');
const systemSizeEl   = document.getElementById('system-size');
const sizeDisplayEl  = document.getElementById('system-size-display');
const elecRateEl     = document.getElementById('elec-rate');
const fitEl          = document.getElementById('fit');
const systemCostEl   = document.getElementById('system-cost');
const stateHintEl    = document.getElementById('state-hint');
const rateHintEl     = document.getElementById('rate-hint');
const fitHintEl      = document.getElementById('fit-hint');
const form           = document.getElementById('solar-form');
const resultsPanel   = document.getElementById('results-panel');
const placeholder    = document.getElementById('results-placeholder');
const resultsContent = document.getElementById('results-content');
const recalcBtn      = document.getElementById('recalc-btn');

/* ── Helpers ── */
const fmt = {
  currency: (n) => '$' + Math.round(n).toLocaleString('en-AU'),
  kWh:      (n) => Math.round(n).toLocaleString('en-AU') + ' kWh',
  years:    (n) => n.toFixed(1) + ' yrs',
  kW:       (n) => parseFloat(n).toFixed(1) + ' kW',
  cents:    (n) => n.toFixed(1) + 'c/kWh'
};

function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

/* ── System Size Slider Label ── */
systemSizeEl.addEventListener('input', () => {
  sizeDisplayEl.textContent = parseFloat(systemSizeEl.value).toFixed(1) + ' kW';
});

/* ── State Change — Auto-fill Defaults ── */
stateEl.addEventListener('change', () => {
  const code = stateEl.value;
  if (!code) return;

  const data = STATE_DATA[code];
  if (!data) return;

  elecRateEl.value = data.electricityRate;
  fitEl.value      = data.feedInTariff;

  stateHintEl.textContent = data.hint;

  rateHintEl.textContent =
    `2025 average for ${data.name}: ${data.electricityRate}c/kWh. Adjust to match your bill.`;

  if (data.feedInTariff === 0) {
    fitHintEl.textContent =
      `${data.name} currently has no standard feed-in tariff. Check with your retailer.`;
  } else {
    fitHintEl.textContent =
      `2025 typical FiT for ${data.name}: ${data.feedInTariff}c/kWh. Check your retailer offer.`;
  }
});

/* ── Core Calculation Engine ── */
function calculate(inputs) {
  const {
    state,
    systemKw,
    electricityRate,    // c/kWh
    feedInTariff,       // c/kWh
    systemCost,         // AUD
    usagePattern
  } = inputs;

  const stateData    = STATE_DATA[state];
  const peakSunHrs   = stateData.peakSunHours;
  const pattern      = USAGE_PATTERNS[usagePattern];

  /* Annual Generation */
  const annualGenKwh  = systemKw * peakSunHrs * 365 * EFFICIENCY_FACTOR;

  /* Self-consumption vs Export */
  const selfKwh       = annualGenKwh * pattern.self;
  const exportKwh     = annualGenKwh * pattern.export;

  /* Annual Savings */
  const elecRateDec   = electricityRate / 100;   // convert c to $
  const fitDec        = feedInTariff / 100;

  const offsetSavings = selfKwh * elecRateDec;
  const fitIncome     = exportKwh * fitDec;
  const totalSavings  = offsetSavings + fitIncome;

  /* STC Rebate */
  let stcRebate = 0;
  let stcCount  = 0;
  if (stateData.stcZone !== null) {
    stcCount  = systemKw * STC_ADJ_FACTOR * stateData.stcZone * STC_DEEMING_YEARS;
    stcRebate = stcCount * STC_PRICE;
  }
  const netCost = Math.max(0, systemCost - stcRebate);

  /* Payback */
  const paybackYrs = totalSavings > 0 ? netCost / totalSavings : Infinity;

  /* Long-term projections */
  const savings10yr  = totalSavings * 10;
  const savings25yr  = totalSavings * 25;
  const net25yr      = savings25yr - netCost;

  /* Year-by-year for chart (net cumulative after netCost) */
  const yearlyData = [];
  for (let yr = 1; yr <= 25; yr++) {
    const cumSavings = totalSavings * yr;
    const netCum     = cumSavings - netCost;
    yearlyData.push({ year: yr, net: netCum, gross: cumSavings });
  }

  return {
    peakSunHrs,
    annualGenKwh,
    selfKwh,
    exportKwh,
    offsetSavings,
    fitIncome,
    totalSavings,
    stcCount,
    stcRebate,
    netCost,
    paybackYrs,
    savings10yr,
    savings25yr,
    net25yr,
    yearlyData,
    pattern,
    stateData
  };
}

/* ── Render Results ── */
function renderResults(r, inputs) {
  const { state } = inputs;
  const stateData  = STATE_DATA[state];

  /* State label */
  setEl('results-state-label',
    `${stateData.name} · ${parseFloat(inputs.systemKw).toFixed(1)} kW system · ${r.pattern.label}`
  );

  /* Summary cards */
  setEl('card-annual-gen',    fmt.kWh(r.annualGenKwh));
  setEl('card-annual-savings', fmt.currency(r.totalSavings) + '/yr');
  setEl('card-payback',       r.paybackYrs === Infinity ? 'N/A' : fmt.years(r.paybackYrs));
  setEl('card-25yr',          fmt.currency(r.net25yr));

  /* Detailed breakdown */
  setEl('bd-system-size',     fmt.kW(inputs.systemKw));
  setEl('bd-peak-sun',        r.peakSunHrs.toFixed(1) + ' hrs/day');
  setEl('bd-annual-gen',      fmt.kWh(r.annualGenKwh));
  setEl('bd-self-consumed',   fmt.kWh(r.selfKwh) + ' (' + Math.round(r.pattern.self * 100) + '%)');
  setEl('bd-exported',        fmt.kWh(r.exportKwh) + ' (' + Math.round(r.pattern.export * 100) + '%)');
  setEl('bd-offset-savings',  fmt.currency(r.offsetSavings) + '/yr');
  setEl('bd-fit-income',      fmt.currency(r.fitIncome) + '/yr');
  setEl('bd-total-savings',   fmt.currency(r.totalSavings) + '/yr');
  setEl('bd-system-cost',     fmt.currency(inputs.systemCost));
  setEl('bd-stc-rebate',      stateData.stcZone ? '−' + fmt.currency(r.stcRebate) : 'N/A (NT not eligible)');
  setEl('bd-net-cost',        fmt.currency(r.netCost));
  setEl('bd-payback',         r.paybackYrs === Infinity ? 'N/A' : fmt.years(r.paybackYrs));
  setEl('bd-10yr',            fmt.currency(r.savings10yr));
  setEl('bd-25yr-gross',      fmt.currency(r.savings25yr));
  setEl('bd-25yr-net',        fmt.currency(r.net25yr));

  /* STC info box */
  const stcInfoEl = document.getElementById('stc-info-text');
  if (stcInfoEl) {
    if (stateData.stcZone) {
      stcInfoEl.textContent =
        `Estimated ${Math.round(r.stcCount)} STCs × $${STC_PRICE} = ${fmt.currency(r.stcRebate)} rebate. ` +
        `This uses the 2025 deeming period of ${STC_DEEMING_YEARS} years, the ${stateData.name} zone ` +
        `rating of ${stateData.stcZone}, and an STC price of ~$${STC_PRICE}. ` +
        `Installers typically apply this as an upfront point-of-sale discount.`;
    } else {
      stcInfoEl.textContent =
        'The Northern Territory is not part of the federal Small-scale Renewable Energy Scheme (SRES). ' +
        'NT solar installations are not eligible for STC rebates.';
    }
  }

  /* Render chart */
  renderChart(r.yearlyData, r.paybackYrs);
}

/* ── Chart Renderer ── */
function renderChart(yearlyData, paybackYrs) {
  const barsEl  = document.getElementById('chart-bars');
  const xAxisEl = document.getElementById('chart-x-axis');

  if (!barsEl || !xAxisEl) return;

  barsEl.innerHTML  = '';
  xAxisEl.innerHTML = '';

  /* Find min and max net values for scaling */
  const values    = yearlyData.map(d => d.net);
  const maxVal    = Math.max(...values);
  const minVal    = Math.min(...values);
  const totalSpan = maxVal - minVal;

  if (totalSpan === 0) return;

  /* Chart height in px */
  const chartH    = 160;
  /* Proportion of chart for positive and negative zones */
  const negSpan   = Math.max(0, Math.abs(minVal));
  const posSpan   = Math.max(0, maxVal);
  const fullSpan  = negSpan + posSpan;

  const negH      = fullSpan > 0 ? (negSpan / fullSpan) * chartH : 0;
  const posH      = fullSpan > 0 ? (posSpan / fullSpan) * chartH : chartH;

  /* Zero line */
  const zeroLine = document.createElement('div');
  zeroLine.className = 'chart-zero-line';
  barsEl.parentNode.insertBefore(zeroLine, barsEl.nextSibling);

  yearlyData.forEach((d, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'chart-bar-wrap';

    const bar = document.createElement('div');
    bar.style.animationDelay = (i * 0.025) + 's';

    const tip = document.createElement('div');
    tip.className = 'tooltip';

    if (d.net < 0) {
      /* Negative — extends downward from zero line */
      const h = Math.round((Math.abs(d.net) / fullSpan) * chartH);
      bar.className  = 'chart-bar negative';
      bar.style.height = Math.max(2, h) + 'px';
      bar.style.marginTop = posH + 'px';
      tip.textContent = `Yr ${d.year}: −${Math.round(Math.abs(d.net)).toLocaleString('en-AU')}`;
      tip.style.color = '#ef4444';
    } else {
      /* Positive — extends upward from zero line */
      const h = Math.round((d.net / fullSpan) * chartH);
      bar.className  = 'chart-bar positive';
      bar.style.height = Math.max(2, h) + 'px';
      bar.style.marginTop = (posH - Math.max(2, h)) + 'px';
      tip.textContent = `Yr ${d.year}: +$${Math.round(d.net).toLocaleString('en-AU')}`;
      tip.style.color = '#f59e0b';
    }

    wrap.appendChild(bar);
    wrap.appendChild(tip);
    barsEl.appendChild(wrap);

    /* X-axis label — show every 5 years and year 1 */
    const xLabel = document.createElement('div');
    xLabel.className = 'chart-x-label';
    xLabel.textContent = (d.year === 1 || d.year % 5 === 0) ? 'Yr ' + d.year : '';
    xAxisEl.appendChild(xLabel);
  });
}

/* ── Form Submit ── */
form.addEventListener('submit', (e) => {
  e.preventDefault();

  /* Read inputs */
  const state        = stateEl.value;
  const systemKw     = parseFloat(systemSizeEl.value);
  const electricityRate = parseFloat(elecRateEl.value);
  const feedInTariff = parseFloat(fitEl.value) || 0;
  const systemCost   = parseFloat(systemCostEl.value);
  const usagePattern = document.querySelector('input[name="usage-pattern"]:checked')?.value || 'standard';

  /* Validate */
  if (!state) {
    stateEl.focus();
    stateEl.style.borderColor = '#ef4444';
    setTimeout(() => { stateEl.style.borderColor = ''; }, 2000);
    return;
  }

  if (!systemKw || !electricityRate || !systemCost) {
    return;
  }

  const inputs = { state, systemKw, electricityRate, feedInTariff, systemCost, usagePattern };

  /* Calculate */
  const result = calculate(inputs);

  /* Show results */
  placeholder.hidden    = true;
  resultsContent.hidden = false;
  renderResults(result, inputs);

  /* Scroll to results on mobile */
  if (window.innerWidth < 900) {
    resultsContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

/* ── Recalculate Button ── */
recalcBtn.addEventListener('click', () => {
  resultsContent.hidden = true;
  placeholder.hidden    = false;

  if (window.innerWidth < 900) {
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

/* ── Pre-select QLD on load for demo ── */
(function initDefaults() {
  stateEl.value = 'NSW';
  stateEl.dispatchEvent(new Event('change'));
})();
