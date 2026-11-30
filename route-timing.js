(() => {
  "use strict";

  function clockMinutes(clock) {
    if (typeof clock !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)) return null;
    const [hours, minutes] = clock.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function matchLegs(path, groups, occurrence) {
    if (!Array.isArray(path) || path.length < 2 ||
        !path.every(id => typeof id === "string" && id.length) ||
        !Number.isInteger(occurrence) || occurrence < 1) return [];

    let matches = 0;
    for (const [groupIndex, stops] of groups.entries()) {
      for (let start = 0; start <= stops.length - path.length; start++) {
        if (!path.every((id, index) => stops[start + index].id === id)) continue;
        if (++matches === occurrence) {
          return path.slice(1).map((_, index) => groupIndex + ":" + (start + index));
        }
      }
    }
    return [];
  }

  function cumulativeTravel(path, estimates) {
    const totals = [[0, 0]];
    for (let index = 1; index < path.length; index++) {
      const value = estimates[path[index - 1] + ">" + path[index]]?.minutes;
      const range = Array.isArray(value) ? value : [value, value];
      const [low, high] = range;
      if (range.length !== 2 || !Number.isFinite(low) || !Number.isFinite(high) || low < 0 || high < low) {
        return null;
      }
      const [totalLow, totalHigh] = totals.at(-1);
      if (!Number.isFinite(totalHigh + high)) return null;
      totals.push([totalLow + low, totalHigh + high]);
    }
    return totals;
  }

  function departureLimits(check, deadline, buffer, totals) {
    if (deadline === null || !Number.isFinite(buffer) || buffer < 0 || !totals) return null;

    const [low, high] = totals.at(-1);
    let conservative = deadline - high - buffer;
    let favorable = deadline - low - buffer;
    let checkpointBinds = false;

    if (check.checkpoint) {
      const checkpoint = clockMinutes(check.checkpoint.deadline);
      const index = check.path.indexOf(check.checkpoint.at);
      if (checkpoint === null || index === -1) return null;
      const [prefixLow, prefixHigh] = totals[index];
      const checkpointLimit = checkpoint - prefixHigh;
      checkpointBinds = checkpointLimit < conservative;
      conservative = Math.min(conservative, checkpointLimit);
      favorable = Math.min(favorable, checkpoint - prefixLow);
    }

    if (!Number.isFinite(conservative) || !Number.isFinite(favorable)) return null;
    return { conservative, favorable, checkpointBinds };
  }

  window.evaluateTravelTiming = (checks = [], groups = [], estimates = {}) => checks.map(check => {
    const plannedMinutes = clockMinutes(check.planned);
    const deadlineMinutes = clockMinutes(check.deadline);
    const legKeys = matchLegs(check.path, groups, check.occurrence ?? 1);
    const totals = legKeys.length ? cumulativeTravel(check.path, estimates) : null;
    const limits = departureLimits(check, deadlineMinutes, check.buffer ?? 0, totals);
    const slack = limits && plannedMinutes !== null ? limits.conservative - plannedMinutes : null;
    const bestSlack = limits && plannedMinutes !== null ? limits.favorable - plannedMinutes : null;
    const status = slack === null ? "unknown" : bestSlack < 0 ? "late" : slack < 15 ? "tight" : "ok";

    return {
      ...check,
      plannedMinutes,
      deadlineMinutes,
      travel: totals?.at(-1) ?? null,
      latestMinutes: limits ? Math.floor(limits.conservative / 5) * 5 : null,
      slack,
      bestSlack,
      status,
      checkpointBinds: limits?.checkpointBinds ?? false,
      legKeys,
    };
  });
})();
