(() => {
  "use strict";

  const CHECK_KINDS = new Set(["reservation", "flight", "connection"]);

  function clockMinutes(clock) {
    if (typeof clock !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)) return null;
    const [hours, minutes] = clock.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function durationRange(value) {
    const range = Array.isArray(value) ? value : [value, value];
    const [low, high] = range;
    return range.length === 2 && Number.isFinite(low) && Number.isFinite(high) && low >= 0 && low <= high
      ? range : null;
  }

  function stopForCheck(stops, check) {
    const path = check.path;
    const occurrence = check.occurrence ?? 1;
    if (!Array.isArray(path) || path.length === 0 || !Number.isInteger(occurrence) || occurrence < 1) return null;

    let matches = 0;
    for (let start = 0; start <= stops.length - path.length; start++) {
      if (!path.every((id, offset) => stops[start + offset].id === id)) continue;
      matches++;
      if (matches === occurrence) return start + path.length - 1;
    }
    return null;
  }

  function skipSetForRoute(skipped, stops, checksAtStops) {
    const protectedStops = new Set([0, stops.length - 1]);
    for (const { check, at, deadline } of checksAtStops) {
      if (at === null || deadline === null || (check.kind !== "reservation" && check.kind !== "flight")) continue;
      protectedStops.add(at);
      const checkpointOffset = check.path.indexOf(check.checkpoint?.at);
      if (checkpointOffset >= 0 && clockMinutes(check.checkpoint?.deadline) !== null) {
        protectedStops.add(at - check.path.length + 1 + checkpointOffset);
      }
    }
    return new Set((Array.isArray(skipped) ? skipped : []).filter(index =>
      Number.isInteger(index) && index > 0 && index < stops.length - 1 && !protectedStops.has(index)));
  }

  function delayDeparture(arrival, hold, dwell) {
    if (!arrival) return null;
    return arrival.map(time => time === null ? null : Math.max(time, hold) + dwell);
  }

  function statusAtTarget(kind, arrival, deadline, buffer, blocked) {
    if (deadline === null || !Number.isFinite(buffer) || buffer < 0) return "unknown";
    if (!arrival) return blocked && kind === "flight" ? "risk" : "unknown";
    const [low, high] = arrival;

    if (kind === "flight") return high === null || high + buffer > deadline ? "risk" : "ok";
    const target = kind === "connection" ? deadline - buffer : deadline;
    if (low > target) return "miss";
    if (high === null || high > target) return "risk";
    return kind === "reservation" && high + buffer > deadline ? "tight" : "ok";
  }

  function scheduledLeg(key, at, ready, config) {
    const { name, planned, departures, boardBuffer = 0, ride, sourceUrl } = config;
    const deadline = clockMinutes(planned);
    const schedule = Array.isArray(departures)
      ? departures.map(clockMinutes).filter(time => time !== null).sort((a, b) => a - b) : [];
    const duration = durationRange(ride);
    const valid = schedule.length > 0 && Number.isFinite(boardBuffer) && boardBuffer >= 0 && duration !== null;
    const board = time => valid && time !== null
      ? schedule.find(departure => departure >= time + boardBuffer) ?? null
      : null;
    const lowDeparture = board(ready?.[0] ?? null);
    const highDeparture = board(ready?.[1] ?? null);
    const arrival = lowDeparture === null ? null
      : [lowDeparture + duration[0], highDeparture === null ? null : highDeparture + duration[1]];
    const blocked = Boolean(valid && ready && lowDeparture === null);

    const connection = { name, lowDeparture, highDeparture };
    const status = valid ? statusAtTarget("connection", ready, deadline, boardBuffer, false) : "unknown";
    const waitingNote = (valid && highDeparture === null && ready)
      ? "在已列班次中，较晚情形没有可搭班次。" : "";
    const alert = {
      id: "connection:" + key + ":" + at,
      title: name + " · 原计划班次",
      kind: "connection",
      status,
      deadline,
      arrival: ready,
      at,
      note: valid ? "按到站后预留 " + boardBuffer + " 分钟校验上车。" + waitingNote : undefined,
      sourceUrl,
    };
    return { arrival, connection, alert, blocked };
  }

  window.simulateTravelDay = ({
    stops = [], estimates = {}, start, dwell = [], checks = [], embeddedBuffers = {}, connections = {}, holds = {},
    skipped = [],
  } = {}) => {
    const checksAtStops = checks.filter(check => CHECK_KINDS.has(check.kind)).map(check => ({
      check,
      at: stopForCheck(stops, check),
      deadline: clockMinutes(check.deadline),
    }));
    const skippedStops = skipSetForRoute(skipped, stops, checksAtStops);
    const holdsByStop = new Map();
    for (const { check, at, deadline } of checksAtStops) {
      if (check.kind === "reservation" && at !== null && deadline !== null) {
        holdsByStop.set(at, Math.max(holdsByStop.get(at) ?? -Infinity, deadline));
      }
    }

    const rows = [];
    const blockedStops = [];
    const connectionAlerts = [];
    const occurrences = new Map();
    let previousIndex = 0;
    for (const [index, stop] of stops.entries()) {
      const occurrence = (occurrences.get(stop.id) ?? 0) + 1;
      occurrences.set(stop.id, occurrence);

      if (skippedStops.has(index)) {
        rows.push({ skipped: true, arrival: null, departure: null });
        blockedStops.push(false);
        continue;
      }

      if (index === 0) {
        const departure = Number.isInteger(start) ? [start, start] : null;
        rows.push({ arrival: departure, departure });
        blockedStops.push(false);
        continue;
      }

      const key = stops[previousIndex].id + ">" + stop.id;
      const ready = rows[previousIndex].departure;
      const range = durationRange(estimates[key]?.minutes);
      const schedule = index === previousIndex + 1 || range ? connections[key] : null;
      let row;
      let blocked = blockedStops[previousIndex];
      if (schedule) {
        const leg = scheduledLeg(key, previousIndex, ready, schedule);
        row = { arrival: leg.arrival, connection: leg.connection };
        connectionAlerts.push(leg.alert);
        blocked ||= leg.blocked;
      } else {
        const arrival = ready && range ? ready.map((time, bound) => time === null ? null : time + range[bound]) : null;
        row = { arrival };
      }

      const opening = clockMinutes(holds[stop.id + "#" + occurrence] ?? holds[stop.id]);
      const hold = Math.max(opening ?? -Infinity, holdsByStop.get(index) ?? -Infinity);
      const stay = Number.isInteger(dwell[index]) && dwell[index] >= 0 ? dwell[index] : 0;
      row.departure = delayDeparture(row.arrival, hold, stay);
      rows.push(row);
      blockedStops.push(blocked);
      previousIndex = index;
    }

    const alerts = checksAtStops.map(({ check, at, deadline }) => {
      const arrival = rows[at]?.arrival ?? null;
      const embeddedStop = embeddedBuffers[check.id];
      const embedded = at !== null && stops.some((stop, index) =>
        index > 0 && index < at && stop.id === embeddedStop && !skippedStops.has(index));
      const buffer = embedded ? 0 : check.buffer ?? 0;
      return {
        id: check.id,
        title: check.title,
        kind: check.kind,
        status: statusAtTarget(check.kind, arrival, deadline, buffer, blockedStops[at]),
        deadline,
        arrival,
        at,
        note: check.note,
        eventId: check.eventId,
        sourceUrl: check.sourceUrl,
      };
    });
    return { rows, alerts: [...alerts, ...connectionAlerts] };
  };
})();
