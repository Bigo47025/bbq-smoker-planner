const assert = require("assert");
const C = require("../assets/js/cook.js");

// 12 lb packer at 250°F: 1.0–1.5 hours per pound → 12–18 hours
const brisket = C.estimateCook("brisket", 12, 250);
assert.strictEqual(brisket.minHours, 12);
assert.strictEqual(brisket.maxHours, 18);
assert.strictEqual(brisket.midHours, 15);
assert.strictEqual(brisket.usdaMinF, 145);
assert.strictEqual(brisket.usdaRestMin, 3);
assert.ok(brisket.stall);

// 8 lb pork butt at 225°F: 1.5–2.0 hr/lb → 12–16 hours
const butt = C.estimateCook("pork-butt", 8, 225);
assert.strictEqual(butt.minHours, 12);
assert.strictEqual(butt.maxHours, 16);

// Spare ribs at 225 are a ~6 hour 3-2-1 cook, not per-pound
const spares = C.estimateCook("spare-ribs", 4, 225);
assert.ok(spares.minHours <= 6 && spares.maxHours >= 6);
const splits = C.methodSplits(spares);
assert.strictEqual(splits.method, "3-2-1");
assert.ok(Math.abs((splits.bareHours + splits.wrappedHours + splits.finishHours) - spares.midHours) < 0.021);
assert.ok(splits.bareHours > splits.finishHours);

// Baby back 2-2-1 splits
const backs = C.estimateCook("baby-back", 3, 225);
const bsplit = C.methodSplits(backs);
assert.strictEqual(bsplit.method, "2-2-1");
assert.ok(Math.abs(bsplit.bareHours - bsplit.wrappedHours) < 0.05);

// Poultry and fish carry USDA minima
assert.strictEqual(C.estimateCook("chicken", 4, 250).usdaMinF, 165);
assert.strictEqual(C.estimateCook("turkey", 14, 250).usdaMinF, 165);
assert.strictEqual(C.estimateCook("salmon", 2, 225).usdaMinF, 145);
assert.strictEqual(C.estimateCook("pork-tenderloin", 1.5, 250).pullF[0], 145);

// Turkey 14 lb at 250: 0.4–0.6 hr/lb → 5.6–8.4 hours
const turkey = C.estimateCook("turkey", 14, 250);
assert.strictEqual(turkey.minHours, 5.6);
assert.strictEqual(turkey.maxHours, 8.4);

// Pellet estimate: 10 hours at 250°F, 0.8–1.5 lb/hr → 8–15 lb
const pel = C.pelletUsage(250, 10);
assert.strictEqual(pel.minLbs, 8);
assert.strictEqual(pel.maxLbs, 15);
const pelCook = C.pelletRangeForCook(brisket);
assert.strictEqual(pelCook.minLbs, 9.6); // 0.8 * 12
assert.strictEqual(pelCook.maxLbs, 27);  // 1.5 * 18

// Duration formatting
assert.strictEqual(C.formatDuration(1), "1 hour");
assert.strictEqual(C.formatDuration(2), "2 hours");
assert.strictEqual(C.formatDuration(0.5), "30 min");
assert.strictEqual(C.formatDuration(1.5), "1 hr 30 min");
assert.strictEqual(C.formatRange(12, 18), "12 hours to 18 hours");

// Backward plan: eat Saturday 6:00 PM, 12–18 hr cook, 1–2 hr rest
// Recommended start is eatAt minus max cook minus max rest (20 hours earlier)
const eatAt = new Date(2026, 5, 6, 18, 0, 0); // Jun 6, 2026 6:00 PM local
const plan = C.planTimes(brisket, { eatAt: eatAt });
assert.strictEqual(plan.recommendedStart.getTime(), C.addHours(eatAt, -20).getTime());
assert.strictEqual(plan.typicalStart.getTime(), C.addHours(eatAt, -(15 + 1.5)).getTime());
assert.strictEqual(plan.latestStart.getTime(), C.addHours(eatAt, -(12 + 1)).getTime());
assert.strictEqual(plan.events[0].kind, "start");
assert.ok(plan.events.some((e) => e.kind === "stall"));
assert.ok(plan.events.some((e) => e.kind === "wrap"));
assert.ok(plan.events.some((e) => e.kind === "pull"));
assert.ok(plan.events.some((e) => e.kind === "eat"));
// Conservative timeline ends at or before eatAt
const eatEvent = plan.events.filter((e) => e.kind === "eat").pop();
assert.ok(eatEvent.at.getTime() <= eatAt.getTime());

// Forward plan from a start time
const startAt = new Date(2026, 5, 6, 6, 0, 0);
const forward = C.planTimes(spares, { startAt: startAt });
assert.ok(forward.eatWindow.early.getTime() > startAt.getTime());
assert.ok(forward.events.some((e) => e.kind === "wrap"));
assert.ok(forward.events.some((e) => e.kind === "finish"));

// Every cut estimates at all three pit temps without throwing
C.listCuts().forEach((cut) => {
  [225, 250, 275].forEach((t) => {
    const e = C.estimateCook(cut.id, cut.defaultWeight, t);
    assert.ok(e.minHours > 0 && e.maxHours >= e.minHours, cut.id + " " + t);
  });
});

assert.throws(() => C.estimateCook("brisket", 12, 300));
assert.throws(() => C.estimateCook("nope", 1, 250));
assert.throws(() => C.estimateCook("brisket", 0, 250));

assert.ok(C.woodsFor("salmon").some((w) => w.id === "alder"));
assert.strictEqual(C.USDA.poultryF, 165);
assert.strictEqual(C.USDA.roastF, 145);

console.log("test_cook.js ok");
