<div align="center">

<a href="https://bigo47025.github.io/bbq-smoker-planner/"><img src="docs/hero.png" alt="BBQ Smoker Planner screenshot" width="100%"></a>

# BBQ Smoker Planner

**Pick a cut and a dinner time; it works backward to when the cook should start.**

<a href="https://bigo47025.github.io/bbq-smoker-planner/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-open-e8944a?style=for-the-badge&logo=githubpages&logoColor=white"></a>
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
<img alt="PWA" src="https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-3fb950?style=for-the-badge"></a>

### [Open the live app →](https://bigo47025.github.io/bbq-smoker-planner/)

</div>

Plan a pellet-smoker cook in your browser. Pick a cut, its weight, and the pit temperature, then get a cook-time range, wrap and rest guidance, a start time that works backward from dinner, a pellet estimate, and a wood-flavor pairing. A cook log stays on this device.

## Features

- Choose **packer brisket**, **beef plate ribs**, **pork butt**, **spare ribs (3-2-1)**, **baby back ribs (2-2-1)**, **pork tenderloin**, **whole chicken**, **whole turkey**, or a **salmon fillet**
- Set the weight with large buttons and pick **225°F**, **250°F**, or **275°F**
- See a **cook-time range**, typical **wrap and rest** advice, and **target internal temperatures**
- Enter an **eat-at** time and get a **start-by**, typical start, and latest start, plus a checkpoint timeline
- Get a **stall warning** on large roasts (the pause around 150–170°F is normal)
- Estimate **pellet use** as a pounds-per-hour range by temperature (labeled as an estimate)
- See a **wood-flavor pairing** for the cut you picked
- Optionally turn on **browser notifications** while the tab stays open, and keep a **cook log** in local storage

The site works offline after the first visit, and it is built for a phone-sized screen.

## Screenshots

| Plan a brisket | Timeline from dinner |
| :---: | :---: |
| <img src="docs/screenshots/plan.png" width="420" alt="Plan view for a 12 pound packer at 250°F"> | <img src="docs/screenshots/timeline.png" width="420" alt="Backward timeline with start, stall, wrap, pull, and rest"> |

| Cook log | On a phone |
| :---: | :---: |
| <img src="docs/screenshots/log.png" width="420" alt="Invented sample cook log"> | <img src="docs/screenshots/mobile.png" width="260" alt="Plan view on a phone-sized screen"> |

## How it works

### Times, temperatures, and sources

Cook times are **estimates**, not a guarantee. They follow common barbecue rules of thumb: hours per pound on large roasts, and the well-known 3-2-1 / 2-2-1 rib methods, with those segments scaled if you cook hotter than 225°F. Weather, the cooker, thickness, and whether you wrap all change the clock. Always cook to a thermometer, not the timer.

Safe minimum internal temperatures are the USDA / FSIS figures:

- Beef and pork roasts: **145°F**, then rest at least **3 minutes**
- All poultry: **165°F**
- Fish: **145°F**

Barbecue texture on a brisket or pork butt is usually much higher than the safety minimum (often 195–205°F) so the meat will probe tender. The planner shows both numbers.

USDA and FSIS also advise keeping a smoker between **225°F and 300°F** and thawing meat fully before a low-and-slow cook.

- [FSIS safe minimum internal temperature chart](https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart)
- [FSIS: Smoking Meat and Poultry](https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/smoking-meat-and-poultry)
- [USDA food-safety release on grilling and smoking](https://www.usda.gov/about-usda/news/press-releases/2024/06/27/star-spangled-grilling-and-smoking-food-safety-practices-everyone-needs-know)
- [FoodSafety.gov temperature chart](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures)

Pellet burn rates are a planning range (about 0.5–1 lb/hour at 225°F, 0.8–1.5 at 250°F, and 1–2 at 275°F). Real hoppers vary by brand, wind, and how often the lid opens, so keep a little extra on hand.

This is an unofficial planner, not a USDA tool.

## Privacy

Cook logs stay in this browser's local storage. There is no account and no server. Sample log entries are invented.

## Tech

- JavaScript
- PWA
- No build step, no framework, no server: static files on GitHub Pages

## Run locally

```sh
git clone https://github.com/Bigo47025/bbq-smoker-planner.git
cd bbq-smoker-planner
```

No build step and no packages.

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

Math tests:

```bash
node tests/test_cook.js
```

## Project structure

```text
bbq-smoker-planner/
├── assets/
│   ├── css/  # styles
│   │   └── styles.css  # The page
│   ├── img/  # icons and images
│   │   └── icon.svg
│   └── js/  # app code
│       ├── app.js  # The page
│       └── cook.js  # Cut data, time ranges, backward scheduling, and pellet math
├── docs/  # Screenshots used in this README
│   ├── screenshots/  # screenshots used in this README
│   │   ├── log.png
│   │   ├── mobile.png
│   │   ├── plan.png
│   │   └── timeline.png
│   ├── hero.png  # README hero image
│   └── social-preview.png  # 1280×640 link preview image
├── tests/  # automated tests
│   ├── shots.js  # Headless Chrome script that captures those screenshots
│   └── test_cook.js  # Checks the cook-time, pellet, and schedule math in Node
├── index.html  # the page (GitHub Pages serves it from the repo root)
├── LICENSE  # MIT
├── manifest.json  # Offline cache
├── README.md
└── sw.js  # Offline cache
```

## License

Released under the [MIT License](LICENSE).

MIT. See [LICENSE](LICENSE).
