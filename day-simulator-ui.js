(() => {
  "use strict";

  const statusText = {
    miss: "预计晚于预约时间",
    risk: "可能赶不上",
    tight: "时间偏紧",
    ok: "按试算可赶上",
    unknown: "到达时间待定",
  };

  function alertLabel(alert) {
    if (alert.kind === "connection" && (alert.status === "risk" || alert.status === "miss")) {
      return alert.status === "miss" ? "预计错过原班车" : "可能错过原班车";
    }
    if (alert.kind === "flight" && alert.status === "ok") return "按试算能按时到航站楼";
    if (alert.kind === "flight" && alert.status === "risk") return "有误机风险";
    return statusText[alert.status];
  }

  function clockMinutes(clock) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(clock ?? "")) return null;
    const [hours, minutes] = clock.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function clockValue(minutes) {
    return String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
  }

  function clockLabel(minutes, zone) {
    minutes = Math.round(minutes);
    const day = Math.floor(minutes / 1440);
    const clock = minutes - day * 1440;
    const prefix = day === 1 ? "次日 " : day > 1 ? "第 " + (day + 1) + " 天 " : "";
    return prefix + clockValue(clock) + " " + zone;
  }

  function rangeLabel(range, zone) {
    if (!range || !Number.isFinite(range[0])) return "待定";
    const [early, late] = range;
    const start = clockLabel(early, zone);
    if (!Number.isFinite(late)) return "最早 " + start + "，较晚到达待定";
    return early === late ? start : start + "–" + clockLabel(late, zone);
  }

  function defaultDwell(stops, plan) {
    const counts = new Map();
    return stops.map((stop, index) => {
      const visit = (counts.get(stop.id) ?? 0) + 1;
      counts.set(stop.id, visit);
      return index === 0 ? 0 : plan.dwell?.[stop.id + "#" + visit] ?? (visit === 1 ? plan.dwell?.[stop.id] : 0) ?? 0;
    });
  }

  window.createTravelSimulator = ({ panel, escapeHtml, externalLink }) => {
    const drafts = new Map();
    let current;
    let active;
    let draft;
    let adviceOptions = [];

    function adviceTitle(option) {
      if (option.kind === "earlier") return "提前 " + (clockMinutes(draft.start) - option.start) + " 分钟出发";
      const name = active.stops[option.index].name;
      if (option.kind === "skip") return "跳过 " + name;
      return name + " 少停 " + (Number(draft.dwell[option.index]) - option.minutes) + " 分钟";
    }

    function renderAdvice(result) {
      const box = panel.querySelector(".simulator-advice");
      adviceOptions = result?.options ?? [];
      const target = result?.target;
      box.hidden = !target;
      if (!target) {
        box.replaceChildren();
        return;
      }
      const title = target.kind === "flight" ? "航站楼到达目标" : target.title;
      const intro = '<h3>可试用的调整</h3><p class="simulator-basis">当前需要优先处理 ' + escapeHtml(title) + '。</p>';
      if (adviceOptions.length === 0) {
        box.innerHTML = intro + '<p class="simulator-basis">按当前路线和可调整的停留，暂未算出可套用的单项改动。</p>';
        return;
      }
      box.innerHTML = intro + '<ul>' + adviceOptions.map((option, index) => {
        const label = adviceTitle(option);
        const change = option.kind === "earlier" ? "改为 " + clockLabel(option.start, active.zone) + " 出发" :
          option.kind === "shorter" ? "该站改停 " + option.minutes + " 分钟" : "使用已估过用时的直达路段";
        return '<li data-advice-kind="' + option.kind + '" data-status="' + option.prediction.status + '"><div><strong>' + escapeHtml(label) +
          '</strong><p>' + escapeHtml(change) + ' · 预计到达 ' +
          escapeHtml(rangeLabel(option.prediction.arrival, active.zone)) + '</p><p class="advice-outcome">' +
          escapeHtml(alertLabel(option.prediction)) + '</p></div><button type="button" class="outline" data-sim-apply="' +
          index + '" aria-label="' + escapeHtml("套用建议 " + label) + '">套用</button></li>';
      }).join("") + '</ul>';
    }

    function setScenario(index, reset = false) {
      active = current.scenarios[index];
      const key = current.key + ":" + index;
      if (reset || !drafts.has(key)) {
        drafts.set(key, {
          start: active.airport ? "" : current.plan.start ?? "",
          airportMinutes: "",
          dwell: defaultDwell(active.stops, current.plan).map(String),
          skipped: [],
          undo: null,
        });
      }
      draft = drafts.get(key);

      const control = (label, field, value, attributes) => '<label>' + label + '<input data-sim-field="' + field +
        '" value="' + escapeHtml(value) + '" ' + attributes + '></label>';
      const arrivalRows = active.stops.map((stop, index) => {
        const stay = index > 0 && index < active.stops.length - 1 && !active.airport && !draft.skipped.includes(index) ?
          '<label class="simulator-dwell"><span>停留</span><input type="number" inputmode="numeric" min="0" max="1440" step="1" data-sim-index="' +
          index + '" value="' + escapeHtml(draft.dwell[index]) + '" aria-label="' + escapeHtml(stop.name + "停留分钟") +
          '"><span>分</span></label>' : "";
        return '<li class="simulator-stop" data-sim-stop="' + escapeHtml(stop.id) + '"><div><strong>' + escapeHtml(stop.name) +
          '</strong><p class="simulator-arrival" data-sim-arrival="' + index + '"></p>' +
          '<p class="simulator-row-note" data-sim-note="' + index + '" hidden></p></div>' + stay + '</li>';
      }).join("");
      panel.querySelector(".simulator-fields").innerHTML =
        '<div class="simulator-controls">' +
        control("出发时间（" + active.zone + "）", "start", draft.start, 'type="time" step="60"') +
        (active.airport ? control("到航站楼用时（分钟）", "airportMinutes", draft.airportMinutes,
          'type="number" inputmode="numeric" min="1" max="1440" step="1"') : '') +
        '<button class="outline" type="button" data-sim-reset>恢复默认</button></div>' +
        '<p class="simulator-basis">' + escapeHtml(active.airport
          ? "填入从实际起点到航站楼的总用时，自驾时把停车和机场接驳算在内。"
          : current.plan.note ? "默认试算 · " + current.plan.note + " 其余停留先按 0 分钟，可按实际安排填写。" :
          "出发时间指离开第一站。可按当天情况调整停留；未明确安排的停留先按 0 分钟试算。") +
        '</p><p class="simulator-feedback" role="status" hidden></p><div class="simulator-applied"' +
        (draft.undo ? '' : ' hidden') + '><p role="status">' + escapeHtml(draft.undo?.label) +
        '</p><button type="button" class="outline" data-sim-undo>撤销上条建议</button></div>' +
        '<section class="simulator-alerts" hidden></section><section class="simulator-advice" hidden></section>' +
        '<ol class="simulator-stops" aria-label="试算到站时间">' + arrivalRows + '</ol>' +
        '<p class="route-times-note">到站时间按分段用时范围重算。提前到会等到预约时刻。预约有风险时，后续时间仍按所填停留试算，可按实际安排调整。</p>';
      update();
    }

    function update() {
      const start = clockMinutes(draft.start);
      const minimum = active.airport ? null : clockMinutes(current.plan.notBefore);
      const dwell = draft.dwell.map((value) => value === "" ? 0 : Number(value));
      const airportMinutes = Number(draft.airportMinutes);
      let error = "";
      if (start === null) error = "填入出发时间即可试算。";
      else if (minimum !== null && start < minimum) error = "起点的航班计划 " + clockLabel(minimum, active.zone) +
        " 落地，请将地面出发时间调到落地之后。";
      else if (active.airport && (!Number.isInteger(airportMinutes) || airportMinutes < 1 || airportMinutes > 1440)) {
        error = "填入 1–1440 分钟的到机场用时。";
      } else if (dwell.some((minutes) => !Number.isInteger(minutes) || minutes < 0 || minutes > 1440)) {
        error = "各站停留需为 0–1440 分钟的整数。";
      }

      const feedback = panel.querySelector(".simulator-feedback");
      feedback.textContent = error;
      feedback.hidden = !error;
      const simulation = error ? null : {
        stops: active.stops,
        estimates: active.airport ? { "personal-origin>dfw": { minutes: airportMinutes } } :
          { ...current.estimates, ...current.plan.advice?.bypass },
        start,
        dwell,
        skipped: draft.skipped,
        checks: current.checks,
        embeddedBuffers: active.airport ? {} : current.plan.embeddedBuffers,
        connections: active.airport ? {} : current.plan.connections,
        holds: active.airport ? {} : current.plan.holds,
      };
      const scenario = simulation && window.simulateTravelDay(simulation);
      renderAdvice(scenario && window.planTravelAdjustments?.({
        simulation, current: scenario, presets: active.airport ? {} : current.plan.advice?.flex,
        earliestStart: minimum ?? 0,
      }));

      const rows = scenario?.rows ?? [];
      const checkpoints = (scenario?.alerts ?? []).filter((alert) => Number.isInteger(alert.at)).sort((a, b) => a.at - b.at);
      const arrivals = panel.querySelectorAll("[data-sim-arrival]");
      const notes = panel.querySelectorAll("[data-sim-note]");
      for (const [index, field] of arrivals.entries()) {
        const row = rows[index];
        const stop = field.closest(".simulator-stop");
        stop.toggleAttribute("data-skipped", Boolean(row?.skipped));
        field.textContent = row?.skipped ? "本次试算跳过" : index === 0 ?
          "出发 " + (start === null ? "待定" : clockLabel(start, active.zone)) :
          "预计到达 " + rangeLabel(row?.arrival, active.zone);
        const connection = row?.connection;
        const departure = row?.departure;
        const messages = [];
        if (connection) {
          messages.push("估算搭 " + connection.name + " · " + rangeLabel(
            [connection.lowDeparture, connection.highDeparture], active.zone));
        }
        if (index > 0 && index < arrivals.length - 1 && departure?.[0] !== row?.arrival?.[0]) {
          messages.push("预计离开 " + rangeLabel(departure, active.zone));
        }
        const warning = checkpoints.find((alert) => alert.at === index &&
          (alert.status === "risk" || alert.status === "miss" || alert.status === "tight"));
        if (warning) {
          stop.dataset.status = warning.status;
          messages.push(alertLabel(warning));
        } else {
          delete stop.dataset.status;
        }
        notes[index].textContent = messages.join(" · ");
        notes[index].hidden = messages.length === 0;
      }

      const alerts = panel.querySelector(".simulator-alerts");
      alerts.hidden = checkpoints.length === 0;
      alerts.innerHTML = checkpoints.length ? '<h3>预约与交通衔接</h3><ul>' + checkpoints.map((alert) => {
        const arrives = rangeLabel(alert.arrival, active.zone);
        const target = Number.isFinite(alert.deadline) ? clockLabel(alert.deadline, active.zone) : "";
        const title = alert.kind === "flight" ? "航班到达目标 · " + active.stops[alert.at].name : alert.title;
        return '<li data-sim-alert="' + escapeHtml(alert.id) + '" data-status="' + escapeHtml(alert.status) +
          '"><div class="timing-check-heading"><strong>' + escapeHtml(title) +
          '</strong><span class="simulator-chip">' + escapeHtml(alertLabel(alert)) + '</span></div>' +
          '<p>' + (alert.kind === "connection" ? "可登车时间 " : "预计到达 ") + escapeHtml(arrives) +
          (target ? (alert.kind === "connection" ? ' · 原班发车 ' : ' · 目标 ') + escapeHtml(target) : '') + '</p>' +
          (alert.note || alert.sourceUrl ? '<p>' + (alert.note && alert.kind !== "connection" ? '原计划参考 · ' : '') +
          escapeHtml(alert.note) +
          (alert.sourceUrl ? ' ' + externalLink("参考", alert.sourceUrl) : '') + '</p>' : '') + '</li>';
      }).join("") + '</ul>' : "";
    }

    panel.addEventListener("input", (event) => {
      const input = event.target;
      if (input.dataset.simField) draft[input.dataset.simField] = input.value;
      else if (input.dataset.simIndex) draft.dwell[Number(input.dataset.simIndex)] = input.value;
      else return;
      const last = draft.undo;
      if ((last?.kind === "earlier" && input.dataset.simField === "start") ||
          (last?.kind === "shorter" && input.dataset.simIndex === String(last.index))) {
        draft.undo = null;
        panel.querySelector(".simulator-applied").hidden = true;
      }
      update();
    });

    panel.addEventListener("change", (event) => {
      if (event.target.matches("[data-sim-scenario]")) setScenario(Number(event.target.value));
    });

    panel.addEventListener("click", (event) => {
      const apply = event.target.closest("[data-sim-apply]");
      const index = current?.scenarios.indexOf(active);
      if (apply) {
        const option = adviceOptions[Number(apply.dataset.simApply)];
        if (!option) return;
        const previous = option.kind === "earlier" ? draft.start : draft.dwell[option.index];
        draft.undo = { kind: option.kind, index: option.index, previous, label: "已套用 · " + adviceTitle(option) };
        if (option.kind === "earlier") draft.start = clockValue(option.start);
        if (option.kind === "shorter") draft.dwell[option.index] = String(option.minutes);
        if (option.kind === "skip") draft.skipped = [...draft.skipped, option.index];
        setScenario(index);
        const undo = panel.querySelector("[data-sim-undo]");
        undo?.scrollIntoView({ block: "nearest" });
        undo?.focus({ preventScroll: true });
      } else if (event.target.closest("[data-sim-undo]") && draft.undo) {
        const last = draft.undo;
        if (last.kind === "earlier") draft.start = last.previous;
        if (last.kind === "shorter") draft.dwell[last.index] = last.previous;
        if (last.kind === "skip") draft.skipped = draft.skipped.filter((stop) => stop !== last.index);
        draft.undo = null;
        setScenario(index);
        panel.querySelector("[data-sim-field='start']")?.focus({ preventScroll: true });
      } else if (event.target.closest("[data-sim-reset]")) {
        setScenario(index, true);
        panel.querySelector("[data-sim-field='start']")?.focus({ preventScroll: true });
      }
    });

    return {
      render(trip, day, groups) {
        const scenarios = groups.map((stops) => ({
          stops, zone: "PT", label: stops[0].name + " 出发（PT）",
        }));
        const checks = day ? window.travelTimingPlans?.[trip.id]?.[day.id] ?? [] : [];
        const airport = checks.find((check) => check.kind === "flight" && check.path.length === 1 && check.path[0] === "dfw");
        if (airport) scenarios.push({
          zone: airport.zone ?? "CT", label: "DFW 去程（CT）", airport: true,
          stops: [{ id: "personal-origin", name: "你的出发点" }, { id: "dfw", name: "DFW 航站楼" }],
        });

        panel.open = false;
        panel.hidden = scenarios.length === 0 || !window.simulateTravelDay;
        if (panel.hidden) {
          panel.replaceChildren();
          return false;
        }
        current = {
          key: trip.id + ":" + day.id,
          plan: window.travelSimulationPlans?.[trip.id]?.[day.id] ?? {},
          estimates: window.travelLegEstimates?.[trip.id]?.[day.id] ?? {},
          checks,
          scenarios,
        };
        const choice = scenarios.length > 1 ? '<label class="simulator-route-pick">选择要重算的路线<span class="select-wrap"><select data-sim-scenario>' +
          scenarios.map((item, index) => '<option value="' + index + '">' + escapeHtml(item.label) + '</option>').join("") +
          '</select></span></label>' : "";
        panel.innerHTML = '<summary>' + escapeHtml(day.id.slice(5).replace("-", "/")) +
          ' 临时重算</summary><div class="simulator-body">' + choice + '<div class="simulator-fields"></div></div>';
        setScenario(0);
        return true;
      },
    };
  };
})();
