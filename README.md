## 💖 Support This Free Tool — Donate to Keep It Running!
This tool is 100% free. If it saved you time or money, please consider a small donation:
- **Bitcoin (BTC):** `bc1pzwa89e05x3ym25729tdduc0t77ktpe2xf24mwlw6ryamx3dz6v9q478eul`
- **Solana (SOL):** `DScse4Skd1JpW3sc7RrdMeJdZVkUpXw6X98B28Uv9Gmp`

Your support keeps this project free for everyone. Thank you! 🙏

---

# Solar Panel Calculator Australia 2025 | Savings and Payback Period Tool

A free, accurate, and easy-to-use solar savings calculator built specifically for Australian households and small businesses. Instantly estimate your annual solar generation, bill savings, feed-in tariff income, STC rebate, and full payback period — all using real 2025 Australian data.

Or simply visit: **https://DarnOsint.github.io/australia-solar-savings-calculator**

---

## Features

- **State-specific peak sun hours** — Uses real 2025 average daily solar irradiance data for QLD, NSW, VIC, SA, WA, TAS, NT, and ACT
- **Accurate annual generation estimate** — System size × peak sun hours × 365 × 0.8 efficiency/degradation factor
- **Self-consumption vs export split** — 30% self-consumed, 70% exported (typical Australian household without battery)
- **Bill savings calculator** — Offset savings (self-consumed kWh × electricity rate) + FiT income (exported kWh × feed-in tariff)
- **STC rebate estimator** — Uses 2025 deeming period (10 years to 2030), zone ratings, and current STC price of ~$39
- **Payback period** — Real payback in years based on your actual system cost and savings
- **10-year and 25-year savings projections** — See the long-term financial picture
- **Interactive 25-year savings chart** — Visual bar chart showing cumulative savings over the system lifetime
- **Pre-filled 2025 defaults** — Electricity rates and feed-in tariffs pre-populated per state for quick estimates
- **Mobile-first responsive design** — Works perfectly on phones, tablets, and desktops
- **Dark theme with solar amber accents** — Easy on the eyes, looks great anywhere
- **No login, no signup, no data collection** — Runs entirely in your browser

---

## 2025 Australian Solar Data Used

| State | Peak Sun Hours | Electricity Rate | Feed-in Tariff | STC Zone |
|-------|---------------|-----------------|----------------|----------|
| QLD   | 4.8 hrs/day   | 28 c/kWh        | 8 c/kWh        | 1.382    |
| NSW   | 4.6 hrs/day   | 32 c/kWh        | 6 c/kWh        | 1.185    |
| VIC   | 4.2 hrs/day   | 30 c/kWh        | 7 c/kWh        | 1.185    |
| SA    | 5.1 hrs/day   | 44 c/kWh        | 5 c/kWh        | 1.185    |
| WA    | 5.5 hrs/day   | 28 c/kWh        | 3 c/kWh        | 1.356    |
| TAS   | 3.8 hrs/day   | 35 c/kWh        | 8 c/kWh        | 0.914    |
| NT    | 5.8 hrs/day   | 26 c/kWh        | 0 c/kWh        | —        |
| ACT   | 4.5 hrs/day   | 22 c/kWh        | 0 c/kWh        | 1.185    |

---

## Install & Run Locally

No build tools, no npm, no dependencies — it's plain HTML, CSS, and JavaScript.

```bash
git clone https://github.com/DarnOsint/australia-solar-savings-calculator.git
cd australia-solar-savings-calculator
open index.html
```

Or with a local server:

```bash
python3 -m http.server 8080
# Then visit http://localhost:8080
```

---

## File Structure

```
australia-solar-savings-calculator/
├── index.html      # Main app — all UI and layout
├── style.css       # Dark theme, amber accents, responsive grid
├── script.js       # All calculations, state data, chart rendering
├── README.md       # This file
├── LICENSE         # MIT License
└── .gitignore      # Standard web project ignores
```

---

## How the Calculations Work

**Annual Generation (kWh)**
```
Annual kWh = System Size (kW) × Peak Sun Hours × 365 × 0.8
```

**Self-Consumption Split**
```
Self-consumed = Annual kWh × 30%
Exported      = Annual kWh × 70%
```

**Annual Savings**
```
Savings = (Self-consumed × Electricity Rate) + (Exported × Feed-in Tariff)
```

**STC Rebate**
```
Rebate = System kW × 1.23 × Zone Rating × 10 years × $39 per STC
```

**Payback Period**
```
Payback = (System Cost − STC Rebate) / Annual Savings
```

---

## License

MIT License — Copyright (c) 2025 DarnOsint. See [LICENSE](LICENSE) for full text.

Free to use, fork, and modify. Attribution appreciated but not required.
