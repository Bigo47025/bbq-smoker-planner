<div align="center">

![Plan a 12 pound packer brisket at 250°F and work backward from dinner](docs/plan.png)

[![Live](https://img.shields.io/badge/Live_app-GitHub_Pages-e8944a?style=flat-square&labelColor=160e0a)](https://bigo47025.github.io/smoker-planner/)
[![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square&labelColor=160e0a)](LICENSE)

</div>

# BBQ Smoker Planner

Plan a pellet-smoker cook in your browser. Pick a cut, its weight, and the pit temperature, then get a cook-time range, wrap and rest guidance, a start time that works backward from dinner, a pellet estimate, and a wood-flavor pairing. A cook log stays on this device.

**[Open the live app](https://bigo47025.github.io/smoker-planner/)**

## What you can do

- Choose **packer brisket**, **beef plate ribs**, **pork butt**, **spare ribs (3-2-1)**, **baby back ribs (2-2-1)**, **pork tenderloin**, **whole chicken**, **whole turkey**, or a **salmon fillet**
- Set the weight with large buttons and pick **225°F**, **250°F**, or **275°F**
- See a **cook-time range**, typical **wrap and rest** advice, and **target internal temperatures**
- Enter an **eat-at** time and get a **start-by**, typical start, and latest start, plus a checkpoint timeline
- Get a **stall warning** on large roasts (the pause around 150–170°F is normal)
- Estimate **pellet use** as a pounds-per-hour range by temperature (labeled as an estimate)
- See a **wood-flavor pairing** for the cut you picked
- Optionally turn on **browser notifications** while the tab stays open, and keep a **cook log** in local storage

The site works offline after the first visit, and it is built for a phone-sized screen.

## Examples

| Plan a brisket | Timeline from dinner |
| :---: | :---: |
| <img src="docs/plan.png" width="420" alt="Plan view for a 12 pound packer at 250°F"> | <img src="docs/timeline.png" width="420" alt="Backward timeline with start, stall, wrap, pull, and rest"> |

| Cook log | On a phone |
| :---: | :---: |
| <img src="docs/log.png" width="420" alt="Invented sample cook log"> | <img src="docs/mobile.png" width="260" alt="Plan view on a phone-sized screen"> |

## Times, temperatures, and sources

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

## Run it yourself

No build step and no packages.

```bash
git clone https://github.com/Bigo47025/smoker-planner
cd smoker-planner
python3 -m http.server 8000     # then open http://localhost:8000
```

Math tests:

```bash
node tests/test_cook.js
```

## Files

| File | What it is |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | The page |
| `cook.js` | Cut data, time ranges, backward scheduling, and pellet math |
| `sw.js`, `manifest.json` | Offline cache |
| `docs/` | Screenshots used in this README |
| `tests/shots.js` | Headless Chrome script that captures those screenshots |
| `tests/test_cook.js` | Checks the cook-time, pellet, and schedule math in Node |

## License

MIT. See [LICENSE](LICENSE).
