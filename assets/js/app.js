(function () {
  "use strict";

  var C = window.SmokerCook;
  var KEY_LOG = "smoker-planner:v1:log";
  var KEY_ACTIVE = "smoker-planner:v1:active";
  var KEY_PREFS = "smoker-planner:v1:prefs";

  var SAMPLE_LOG = [
    {
      id: "sample-1",
      date: "2026-10-18",
      cutId: "brisket",
      weightLbs: 12,
      pitTemp: 250,
      actualHours: 14.5,
      notes: "Backyard practice packer. Bark set around 166°F, then wrapped in paper. Rested two hours in a dry cooler."
    },
    {
      id: "sample-2",
      date: "2026-11-02",
      cutId: "pork-butt",
      weightLbs: 8,
      pitTemp: 225,
      actualHours: 13,
      notes: "Pulled easily at 203°F. Apple and hickory pellets."
    },
    {
      id: "sample-3",
      date: "2026-11-20",
      cutId: "spare-ribs",
      weightLbs: 3.5,
      pitTemp: 225,
      actualHours: 6,
      notes: "Classic 3-2-1 on a Saturday afternoon. The rack bent cleanly."
    }
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
    });
  }

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function toLocalInput(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function defaultEatAt() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(18, 0, 0, 0);
    return d;
  }

  function parseInputDate(v) {
    if (!v) return null;
    var d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }

  var prefs = loadJson(KEY_PREFS, { notif: false });
  var state = {
    view: "plan",
    cutId: "brisket",
    weight: C.CUTS.brisket.defaultWeight,
    temp: 250,
    mode: "eat",
    eatAt: defaultEatAt(),
    log: loadJson(KEY_LOG, []),
    active: loadJson(KEY_ACTIVE, null),
    notif: !!prefs.notif,
    tick: 0
  };

  var timers = [];

  function currentEst() {
    return C.estimateCook(state.cutId, state.weight, state.temp);
  }

  function currentPlan() {
    var est = currentEst();
    if (state.mode === "eat" && state.eatAt) return { est: est, plan: C.planTimes(est, { eatAt: state.eatAt }) };
    return { est: est, plan: C.planTimes(est, { startAt: new Date() }) };
  }

  function setView(name) {
    state.view = name;
    var tabs = document.querySelectorAll(".tabs button");
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle("on", tabs[i].getAttribute("data-view") === name);
    }
    var views = ["plan", "timeline", "log"];
    for (var j = 0; j < views.length; j++) {
      var el = document.getElementById("view-" + views[j]);
      var on = views[j] === name;
      el.hidden = !on;
      el.classList.toggle("on", on);
    }
    render();
  }

  function render() {
    if (state.view === "plan") renderPlan();
    if (state.view === "timeline") renderTimeline();
    if (state.view === "log") renderLog();
    updateHeader();
  }

  function updateHeader() {
    var el = document.getElementById("header-status");
    if (state.active) {
      el.textContent = "Cook in progress";
    } else {
      var pack = currentPlan();
      el.textContent = C.formatRange(pack.est.minHours, pack.est.maxHours);
    }
  }

  function renderPlan() {
    var cut = C.getCut(state.cutId);
    var pack = currentPlan();
    var est = pack.est;
    var plan = pack.plan;
    var pellets = C.pelletRangeForCook(est);
    var woods = C.woodsFor(state.cutId);
    var cuts = C.listCuts();
    var html = "";

    html += "<p class=\"muted\">Pick a cut, its weight, and the pit temperature. Times are a range, not a promise — cook to a thermometer.</p>";
    html += "<h2>Meat and cut</h2><div class=\"cut-grid\">";
    for (var i = 0; i < cuts.length; i++) {
      var c = cuts[i];
      html += "<button type=\"button\" class=\"cut-pick" + (c.id === state.cutId ? " on" : "") + "\" data-cut=\"" + esc(c.id) + "\" id=\"cut-" + esc(c.id) + "\">";
      html += "<strong>" + esc(c.name) + "</strong><small>" + esc(c.category) + "</small></button>";
    }
    html += "</div>";
    html += "<p class=\"muted\">" + esc(cut.blurb) + "</p>";

    html += "<h2>Weight</h2>";
    html += "<div class=\"stepper\"><button type=\"button\" id=\"weight-down\" aria-label=\"Decrease weight\">−</button>";
    html += "<div class=\"mid\"><strong id=\"weight-value\">" + esc(String(state.weight)) + "</strong><span>pounds</span></div>";
    html += "<button type=\"button\" id=\"weight-up\" aria-label=\"Increase weight\">+</button></div>";

    html += "<h2>Smoker temperature</h2><div class=\"temps\">";
    [225, 250, 275].forEach(function (t) {
      html += "<button type=\"button\" class=\"chip" + (state.temp === t ? " on" : "") + "\" data-temp=\"" + t + "\" id=\"temp-" + t + "\">" + t + "°F</button>";
    });
    html += "</div>";
    html += "<p class=\"muted\">USDA and FSIS advise keeping a smoker between 225°F and 300°F the whole time, with a thermometer on the cooker itself.</p>";

    html += "<h2>When do you want to eat?</h2>";
    html += "<div class=\"temps\"><button type=\"button\" class=\"chip" + (state.mode === "eat" ? " on" : "") + "\" id=\"mode-eat\">Eat at…</button>";
    html += "<button type=\"button\" class=\"chip" + (state.mode === "now" ? " on" : "") + "\" id=\"mode-now\">If I start now</button></div>";
    if (state.mode === "eat") {
      html += "<label class=\"field\">Eat at <input type=\"datetime-local\" id=\"eat-at\" value=\"" + esc(toLocalInput(state.eatAt)) + "\"></label>";
      html += "<div class=\"row-btns\">";
      html += "<button type=\"button\" class=\"btn\" id=\"eat-tonight\">Tonight 6:00 PM</button>";
      html += "<button type=\"button\" class=\"btn\" id=\"eat-tomorrow\">Tomorrow 6:00 PM</button>";
      html += "<button type=\"button\" class=\"btn\" id=\"eat-noon\">Tomorrow noon</button>";
      html += "</div>";
    }

    html += "<div class=\"metrics\">";
    html += metric("Cook time", C.formatRange(est.minHours, est.maxHours));
    if (state.mode === "eat") {
      html += metric("Start by", C.formatWhen(plan.recommendedStart));
      html += metric("Typical start", C.formatWhen(plan.typicalStart));
      html += metric("Latest start", C.formatWhen(plan.latestStart));
    } else {
      html += metric("Ready as early as", C.formatWhen(plan.eatWindow.early));
      html += metric("Ready as late as", C.formatWhen(plan.eatWindow.late));
    }
    html += metric("Pellet estimate", pellets.minLbs + "–" + pellets.maxLbs + " lb");
    html += "</div>";

    html += "<div class=\"card\">";
    html += "<h3>Internal temperatures</h3>";
    html += "<p>USDA safe minimum for this cut: <strong>" + est.usdaMinF + "°F</strong>";
    if (est.usdaRestMin) html += ", then rest at least " + est.usdaRestMin + " minutes";
    html += ".</p>";
    var pull = est.pullF[0] === est.pullF[1] ? est.pullF[0] + "°F" : est.pullF[0] + "–" + est.pullF[1] + "°F";
    html += "<p>Typical barbecue texture target: <strong>" + pull + "</strong>. Use a thermometer in the thickest part, away from bone, fat, or gristle.</p>";
    html += "<div class=\"callout\"><p class=\"muted\">" + esc(cut.notes) + "</p></div>";
    html += "<p><strong>Rest:</strong> " + C.formatRange(est.restMinHours, est.restMaxHours) + " is typical for this cut after you pull it.</p>";
    html += "<p><strong>Wrap:</strong> " + esc(cut.wrapGuide) + "</p>";
    if (est.stall) {
      html += "<div class=\"callout warn\"><p><strong>Stall warning.</strong> On large roasts the internal temperature often pauses around 150–170°F. That can last a few hours. It is normal. Wrapping can help you move through it.</p></div>";
    }
    html += "</div>";

    html += "<div class=\"card\"><h3>Pellet use (estimate)</h3>";
    html += "<p>At " + est.pitTemp + "°F, many pellet cookers burn about " + pellets.lbPerHour[0] + "–" + pellets.lbPerHour[1] + " pounds per hour. For this cook, plan on <strong>" + pellets.minLbs + "–" + pellets.maxLbs + " lb</strong> of pellets. Weather, wind, and lid-open time change that a lot, so treat it as a planning range and keep a little extra on hand.</p></div>";

    html += "<div class=\"card\"><h3>Wood flavor pairing</h3><div class=\"wood-grid\">";
    for (var w = 0; w < woods.length; w++) {
      html += "<div class=\"wood\"><h3>" + esc(woods[w].name) + "</h3><p class=\"muted\">" + esc(woods[w].flavor) + "</p></div>";
    }
    html += "</div></div>";

    html += "<div class=\"row-btns\"><button type=\"button\" class=\"btn primary\" id=\"go-timeline\">See the timeline</button></div>";

    document.getElementById("view-plan").innerHTML = html;
    bindPlan();
  }

  function metric(label, value) {
    return "<div class=\"metric\"><span>" + esc(label) + "</span><strong>" + esc(value) + "</strong></div>";
  }

  function bindPlan() {
    var root = document.getElementById("view-plan");
    root.querySelectorAll("[data-cut]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.cutId = btn.getAttribute("data-cut");
        var cut = C.getCut(state.cutId);
        state.weight = cut.defaultWeight;
        render();
      });
    });
    document.getElementById("weight-down").addEventListener("click", function () {
      var cut = C.getCut(state.cutId);
      state.weight = C.round(Math.max(cut.weightRange[0], state.weight - cut.step), 2);
      render();
    });
    document.getElementById("weight-up").addEventListener("click", function () {
      var cut = C.getCut(state.cutId);
      state.weight = C.round(Math.min(cut.weightRange[1], state.weight + cut.step), 2);
      render();
    });
    root.querySelectorAll("[data-temp]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.temp = Number(btn.getAttribute("data-temp"));
        render();
      });
    });
    document.getElementById("mode-eat").addEventListener("click", function () {
      state.mode = "eat";
      if (!state.eatAt) state.eatAt = defaultEatAt();
      render();
    });
    document.getElementById("mode-now").addEventListener("click", function () {
      state.mode = "now";
      render();
    });
    var eat = document.getElementById("eat-at");
    if (eat) {
      eat.addEventListener("change", function () {
        var d = parseInputDate(eat.value);
        if (d) { state.eatAt = d; render(); }
      });
    }
    var tonight = document.getElementById("eat-tonight");
    if (tonight) tonight.addEventListener("click", function () {
      var d = new Date(); d.setHours(18, 0, 0, 0);
      if (d.getTime() < Date.now()) d.setDate(d.getDate() + 1);
      state.eatAt = d; state.mode = "eat"; render();
    });
    var tom = document.getElementById("eat-tomorrow");
    if (tom) tom.addEventListener("click", function () {
      var d = new Date(); d.setDate(d.getDate() + 1); d.setHours(18, 0, 0, 0);
      state.eatAt = d; state.mode = "eat"; render();
    });
    var noon = document.getElementById("eat-noon");
    if (noon) noon.addEventListener("click", function () {
      var d = new Date(); d.setDate(d.getDate() + 1); d.setHours(12, 0, 0, 0);
      state.eatAt = d; state.mode = "eat"; render();
    });
    document.getElementById("go-timeline").addEventListener("click", function () { setView("timeline"); });
  }

  function renderTimeline() {
    var pack = currentPlan();
    var est = pack.est;
    var plan = pack.plan;
    var html = "";
    if (state.active) {
      html += renderActiveBanner();
    }
    html += "<h2>Cook timeline</h2>";
    html += "<p class=\"muted\">" + esc(est.cut.name) + " · " + esc(String(est.weightLbs)) + " lb · " + est.pitTemp + "°F. ";
    html += "Cook window " + C.formatRange(est.minHours, est.maxHours) + ", then a " + C.formatRange(est.restMinHours, est.restMaxHours) + " rest.</p>";

    if (plan.anchoredTo === "eatAt") {
      html += "<div class=\"metrics\">";
      html += metric("Start by", C.formatWhen(plan.recommendedStart));
      html += metric("Typical start", C.formatWhen(plan.typicalStart));
      html += metric("Latest start", C.formatWhen(plan.latestStart));
      html += metric("Eat at", C.formatWhen(plan.eatAt));
      html += "</div>";
      html += "<p class=\"muted\">“Start by” is the conservative time: even the long end of the cook plus the long rest should still land on dinner. Starting later than the latest start risks being late if the meat runs long or stalls hard.</p>";
    } else {
      html += "<div class=\"metrics\">";
      html += metric("If you start now", C.formatWhen(new Date()));
      html += metric("Eat window", C.formatWhen(plan.eatWindow.early) + " – " + C.formatClock(plan.eatWindow.late));
      html += "</div>";
    }

    html += "<ol class=\"timeline\">";
    for (var i = 0; i < plan.events.length; i++) {
      var ev = plan.events[i];
      html += "<li class=\"" + esc(ev.kind) + "\"><time>" + esc(C.formatWhen(ev.at)) + "</time><strong>" + esc(ev.title) + "</strong><p class=\"muted\">" + esc(ev.detail) + "</p></li>";
    }
    html += "</ol>";

    html += "<div class=\"card\"><h3>Alarms</h3>";
    html += "<p class=\"muted\">Optional browser notifications fire while this tab stays open. They cannot wake a closed phone the way a native timer can, so keep a backup alarm for overnight cooks.</p>";
    html += "<div class=\"row-btns\">";
    html += "<button type=\"button\" class=\"btn" + (state.notif ? " primary" : "") + "\" id=\"enable-notif\">" + (state.notif ? "Notifications on" : "Enable notifications") + "</button>";
    if (!state.active) {
      html += "<button type=\"button\" class=\"btn primary\" id=\"begin-cook\">Start this cook now</button>";
      if (plan.anchoredTo === "eatAt") {
        html += "<button type=\"button\" class=\"btn\" id=\"arm-cook\">Arm for the start-by time</button>";
      }
    } else {
      html += "<button type=\"button\" class=\"btn danger\" id=\"stop-cook\">End the active cook</button>";
    }
    html += "</div></div>";

    document.getElementById("view-timeline").innerHTML = html;
    bindTimeline();
  }

  function renderActiveBanner() {
    var a = state.active;
    var start = new Date(a.startAt);
    var now = new Date();
    var elapsed = (now.getTime() - start.getTime()) / 3600000;
    var next = null;
    for (var i = 0; i < a.events.length; i++) {
      var ev = a.events[i];
      if (new Date(ev.at).getTime() > now.getTime() && !a.fired[ev.id]) { next = ev; break; }
    }
    var html = "<div class=\"banner\" id=\"active-banner\"><h3>Active cook: " + esc(a.cutName) + "</h3>";
    html += "<p>Started " + esc(C.formatWhen(start)) + " · elapsed " + esc(C.formatDuration(Math.max(0, elapsed))) + ".</p>";
    if (next) html += "<p>Next: <strong>" + esc(next.title) + "</strong> at " + esc(C.formatWhen(new Date(next.at))) + ".</p>";
    else html += "<p>All planned checkpoints are past. Check the thermometer and rest the meat if you have not already.</p>";
    html += "</div>";
    return html;
  }

  function bindTimeline() {
    var notif = document.getElementById("enable-notif");
    if (notif) notif.addEventListener("click", enableNotif);
    var begin = document.getElementById("begin-cook");
    if (begin) begin.addEventListener("click", function () { startCook(new Date()); });
    var arm = document.getElementById("arm-cook");
    if (arm) arm.addEventListener("click", function () {
      var pack = currentPlan();
      startCook(pack.plan.recommendedStart);
    });
    var stop = document.getElementById("stop-cook");
    if (stop) stop.addEventListener("click", endCook);
  }

  function enableNotif() {
    if (!("Notification" in window)) {
      alert("This browser does not support notifications. The on-page timeline will still update while the tab is open.");
      return;
    }
    Notification.requestPermission().then(function (perm) {
      state.notif = perm === "granted";
      prefs.notif = state.notif;
      saveJson(KEY_PREFS, prefs);
      if (state.notif && state.active) armTimers(state.active);
      render();
    });
  }

  function startCook(startAt) {
    var est = currentEst();
    var plan = C.planTimes(est, { startAt: startAt });
    var events = plan.events.map(function (e) {
      return { id: e.id, at: e.at.toISOString(), kind: e.kind, title: e.title, detail: e.detail };
    });
    var active = {
      id: "cook-" + Date.now(),
      cutId: est.cut.id,
      cutName: est.cut.name,
      weightLbs: est.weightLbs,
      pitTemp: est.pitTemp,
      startAt: startAt.toISOString(),
      eatAt: state.mode === "eat" && state.eatAt ? state.eatAt.toISOString() : null,
      minHours: est.minHours,
      maxHours: est.maxHours,
      events: events,
      fired: {}
    };
    state.active = active;
    saveJson(KEY_ACTIVE, active);
    armTimers(active);
    setView("timeline");
  }

  function endCook() {
    var a = state.active;
    if (a) {
      var entry = {
        id: a.id,
        date: C.formatWhen ? new Date(a.startAt).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        cutId: a.cutId,
        weightLbs: a.weightLbs,
        pitTemp: a.pitTemp,
        actualHours: C.round((Date.now() - new Date(a.startAt).getTime()) / 3600000, 2),
        notes: "Saved from an active cook."
      };
      state.log.unshift(entry);
      saveJson(KEY_LOG, state.log);
    }
    clearTimers();
    state.active = null;
    localStorage.removeItem(KEY_ACTIVE);
    render();
  }

  function clearTimers() {
    timers.forEach(function (id) { clearTimeout(id); });
    timers = [];
  }

  function armTimers(active) {
    clearTimers();
    if (!active) return;
    var now = Date.now();
    active.events.forEach(function (ev) {
      if (active.fired[ev.id]) return;
      var when = new Date(ev.at).getTime();
      var delay = when - now;
      if (delay <= 0) return;
      if (delay > 86400000 * 10) return;
      var tid = setTimeout(function () { fireEvent(ev.id); }, delay);
      timers.push(tid);
    });
    timers.push(setInterval(function () {
      state.tick += 1;
      if (state.view === "timeline" && state.active) renderTimeline();
    }, 30000));
  }

  function fireEvent(id) {
    if (!state.active || state.active.fired[id]) return;
    var ev = null;
    for (var i = 0; i < state.active.events.length; i++) {
      if (state.active.events[i].id === id) ev = state.active.events[i];
    }
    if (!ev) return;
    state.active.fired[id] = true;
    saveJson(KEY_ACTIVE, state.active);
    if (state.notif && "Notification" in window && Notification.permission === "granted") {
      try {
        new Notification("Smoker Planner: " + ev.title, { body: ev.detail, icon: "assets/img/icon.svg" });
      } catch (err) { /* some browsers block from insecure contexts */ }
    }
    if (state.view === "timeline") renderTimeline();
  }

  function renderLog() {
    var html = "<h2>Cook log</h2>";
    html += "<p class=\"muted\">Notes stay in this browser only. Nothing is uploaded. Sample cooks are invented.</p>";
    html += "<div class=\"row-btns\">";
    html += "<button type=\"button\" class=\"btn primary\" id=\"add-log\">Add a cook</button>";
    html += "<button type=\"button\" class=\"btn\" id=\"load-sample\">Load sample cooks</button>";
    if (state.log.length) html += "<button type=\"button\" class=\"btn danger\" id=\"clear-log\">Clear the log</button>";
    html += "</div>";
    html += "<div id=\"log-form\" hidden></div>";
    html += "<div class=\"log-list\">";
    if (!state.log.length) {
      html += "<p class=\"muted\">No cooks yet. Add one, or load the sample set to see how the log looks.</p>";
    }
    for (var i = 0; i < state.log.length; i++) {
      var row = state.log[i];
      var cut = C.getCut(row.cutId);
      var name = cut ? cut.name : row.cutId;
      html += "<div class=\"card log-row\"><div><strong>" + esc(name) + "</strong>";
      html += "<p>" + esc(row.date) + " · " + esc(String(row.weightLbs)) + " lb · " + esc(String(row.pitTemp)) + "°F";
      if (row.actualHours) html += " · " + esc(C.formatDuration(row.actualHours)) + " on the cooker";
      html += "</p>";
      if (row.notes) html += "<p>" + esc(row.notes) + "</p>";
      html += "</div><button type=\"button\" class=\"btn\" data-del=\"" + esc(row.id) + "\">Remove</button></div>";
    }
    html += "</div>";
    document.getElementById("view-log").innerHTML = html;
    bindLog();
  }

  function bindLog() {
    document.getElementById("load-sample").addEventListener("click", function () {
      var have = {};
      state.log.forEach(function (r) { have[r.id] = true; });
      for (var i = SAMPLE_LOG.length - 1; i >= 0; i--) {
        if (!have[SAMPLE_LOG[i].id]) state.log.unshift(JSON.parse(JSON.stringify(SAMPLE_LOG[i])));
      }
      saveJson(KEY_LOG, state.log);
      render();
    });
    var clear = document.getElementById("clear-log");
    if (clear) clear.addEventListener("click", function () {
      state.log = [];
      saveJson(KEY_LOG, state.log);
      render();
    });
    document.getElementById("add-log").addEventListener("click", function () { showLogForm(); });
    document.querySelectorAll("[data-del]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-del");
        state.log = state.log.filter(function (r) { return r.id !== id; });
        saveJson(KEY_LOG, state.log);
        render();
      });
    });
  }

  function showLogForm() {
    var box = document.getElementById("log-form");
    var opts = C.listCuts().map(function (c) {
      return "<option value=\"" + esc(c.id) + "\"" + (c.id === state.cutId ? " selected" : "") + ">" + esc(c.name) + "</option>";
    }).join("");
    var today = new Date();
    var iso = today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
    box.hidden = false;
    box.innerHTML = "<div class=\"card\"><h3>Add a cook</h3>" +
      "<label class=\"field\">Date <input type=\"date\" id=\"log-date\" value=\"" + iso + "\"></label>" +
      "<label class=\"field\">Cut <select id=\"log-cut\">" + opts + "</select></label>" +
      "<label class=\"field\">Weight (lb) <input type=\"number\" id=\"log-weight\" min=\"0.25\" step=\"0.25\" value=\"" + esc(String(state.weight)) + "\"></label>" +
      "<label class=\"field\">Pit temp (°F) <select id=\"log-temp\"><option>225</option><option selected>250</option><option>275</option></select></label>" +
      "<label class=\"field\">Time on the cooker (hours, optional) <input type=\"number\" id=\"log-hours\" min=\"0\" step=\"0.25\" placeholder=\"e.g. 14.5\"></label>" +
      "<label class=\"field\">Notes <textarea id=\"log-notes\" placeholder=\"Wrap, wood, what you would do next time\"></textarea></label>" +
      "<div class=\"row-btns\"><button type=\"button\" class=\"btn primary\" id=\"log-save\">Save</button>" +
      "<button type=\"button\" class=\"btn\" id=\"log-cancel\">Cancel</button></div></div>";
    document.getElementById("log-cancel").addEventListener("click", function () { box.hidden = true; box.innerHTML = ""; });
    document.getElementById("log-save").addEventListener("click", function () {
      var hoursVal = document.getElementById("log-hours").value;
      var entry = {
        id: "log-" + Date.now(),
        date: document.getElementById("log-date").value,
        cutId: document.getElementById("log-cut").value,
        weightLbs: Number(document.getElementById("log-weight").value),
        pitTemp: Number(document.getElementById("log-temp").value),
        actualHours: hoursVal === "" ? null : Number(hoursVal),
        notes: document.getElementById("log-notes").value.trim()
      };
      if (!entry.date || !(entry.weightLbs > 0)) return;
      state.log.unshift(entry);
      saveJson(KEY_LOG, state.log);
      render();
    });
  }

  document.querySelectorAll(".tabs button").forEach(function (btn) {
    btn.addEventListener("click", function () { setView(btn.getAttribute("data-view")); });
  });

  if (state.active) armTimers(state.active);
  render();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(function () { /* offline cache is optional */ });
  }
})();
