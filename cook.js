(function (root) {
  "use strict";

  // Cook-time bands are estimates drawn from common barbecue rules of
  // thumb (hours per pound on large roasts, and the well-known 3-2-1 /
  // 2-2-1 rib methods). Weather, cooker, thickness, and wrapping all
  // change the clock. Always cook to a thermometer, not the timer.
  //
  // USDA safe minimums are cited from the FSIS safe-temperature chart
  // (https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart).
  // Pit temperature guidance (keep the cooker at 225–300°F) follows
  // USDA / FSIS smoking advice.

  var USDA = {
    roastF: 145,
    roastRestMin: 3,
    groundF: 160,
    poultryF: 165,
    fishF: 145,
    chartUrl: "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart",
    smokeUrl: "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/smoking-meat-and-poultry",
    pressUrl: "https://www.usda.gov/about-usda/news/press-releases/2024/06/27/star-spangled-grilling-and-smoking-food-safety-practices-everyone-needs-know"
  };

  // lbs of pellets burned per hour, as a loose range by pit temp.
  // Real hoppers vary by brand, wind, and how often the lid opens.
  var PELLET_LB_PER_HOUR = {
    225: [0.5, 1.0],
    250: [0.8, 1.5],
    275: [1.0, 2.0]
  };

  var CUTS = {
    brisket: {
      id: "brisket",
      name: "Packer brisket",
      category: "Beef",
      blurb: "A full packer (point and flat). Plan a long cook and a real rest.",
      defaultWeight: 12,
      weightRange: [6, 20],
      step: 0.5,
      hoursPerLb: { 225: [1.5, 2.0], 250: [1.0, 1.5], 275: [0.75, 1.25] },
      stall: true,
      wrapAtF: 165,
      pullF: [195, 205],
      usdaMinF: 145,
      usdaRestMin: 3,
      restHours: [1, 2],
      woods: ["oak", "hickory", "pecan"],
      wrapGuide: "Once the bark is set, often around 165°F internal, wrap in butcher paper or foil to push through the stall. Paper keeps more bark; foil is faster.",
      notes: "Barbecue texture for brisket is well above the USDA minimum. Probe for a butter-soft feel in the thickest part of the flat, usually 195–205°F."
    },
    "beef-ribs": {
      id: "beef-ribs",
      name: "Beef plate ribs",
      category: "Beef",
      blurb: "Short, meaty plate ribs. Time is for a typical 3-bone rack.",
      defaultWeight: 6,
      weightRange: [3, 10],
      step: 0.5,
      hoursFixed: { 225: [8, 10], 250: [6, 8], 275: [5, 7] },
      stall: true,
      wrapAtF: 170,
      pullF: [200, 205],
      usdaMinF: 145,
      usdaRestMin: 3,
      restHours: [0.5, 1],
      woods: ["oak", "hickory", "mesquite"],
      wrapGuide: "Optional. Many cooks go unwrapped the whole way; wrap if the bark is dark enough and the meat is still well below 200°F.",
      notes: "Done when a probe slides in with little resistance, often 200–205°F. USDA minimum for beef roasts is 145°F plus a 3-minute rest."
    },
    "pork-butt": {
      id: "pork-butt",
      name: "Pork butt (Boston butt)",
      category: "Pork",
      blurb: "The classic shoulder roast for pulled pork.",
      defaultWeight: 8,
      weightRange: [4, 12],
      step: 0.5,
      hoursPerLb: { 225: [1.5, 2.0], 250: [1.25, 1.75], 275: [1.0, 1.5] },
      stall: true,
      wrapAtF: 165,
      pullF: [200, 205],
      usdaMinF: 145,
      usdaRestMin: 3,
      restHours: [0.75, 1.5],
      woods: ["apple", "cherry", "hickory", "pecan"],
      wrapGuide: "Wrap around 165°F if you want to move through the stall, or leave it bare for a thicker bark and a longer cook.",
      notes: "For pulling, cook past the USDA roast minimum of 145°F until the meat shreds easily, usually 200–205°F."
    },
    "spare-ribs": {
      id: "spare-ribs",
      name: "Spare ribs (3-2-1)",
      category: "Pork",
      blurb: "A full spare or St. Louis-style rack using the 3-2-1 method, with the segments scaled if you cook hotter than 225°F.",
      defaultWeight: 4,
      weightRange: [2.5, 6],
      step: 0.5,
      hoursFixed: { 225: [5.5, 6.5], 250: [4.5, 5.5], 275: [4, 5] },
      method: "3-2-1",
      methodParts: [3, 2, 1],
      stall: false,
      wrapAtF: null,
      pullF: [195, 203],
      usdaMinF: 145,
      usdaRestMin: 3,
      restHours: [0.25, 0.5],
      woods: ["apple", "cherry", "hickory"],
      wrapGuide: "Classic 3-2-1 at 225°F is about 3 hours bare, 2 hours wrapped, then 1 hour unwrapped to set the sauce. At 250 or 275 those segments shrink in the same 3-2-1 proportions.",
      notes: "Doneness is the bend test as much as a number: the rack should crack on the surface when lifted. USDA minimum for pork is 145°F plus a 3-minute rest."
    },
    "baby-back": {
      id: "baby-back",
      name: "Baby back ribs (2-2-1)",
      category: "Pork",
      blurb: "Smaller loin-back racks. The 2-2-1 method is the usual starting point.",
      defaultWeight: 3,
      weightRange: [2, 5],
      step: 0.5,
      hoursFixed: { 225: [4.5, 5.5], 250: [4, 5], 275: [3.5, 4.5] },
      method: "2-2-1",
      methodParts: [2, 2, 1],
      stall: false,
      wrapAtF: null,
      pullF: [190, 200],
      usdaMinF: 145,
      usdaRestMin: 3,
      restHours: [0.25, 0.5],
      woods: ["apple", "cherry", "pecan"],
      wrapGuide: "2-2-1 at 225°F is about 2 hours bare, 2 hours wrapped, then 1 hour unwrapped. Segments scale in those proportions at higher pit temps.",
      notes: "Baby backs finish faster than spares. Use the bend test and pull before they dry out."
    },
    "pork-tenderloin": {
      id: "pork-tenderloin",
      name: "Pork tenderloin",
      category: "Pork",
      blurb: "A lean, quick smoke. Easy to overcook.",
      defaultWeight: 1.5,
      weightRange: [0.75, 3],
      step: 0.25,
      hoursFixed: { 225: [1.5, 2.25], 250: [1.25, 2], 275: [1, 1.75] },
      stall: false,
      wrapAtF: null,
      pullF: [145, 150],
      usdaMinF: 145,
      usdaRestMin: 3,
      restHours: [0.15, 0.25],
      woods: ["apple", "cherry", "maple"],
      wrapGuide: "No wrap needed. Pull at the USDA minimum of 145°F and rest at least 3 minutes (a little longer keeps the juices in).",
      notes: "Unlike a pork butt, tenderloin is ready at the safety temperature. Going much past 150°F dries it out."
    },
    chicken: {
      id: "chicken",
      name: "Whole chicken",
      category: "Poultry",
      blurb: "A typical 3 to 5 pound bird.",
      defaultWeight: 4,
      weightRange: [2.5, 6],
      step: 0.5,
      hoursPerLb: { 225: [0.9, 1.25], 250: [0.75, 1.0], 275: [0.6, 0.85] },
      stall: false,
      wrapAtF: null,
      pullF: [165, 175],
      usdaMinF: 165,
      usdaRestMin: 0,
      restHours: [0.25, 0.35],
      woods: ["apple", "cherry", "pecan", "alder"],
      wrapGuide: "Usually left unwrapped. Spatchcocking evens out the cook and shortens the time a bit; the ranges here are for a whole, unspatchcocked bird.",
      notes: "USDA minimum for all poultry is 165°F, checked in the thickest breast and the innermost thigh, away from bone. Many cooks take the thigh a little higher, around 175°F, for tender legs."
    },
    turkey: {
      id: "turkey",
      name: "Whole turkey (unstuffed)",
      category: "Poultry",
      blurb: "An unstuffed bird. Thaw it completely before it goes on the smoker.",
      defaultWeight: 14,
      weightRange: [8, 24],
      step: 0.5,
      hoursPerLb: { 225: [0.5, 0.75], 250: [0.4, 0.6], 275: [0.3, 0.5] },
      stall: false,
      wrapAtF: null,
      pullF: [165, 170],
      usdaMinF: 165,
      usdaRestMin: 0,
      restHours: [0.35, 0.75],
      woods: ["apple", "cherry", "pecan", "maple"],
      wrapGuide: "No wrap required. Tent with foil late in the cook if the skin is already dark and the breast is still climbing.",
      notes: "USDA minimum is 165°F in the innermost thigh, the innermost wing, and the thickest breast. Do not stuff the bird for a low-and-slow smoke — the stuffing stays in the danger zone too long. Thaw fully first, as FSIS advises."
    },
    salmon: {
      id: "salmon",
      name: "Salmon fillet",
      category: "Fish",
      blurb: "A typical center-cut fillet. A whole side takes the longer end of the range.",
      defaultWeight: 2,
      weightRange: [0.75, 5],
      step: 0.25,
      hoursFixed: { 225: [0.75, 1.5], 250: [0.6, 1.25], 275: [0.5, 1] },
      stall: false,
      wrapAtF: null,
      pullF: [145, 145],
      usdaMinF: 145,
      usdaRestMin: 0,
      restHours: [0.05, 0.15],
      woods: ["alder", "apple", "cherry"],
      wrapGuide: "No wrap. Smoke on a cedar plank or a well-oiled grate, skin side down.",
      notes: "USDA minimum for fish is 145°F, or until the flesh is no longer translucent and flakes easily. This planner uses the 145°F safety target."
    }
  };

  var WOODS = {
    oak: { name: "Oak", flavor: "Steady and medium. A good all-purpose smoke that does not cover the meat." },
    hickory: { name: "Hickory", flavor: "Strong, bacon-like, and classic on pork and beef. A little goes a long way." },
    mesquite: { name: "Mesquite", flavor: "Bold and earthy. Best in short bursts or mixed with a milder wood so it does not turn bitter." },
    pecan: { name: "Pecan", flavor: "A milder cousin of hickory. Sweet enough for poultry, rich enough for brisket." },
    apple: { name: "Apple", flavor: "Light and fruity. A favorite on pork, chicken, turkey, and fish." },
    cherry: { name: "Cherry", flavor: "Mild and slightly sweet, and it helps the bark take on a deep color." },
    maple: { name: "Maple", flavor: "Gentle sweetness. Nice on poultry, ham, and pork tenderloin." },
    alder: { name: "Alder", flavor: "Delicate and clean. The usual pairing for salmon." }
  };

  function round(n, places) {
    var p = Math.pow(10, places == null ? 2 : places);
    return Math.round(n * p) / p;
  }

  function getCut(id) {
    return CUTS[id] || null;
  }

  function listCuts() {
    return Object.keys(CUTS).map(function (k) { return CUTS[k]; });
  }

  function estimateCook(cutId, weightLbs, pitTemp) {
    var cut = getCut(cutId);
    if (!cut) throw new Error("Unknown cut: " + cutId);
    pitTemp = Number(pitTemp);
    if (!PELLET_LB_PER_HOUR[pitTemp]) throw new Error("Unsupported pit temperature: " + pitTemp);
    weightLbs = Number(weightLbs);
    if (!(weightLbs > 0)) throw new Error("Weight must be greater than 0");

    var minH, maxH;
    if (cut.hoursPerLb) {
      var per = cut.hoursPerLb[pitTemp];
      minH = per[0] * weightLbs;
      maxH = per[1] * weightLbs;
    } else {
      var fixed = cut.hoursFixed[pitTemp];
      minH = fixed[0];
      maxH = fixed[1];
    }
    minH = round(minH, 2);
    maxH = round(maxH, 2);
    var midH = round((minH + maxH) / 2, 2);
    var rest = cut.restHours;
    return {
      cut: cut,
      weightLbs: weightLbs,
      pitTemp: pitTemp,
      minHours: minH,
      maxHours: maxH,
      midHours: midH,
      restMinHours: rest[0],
      restMaxHours: rest[1],
      restMidHours: round((rest[0] + rest[1]) / 2, 2),
      pullF: cut.pullF.slice(),
      usdaMinF: cut.usdaMinF,
      usdaRestMin: cut.usdaRestMin,
      stall: !!cut.stall,
      method: cut.method || null
    };
  }

  function methodSplits(est) {
    var cut = est.cut;
    if (!cut.methodParts) return null;
    var parts = cut.methodParts;
    var sum = parts[0] + parts[1] + parts[2];
    var mid = est.midHours;
    var bare = round(mid * (parts[0] / sum), 2);
    var wrapped = round(mid * (parts[1] / sum), 2);
    var finish = round(mid - bare - wrapped, 2);
    return { method: cut.method, bareHours: bare, wrappedHours: wrapped, finishHours: finish };
  }

  function pelletUsage(pitTemp, hours) {
    var band = PELLET_LB_PER_HOUR[Number(pitTemp)];
    if (!band) throw new Error("Unsupported pit temperature: " + pitTemp);
    hours = Number(hours);
    if (!(hours >= 0)) throw new Error("Hours must be zero or more");
    return {
      lbPerHour: band.slice(),
      minLbs: round(band[0] * hours, 1),
      maxLbs: round(band[1] * hours, 1)
    };
  }

  function pelletRangeForCook(est) {
    var lo = pelletUsage(est.pitTemp, est.minHours);
    var hi = pelletUsage(est.pitTemp, est.maxHours);
    return {
      lbPerHour: PELLET_LB_PER_HOUR[est.pitTemp].slice(),
      minLbs: lo.minLbs,
      maxLbs: hi.maxLbs
    };
  }

  function formatDuration(hours) {
    if (hours == null || isNaN(hours)) return "—";
    var sign = hours < 0 ? "-" : "";
    var totalMin = Math.round(Math.abs(hours) * 60);
    var h = Math.floor(totalMin / 60);
    var m = totalMin % 60;
    if (h === 0) return sign + m + " min";
    if (m === 0) return sign + h + (h === 1 ? " hour" : " hours");
    return sign + h + " hr " + m + " min";
  }

  function formatRange(minH, maxH) {
    return formatDuration(minH) + " to " + formatDuration(maxH);
  }

  function formatClock(date) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return "—";
    var h = date.getHours();
    var m = date.getMinutes();
    var ampm = h >= 12 ? "PM" : "AM";
    var h12 = h % 12;
    if (h12 === 0) h12 = 12;
    var mm = m < 10 ? "0" + m : String(m);
    return h12 + ":" + mm + " " + ampm;
  }

  function formatWhen(date) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return "—";
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[date.getMonth()] + " " + date.getDate() + ", " + formatClock(date);
  }

  function addHours(date, hours) {
    return new Date(date.getTime() + hours * 3600000);
  }

  // Work backward from an eat-at time, or forward from a start time.
  // recommendedStart is the conservative "start by" so the long end of
  // the range plus the long rest still lands on time.
  function planTimes(est, opts) {
    opts = opts || {};
    var eatAt = opts.eatAt instanceof Date && !isNaN(opts.eatAt.getTime()) ? opts.eatAt : null;
    var startAt = opts.startAt instanceof Date && !isNaN(opts.startAt.getTime()) ? opts.startAt : null;
    if (!eatAt && !startAt) startAt = new Date();

    var recStart, typStart, lateStart, eatWindow;
    if (eatAt) {
      recStart = addHours(eatAt, -(est.maxHours + est.restMaxHours));
      typStart = addHours(eatAt, -(est.midHours + est.restMidHours));
      lateStart = addHours(eatAt, -(est.minHours + est.restMinHours));
      eatWindow = { early: addHours(recStart, est.minHours + est.restMinHours), late: eatAt };
    } else {
      recStart = startAt;
      typStart = startAt;
      lateStart = startAt;
      eatWindow = {
        early: addHours(startAt, est.minHours + est.restMinHours),
        late: addHours(startAt, est.maxHours + est.restMaxHours)
      };
    }

    var anchor = eatAt ? recStart : startAt;
    var events = buildEvents(est, anchor);
    return {
      recommendedStart: recStart,
      typicalStart: typStart,
      latestStart: lateStart,
      eatAt: eatAt,
      eatWindow: eatWindow,
      anchoredTo: eatAt ? "eatAt" : "startAt",
      events: events
    };
  }

  function buildEvents(est, start) {
    var events = [];
    var splits = methodSplits(est);
    events.push({
      id: "start",
      at: start,
      kind: "start",
      title: "Start the cook",
      detail: "Preheat the smoker, then put the meat on at " + est.pitTemp + "°F."
    });
    if (splits) {
      var wrapAt = addHours(start, splits.bareHours);
      var unwrapAt = addHours(wrapAt, splits.wrappedHours);
      events.push({
        id: "wrap",
        at: wrapAt,
        kind: "wrap",
        title: "Wrap (" + splits.method + ")",
        detail: "About " + formatDuration(splits.bareHours) + " in. Wrap the rack and return it to the smoker."
      });
      events.push({
        id: "unwrap",
        at: unwrapAt,
        kind: "finish",
        title: "Unwrap and finish",
        detail: "Sauce if you like, then finish unwrapped for about " + formatDuration(splits.finishHours) + "."
      });
    } else if (est.stall) {
      var stallStart = addHours(start, est.midHours * 0.4);
      events.push({
        id: "stall",
        at: stallStart,
        kind: "stall",
        title: "Stall warning",
        detail: "The internal temperature may sit around 150–170°F for a while as the surface dries and evaporative cooling balances the heat. This is normal on large roasts and can last a few hours."
      });
      if (est.cut.wrapAtF) {
        events.push({
          id: "wrap",
          at: addHours(start, est.midHours * 0.5),
          kind: "wrap",
          title: "Wrap if the bark is set",
          detail: "A common wrap point is around " + est.cut.wrapAtF + "°F internal, once the bark looks and feels ready. Wrapping is optional but it helps push through the stall."
        });
      }
    }
    var pullAt = addHours(start, est.midHours);
    var pullLo = est.pullF[0];
    var pullHi = est.pullF[1];
    var pullText = pullLo === pullHi ? pullLo + "°F" : pullLo + "–" + pullHi + "°F";
    events.push({
      id: "pull",
      at: pullAt,
      kind: "pull",
      title: "Check and pull",
      detail: "Start checking a little before this. Target " + pullText + " and a probe-tender feel. USDA safe minimum for this cut is " + est.usdaMinF + "°F."
    });
    var restEnd = addHours(pullAt, est.restMidHours);
    events.push({
      id: "rest",
      at: pullAt,
      kind: "rest",
      title: "Rest",
      detail: (est.usdaRestMin ? "USDA asks for at least " + est.usdaRestMin + " minutes on this kind of roast. " : "") +
        "A typical pit rest for this cut is " + formatRange(est.restMinHours, est.restMaxHours) + ". A dry cooler with towels holds the temperature."
    });
    events.push({
      id: "eat",
      at: restEnd,
      kind: "eat",
      title: "Slice and eat",
      detail: "Rest is done on the mid-range plan. If the cook ran long, the eat window still holds if you started at the recommended time."
    });
    events.sort(function (a, b) {
      var d = a.at.getTime() - b.at.getTime();
      if (d !== 0) return d;
      var order = { start: 0, stall: 1, wrap: 2, finish: 3, pull: 4, rest: 5, eat: 6 };
      return (order[a.kind] || 0) - (order[b.kind] || 0);
    });
    return events;
  }

  function woodsFor(cutId) {
    var cut = getCut(cutId);
    if (!cut) return [];
    return cut.woods.map(function (id) {
      return { id: id, name: WOODS[id].name, flavor: WOODS[id].flavor };
    });
  }

  var api = {
    USDA: USDA,
    PELLET_LB_PER_HOUR: PELLET_LB_PER_HOUR,
    CUTS: CUTS,
    WOODS: WOODS,
    getCut: getCut,
    listCuts: listCuts,
    estimateCook: estimateCook,
    methodSplits: methodSplits,
    pelletUsage: pelletUsage,
    pelletRangeForCook: pelletRangeForCook,
    formatDuration: formatDuration,
    formatRange: formatRange,
    formatClock: formatClock,
    formatWhen: formatWhen,
    addHours: addHours,
    planTimes: planTimes,
    buildEvents: buildEvents,
    woodsFor: woodsFor,
    round: round
  };

  if (typeof module === "object" && module.exports) module.exports = api;
  root.SmokerCook = api;
})(typeof self !== "undefined" ? self : this);
