(() => {
  "use strict";

  const ranks = { ok: 0, tight: 1, risk: 2, miss: 3, unknown: 4 };
  const isHardTarget = (alert) => alert.kind === "reservation" || alert.kind === "flight";
  const arrivalBound = (alert, index) => alert.arrival?.[index] ?? Infinity;

  function getsWorse(before, after) {
    return !after || ranks[after.status] > ranks[before.status] ||
      arrivalBound(after, 1) > arrivalBound(before, 1) || arrivalBound(after, 0) > arrivalBound(before, 0);
  }

  function improves(before, after) {
    if (getsWorse(before, after) || after.status === "unknown") return false;
    return ranks[after.status] < ranks[before.status] ||
      arrivalBound(after, 1) < arrivalBound(before, 1) || arrivalBound(after, 0) < arrivalBound(before, 0);
  }

  // Earlier departure and shorter dwell can only move a traveller onto the same
  // or an earlier service. Holds can flatten this curve, including for a whole day.
  function latestSafe(lower, upper, predict) {
    let best = null;
    while (lower <= upper) {
      const value = Math.floor((lower + upper) / 2);
      const prediction = predict(value);
      if (prediction?.status === "ok") {
        best = { value, prediction };
        lower = value + 1;
      } else {
        upper = value - 1;
      }
    }
    return best;
  }

  function verifiedBypass(estimate) {
    if (!estimate || estimate.distanceKind === "straight") return false;
    const [low, high] = Array.isArray(estimate.minutes) ? estimate.minutes : [estimate.minutes, estimate.minutes];
    return Number.isFinite(low) && Number.isFinite(high) && low >= 0 && high >= low;
  }

  function chooseCandidate(best, candidate) {
    if (!best) return candidate;
    const a = candidate.prediction;
    const b = best.prediction;
    if (ranks[a.status] !== ranks[b.status]) return ranks[a.status] < ranks[b.status] ? candidate : best;
    // If either edit clears the risk, keep more of the original visit.
    if (a.status === "ok" && candidate.kind === "shorter" && candidate.saved !== best.saved) {
      return candidate.saved < best.saved ? candidate : best;
    }
    for (const i of [1, 0]) {
      if (arrivalBound(a, i) !== arrivalBound(b, i)) return arrivalBound(a, i) < arrivalBound(b, i) ? candidate : best;
    }
    if (candidate.kind === "shorter" && candidate.saved < best.saved) return candidate;
    return best;
  }

  window.planTravelAdjustments = ({simulation, current, presets = {}, earliestStart = 0} = {}) => {
    const matched = (current?.alerts ?? []).filter(alert => Number.isInteger(alert.at));
    const target = matched.filter(alert => isHardTarget(alert) && ["miss", "risk", "tight"].includes(alert.status))
      .sort((a, b) => a.at - b.at || a.deadline - b.deadline)[0] ?? null;
    const options = [];
    if (!target || !simulation || !Number.isInteger(simulation.start)) return {target, options};

    function predict(overrides) {
      const result = window.simulateTravelDay({...simulation, ...overrides});
      const byId = new Map(result.alerts.map(alert => [alert.id, alert]));
      const prediction = byId.get(target.id);
      if (!prediction || !improves(target, prediction)) return null;
      if (matched.some(alert => alert.id !== target.id && getsWorse(alert, byId.get(alert.id)))) return null;
      return prediction;
    }

    const lower = Math.max(0, Math.ceil(earliestStart));
    const upper = Math.min(1439, simulation.start - 1);
    if (Number.isFinite(lower) && lower <= upper) {
      const earlier = latestSafe(lower, upper, start => predict({start}));
      if (earlier) options.push({kind: "earlier", start: earlier.value, saved: simulation.start - earlier.value, prediction: earlier.prediction});
    }

    const stops = simulation.stops;
    const protectedIndices = new Set(matched.map(alert => alert.at));
    const protectedIds = new Set(Object.values(simulation.embeddedBuffers ?? {}));
    for (const check of simulation.checks ?? []) {
      if (check.checkpoint?.at) protectedIds.add(check.checkpoint.at);
    }
    for (const leg of Object.keys(simulation.connections ?? {})) {
      for (const id of leg.split(">")) protectedIds.add(id);
    }

    const retained = stops.map((stop, index) => index).filter(index => !current.rows[index]?.skipped);
    const occurrences = new Map();
    let shorter = null;
    let skip = null;
    stops.forEach((stop, index) => {
      const visit = (occurrences.get(stop.id) ?? 0) + 1;
      occurrences.set(stop.id, visit);
      if (index === 0 || index >= target.at || protectedIndices.has(index) || protectedIds.has(stop.id)) return;
      const preset = presets?.[stop.id + "#" + visit] ?? (visit === 1 ? presets?.[stop.id] : null);
      const position = retained.indexOf(index);
      if (!preset || position <= 0 || position >= retained.length - 1) return;

      const oldStay = simulation.dwell?.[index] ?? 0;
      if (Number.isInteger(preset.minStay) && preset.minStay >= 0 && Number.isInteger(oldStay) && oldStay > preset.minStay) {
        const withStay = minutes => {
          const dwell = [...simulation.dwell];
          dwell[index] = minutes;
          return predict({dwell});
        };
        const safe = latestSafe(preset.minStay, oldStay - 1, withStay);
        const minutes = safe?.value ?? preset.minStay;
        const prediction = safe?.prediction ?? withStay(minutes);
        if (prediction) shorter = chooseCandidate(shorter, {kind: "shorter", index, minutes, saved: oldStay - minutes, prediction});
      }

      if (preset.canSkip !== true) return;
      const from = stops[retained[position - 1]].id;
      const to = stops[retained[position + 1]].id;
      if (!verifiedBypass(simulation.estimates?.[from + ">" + to])) return;
      const prediction = predict({skipped: [...(simulation.skipped ?? []), index]});
      if (!prediction) return;
      const saved = arrivalBound(target, 1) - arrivalBound(prediction, 1);
      const candidate = {kind: "skip", index, prediction};
      if (Number.isFinite(saved)) candidate.saved = saved;
      skip = chooseCandidate(skip, candidate);
    });
    if (shorter) options.push(shorter);
    if (skip) options.push(skip);
    return {target, options};
  };
})();
