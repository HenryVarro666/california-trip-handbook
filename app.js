"use strict";

const trips = window.travelTrips ?? [];
const initialParams = new URLSearchParams(location.search);
const byId = (id) => document.getElementById(id);
const workspace = byId("workspace");
const tripChoice = byId("trip-choice");
const itinerary = byId("itinerary");
const budget = byId("budget");
const dates = byId("dates");
const mapPanel = byId("map-panel");
const mobileNav = byId("mobile-nav");
const mobile = matchMedia("(max-width: 750px)");
const simulator = window.createTravelSimulator?.({ panel: byId("route-simulator"), escapeHtml, externalLink });
const typeLabels = {
  flight: "航班",
  drive: "自驾",
  transit: "公共交通",
  walk: "步行",
  food: "餐饮",
  stay: "住宿",
  visit: "游览",
  deadline: "时间目标",
  other: "安排",
};
const state = {
  trip: trips.find((trip) => trip.id === initialParams.get("trip")) ?? trips.find((trip) => trip.id === "coast") ?? trips[0],
  dayId: null,
  eventId: null,
  placeId: null,
  view: "itinerary",
  budgetDay: null,
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function monthDay(date) {
  return date.slice(5).replace("-", "/");
}

function weekday(date) {
  return new Intl.DateTimeFormat("zh-CN", { weekday: "short", timeZone: "UTC" })
    .format(new Date(date + "T00:00:00Z"));
}

function formatMoney(number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: state.trip.currency,
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(number);
}

function amountRange(amount) {
  if (Number.isFinite(amount)) return [amount, amount];
  if (Array.isArray(amount) && amount.length === 2 && amount.every(Number.isFinite)) return amount;
  return null;
}

function formatRange(range) {
  if (!range) return "待报价";
  const [low, high] = range;
  return low === high ? formatMoney(low) : formatMoney(low) + "–" + formatMoney(high);
}

function summarize(expenses) {
  const cents = [0, 0];
  let known = 0;
  let unknown = 0;
  for (const expense of expenses) {
    const range = amountRange(expense.amount);
    if (!range) {
      unknown++;
      continue;
    }
    cents[0] += Math.round(range[0] * 100);
    cents[1] += Math.round(range[1] * 100);
    known++;
  }
  return { amount: known ? cents.map((value) => value / 100) : null, unknown };
}

function getDay(dayId = state.dayId) {
  return state.trip.days.find((day) => day.id === dayId);
}

function findEvent(eventId) {
  if (!eventId) return null;
  for (const day of state.trip.days) {
    const event = day.events.find((item) => item.id === eventId);
    if (event) return { day, event };
  }
  return null;
}

function departureDuration(schedule) {
  if (!schedule) return "";
  const minutes = Math.round((Date.parse(schedule.end) - Date.parse(schedule.start)) / 60000);
  if (!Number.isFinite(minutes) || minutes <= 0) return "";
  const hours = Math.floor(minutes / 60);
  return "飞行 " + (hours ? hours + " 小时" : "") + (minutes % 60 ? (hours ? " " : "") + minutes % 60 + " 分" : "");
}

function localEndpoint(instant, zone) {
  const format = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  const parts = Object.fromEntries(format.formatToParts(new Date(instant)).map(({ type, value }) => [type, value]));
  const zoneName = {
    "America/Los_Angeles": "PT", "America/Denver": "MT",
    "America/Chicago": "CT", "America/New_York": "ET",
  }[zone] ?? new Intl.DateTimeFormat("zh-CN", { timeZone: zone, timeZoneName: "short" })
    .formatToParts(new Date(instant)).find((part) => part.type === "timeZoneName")?.value;
  return {
    date: [parts.year, parts.month, parts.day].join("-"),
    time: parts.hour + ":" + parts.minute + " " + (zoneName ?? zone),
  };
}

function eventTime(event) {
  if (!event.schedule) return event.time ?? "";
  const from = localEndpoint(event.schedule.start, event.schedule.startZone);
  const to = localEndpoint(event.schedule.end, event.schedule.endZone);
  const daysApart = (Date.parse(to.date) - Date.parse(from.date)) / 86400000;
  const arrivalDate = daysApart === 0 ? "" : to.date + (daysApart === 1 ? "（次日） " : " ");
  return from.time + " → " + arrivalDate + to.time;
}

function eventPlace(event) {
  return state.trip.places[event?.place ?? event?.to ?? event?.from];
}

function placeAddress(place) {
  return place?.address ?? (place?.area ? "候选区域 · " + place.name : "");
}

function canMap(event) {
  return Boolean(window.travelMapPlace?.(state.trip, event));
}

function eventExpenses(event) {
  return state.trip.expenses.filter((expense) => expense.event === event.id || event.costIds?.includes(expense.id));
}

function desktopBudgetLabel(summary) {
  if (!summary.amount) return "全程预算";
  if (!summary.unknown) return "全程预算";
  const priced = state.trip.expenses.filter((expense) => amountRange(expense.amount));
  return priced.length && priced.every((expense) => findEvent(expense.event)?.event.type === "flight")
    ? "已知机票小计" : "已知费用小计";
}

function renderTrip() {
  const { trip } = state;
  const summary = summarize(trip.expenses);
  const route = Array.isArray(trip.route) ? trip.route.join(" → ") : trip.route;
  byId("trip-overview").innerHTML = [
    '<p class="hero-meta">' + escapeHtml(trip.start) + ' 至 ' + escapeHtml(trip.end) + ' · ' + trip.days.length + ' 天 ' + trip.nights + ' 晚 · ' + trip.people + ' 人</p>',
    '<h1 id="trip-title">' + escapeHtml(trip.name) + '</h1>',
    '<p class="hero-route"><span>' + escapeHtml(route) + '</span><span class="hero-mode">' + escapeHtml(trip.mode) + '</span></p>',
    trip.source.published ? '<p class="hero-route"><a href="' + escapeHtml(trip.source.url) + '">' + escapeHtml(trip.source.label) + '</a></p>' : "",
  ].join("");
  byId("budget-shortcut").innerHTML = '<small>' + desktopBudgetLabel(summary) + '</small><strong>' +
    escapeHtml(formatRange(summary.amount)) + '</strong><span class="detail-link">查看预算</span>';
  byId("trip-source").textContent = trip.source.label;
  document.title = trip.name + " · 行程手册";
}

function dayButton(day, selected) {
  const count = dayTiming(day).filter(hasTimingRisk).length;
  const label = day.id + " " + weekday(day.id) + (count ? "，" + count + " 处时间需留意" : "");
  return '<button class="date-tab' + (count ? ' has-time-risk' : '') + '" type="button" data-action="day" data-value="' + escapeHtml(day.id) +
    '" aria-label="' + escapeHtml(label) + '" aria-pressed="' + selected +
    '"><strong>' + monthDay(day.id) + '</strong><span>' +
    weekday(day.id) + '</span></button>';
}

function renderDates() {
  dates.innerHTML = '<button class="date-tab" type="button" data-action="day" data-value="" aria-pressed="' +
    (state.dayId === null) + '"><strong>全程</strong></button>' +
    state.trip.days.map((day) => dayButton(day, day.id === state.dayId)).join("");
}

function renderOverview() {
  return '<header class="section-heading"><div><h2>全程安排</h2><p>选一天查看时间与停靠站点</p></div></header>' +
    '<ul class="day-list">' + state.trip.days.map((day) =>
      '<li><button class="day-card" type="button" data-action="day" data-value="' + day.id + '">' +
        '<span class="day-date"><strong>' + monthDay(day.id) + '</strong><span>' + weekday(day.id) + '</span></span>' +
        '<span class="day-main"><strong>' + escapeHtml(day.title) + '</strong><span class="day-summary">' +
        escapeHtml(day.summary) + '</span>' + (day.overnight ? '<span class="day-overnight">' +
        escapeHtml(day.overnight) + '</span>' : '') + '</span><span class="chevron" aria-hidden="true"></span></button></li>'
    ).join("") + '</ul>';
}

function action(label, name, value = "", style = "outline") {
  return '<button type="button" class="' + style + '" data-action="' + name + '" data-value="' + escapeHtml(value) +
    '">' + escapeHtml(label) + '</button>';
}

function externalLink(label, href, className = "") {
  return '<a class="' + className + '" href="' + escapeHtml(href) + '" target="_blank" rel="noopener noreferrer">' +
    escapeHtml(label) + '</a>';
}

function savedXiaohongshuLinks(saved) {
  return saved.map((note, index) => {
    const label = note.label || (saved.length === 1 ? "小红书帖子" : "小红书帖子 " + (index + 1));
    return '<li>' + externalLink(label, note.url) +
      '<button type="button" class="text-button xiaohongshu-remove" data-xhs-remove="' + escapeHtml(note.id) +
      '" aria-label="' + escapeHtml("移除「" + label + "」") + '">移除</button></li>';
  }).join("");
}

function renderXiaohongshu(place, placeId, surface) {
  const notes = window.travelXiaohongshu?.(place, placeId);
  if (!notes) return "";

  const posts = notes.posts.map((post) => '<li>' + externalLink(post.title, post.url) +
    '<small>' + escapeHtml(new Intl.NumberFormat("zh-CN").format(post.likes) + " 赞 · 核对于 " + post.checkedAt) +
    '</small></li>').join("");
  const appLabel = "用 App 搜索「" + notes.keyword + "」";
  const webLabel = "网页版搜索「" + notes.keyword + "」";
  const saved = notes.saved ?? [];
  const feedbackId = "xiaohongshu-feedback-" + surface;
  const editor = notes.attractionKey ? '<ul class="xiaohongshu-posts xiaohongshu-saved" aria-label="已保存的帖子"' +
    (saved.length ? '' : ' hidden') + '>' + savedXiaohongshuLinks(saved) + '</ul>' +
    '<details class="xiaohongshu-add"><summary>添加帖子链接</summary>' +
    '<form class="xiaohongshu-form"><label>小红书分享链接<textarea name="share" rows="2" maxlength="8000" ' +
    'aria-describedby="' + feedbackId + '" spellcheck="false" autocapitalize="none" placeholder="链接或整段分享文字"></textarea></label>' +
    '<label>备注（选填）<input name="title" type="text" maxlength="80" placeholder="例如：日落拍照机位"></label>' +
    '<button class="outline" type="submit">保存链接</button>' +
    '<p class="xiaohongshu-storage-note">链接保存在当前设备的浏览器里。</p></form></details>' +
    '<p class="xiaohongshu-feedback" id="' + feedbackId + '" role="status"' + (notes.storageBlocked
      ? ' data-error>此浏览器暂时无法保存链接。' : '>') + '</p>' : '';
  return '<section class="xiaohongshu"' + (notes.attractionKey
    ? ' data-attraction-key="' + escapeHtml(notes.attractionKey) + '"' : '') + '><h4>小红书旅行笔记</h4>' +
    editor +
    (posts ? '<ul class="xiaohongshu-posts">' + posts + '</ul>' : '') +
    '<div class="xiaohongshu-actions">' +
    (notes.appUrl ? '<a class="outline xiaohongshu-app" href="' + escapeHtml(notes.appUrl) +
      '" aria-label="' + escapeHtml(appLabel) + '">用 App 搜索</a>' : '') +
    '<a class="outline xiaohongshu-search" href="' + escapeHtml(notes.searchUrl) + '" aria-label="' + escapeHtml(webLabel) +
    '" target="_blank" rel="noopener noreferrer">网页版搜索</a></div></section>';
}

function updateSavedXiaohongshu(key, saved) {
  for (const section of document.querySelectorAll(".xiaohongshu[data-attraction-key]")) {
    if (section.dataset.attractionKey !== key) continue;
    const list = section.querySelector(".xiaohongshu-saved");
    list.innerHTML = savedXiaohongshuLinks(saved);
    list.hidden = saved.length === 0;
  }
}

function xiaohongshuFeedback(section, message, error = false) {
  const feedback = section.querySelector(".xiaohongshu-feedback");
  feedback.textContent = message;
  feedback.toggleAttribute("data-error", error);
}

function bindXiaohongshu() {
  const store = window.travelXiaohongshuSaved;
  if (!store) return;
  const storageMessage = "此浏览器暂时无法保存链接。";

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!form.matches(".xiaohongshu-form")) return;
    event.preventDefault();
    const section = form.closest(".xiaohongshu");
    const key = section.dataset.attractionKey;
    const share = form.elements.namedItem("share");
    const title = form.elements.namedItem("title");
    const result = store.add(key, share.value, title.value);
    if (result.status !== "ok") {
      const message = {
        invalid: "请粘贴小红书帖子的分享链接或整段分享文字。",
        duplicate: "这条帖子已经保存。",
      }[result.status];
      if (message) {
        share.setAttribute("aria-invalid", "true");
        share.focus();
      }
      xiaohongshuFeedback(section, message ?? storageMessage, true);
      return;
    }
    updateSavedXiaohongshu(key, result.saved);
    form.reset();
    share.removeAttribute("aria-invalid");
    form.closest("details").open = false;
    section.querySelector("summary").focus({ preventScroll: true });
    xiaohongshuFeedback(section, "已保存。");
  });

  document.addEventListener("input", (event) => {
    const share = event.target;
    if (!share.matches('.xiaohongshu-form textarea[aria-invalid="true"]')) return;
    share.removeAttribute("aria-invalid");
    xiaohongshuFeedback(share.closest(".xiaohongshu"), "");
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-xhs-remove]");
    if (!button) return;
    const section = button.closest(".xiaohongshu");
    const key = section.dataset.attractionKey;
    const result = store.remove(key, button.dataset.xhsRemove);
    if (result.status !== "ok") {
      xiaohongshuFeedback(section, storageMessage, true);
      return;
    }
    updateSavedXiaohongshu(key, result.saved);
    (section.querySelector(".xiaohongshu-saved a") ?? section.querySelector("summary")).focus({ preventScroll: true });
    xiaohongshuFeedback(section, "已移除。");
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== null && !store.matchesStorageKey(event.key)) return;
    const keys = new Set([...document.querySelectorAll(".xiaohongshu[data-attraction-key]")]
      .map((section) => section.dataset.attractionKey));
    for (const key of keys) {
      const result = store.read(key);
      if (result.status === "ok") updateSavedXiaohongshu(key, result.saved);
    }
  });
}

function mapsUrl(action, parameters) {
  const url = new URL("https://www.google.com/maps/" + action + "/");
  url.searchParams.set("api", "1");
  for (const [key, value] of Object.entries(parameters)) url.searchParams.set(key, value);
  return url.href;
}

function mapsPlaceQuery(place) {
  if (place.navigation) return place.navigation;
  if (place.area && Number.isFinite(place.lat) && Number.isFinite(place.lng)) {
    return place.lat + "," + place.lng;
  }
  return place.address?.split(" · ")[0] || place.name;
}

function navigationLink(place) {
  if (!place) return "";
  const query = mapsPlaceQuery(place);
  const area = place.area && !place.navigation;
  const url = area ? mapsUrl("search", { query }) : mapsUrl("dir", { destination: query, dir_action: "navigate" });
  return externalLink(area ? "在 Google Maps 查看区域" : "Google Maps 导航", url, "outline maps-link");
}

function dailyGroundStops(day, places) {
  const routes = [];
  let stops = [];
  let previousVia = [];
  function addStop(placeId) {
    const place = places[placeId];
    if (!place) return;
    const query = mapsPlaceQuery(place);
    if (query && stops.at(-1)?.query !== query) {
      stops.push({ id: placeId, query, name: place.attraction?.label ?? place.name });
    }
  }

  for (const event of day.events) {
    if (event.type === "flight") {
      addStop(event.from);
      if (stops.length > 1) routes.push(stops);
      stops = [];
      addStop(event.to);
      previousVia = [];
      continue;
    }
    // A named break may also be listed as a separate time-axis card after its parent drive.
    if (!event.from && !event.to && previousVia.includes(event.place)) continue;
    for (const placeId of [event.from, ...(event.via ?? []), event.place, event.to]) addStop(placeId);
    if (event.place || event.from || event.to) previousVia = event.via ?? [];
  }
  if (stops.length > 1) routes.push(stops);
  return routes;
}

function mapsRouteUrl(stops) {
  const parameters = { origin: stops[0].query, destination: stops.at(-1).query };
  const via = stops.slice(1, -1).map((stop) => stop.query);
  if (via.length) parameters.waypoints = via.join("|");
  return mapsUrl("dir", parameters);
}

let mapRouteLegs = [];

function describeDayLegs(dayId, groups, estimates, keyPrefix = "") {
  let order = 0;
  return groups.flatMap((stops, groupIndex) => stops.slice(1).map((to, index) => {
    const from = stops[index];
    const estimate = estimates[from.id + ">" + to.id] ?? {};
    const leg = describeRouteLeg(keyPrefix + groupIndex + ":" + index, from, to, estimate);
    return { ...leg, dayId, order: ++order };
  }));
}

function renderDayRoute() {
  const target = byId("day-route");
  const day = getDay();
  const scope = state.trip.id + ":" + (day?.id ?? "");
  if (target.dataset.scope === scope) return;
  target.dataset.scope = scope;

  const groups = day ? dailyGroundStops(day, state.trip.places) : [];
  const checks = dayTiming(day, groups);
  const tripEstimates = window.travelLegEstimates?.[state.trip.id] ?? {};
  const estimates = day ? tripEstimates[day.id] ?? {} : {};
  const dayLegs = day ? describeDayLegs(day.id, groups, estimates) : [];
  mapRouteLegs = day ? dayLegs : state.trip.days.flatMap((item) =>
    describeDayLegs(item.id, dailyGroundStops(item, state.trip.places), tripEstimates[item.id] ?? {}, item.id + ":"));
  byId("map-route-hint").hidden = mapRouteLegs.length === 0;
  renderMapRouteSummary(dayLegs);
  const simulationButton = simulator?.render(state.trip, day, groups) ? action("临时重算", "route-simulator") : "";
  renderTimingPanel(day, checks);
  renderRouteTimes(day, dayLegs, checks, estimates.planNote);
  const segments = [];
  for (const stops of groups) {
    // A mobile browser accepts up to three waypoints, plus the endpoints.
    for (let i = 0; i < stops.length - 1; i += 4) segments.push(stops.slice(i, i + 5));
  }
  target.hidden = segments.length === 0 && checks.length === 0 && !simulationButton;
  if (target.hidden) {
    target.replaceChildren();
    return;
  }

  const label = "在 Google Maps 打开当天路线";
  const timeButton = action("距离与用时", "route-times");
  const riskCount = checks.filter(hasTimingRisk).length;
  const timingButton = checks.length
    ? action("时间检查" + (riskCount ? " · " + riskCount + " 处" : ""), "route-timing", "",
      riskCount ? "outline timing-alert" : "outline")
    : "";
  if (segments.length === 0) {
    target.innerHTML = '<div class="day-route-actions">' + timingButton + simulationButton + '</div>';
    return;
  }
  const flightNote = day.events.some((event) => event.type === "flight")
    ? '<p>这里打开当天的地面路线。航班见时间轴。</p>' : '';
  if (segments.length === 1) {
    target.innerHTML = '<div class="day-route-actions">' +
      externalLink(label, mapsRouteUrl(segments[0]), "outline maps-link") + timeButton + timingButton +
      simulationButton + '</div>' + flightNote;
    return;
  }

  const links = segments.map((stops, index) => {
    const title = "第 " + (index + 1) + " 段 · " + stops[0].name + " → " + stops.at(-1).name;
    const via = stops.slice(1, -1).map((stop) => stop.name).join("、");
    return '<li>' + externalLink(title, mapsRouteUrl(stops)) +
      (via ? '<span>途经 ' + escapeHtml(via) + '</span>' : '') + '</li>';
  }).join("");
  target.innerHTML = '<div class="day-route-actions"><details><summary class="outline maps-link">' + label +
    '</summary><p>当天共 ' + segments.length + ' 段，按顺序打开。</p><ol>' + links + '</ol></details>' +
    timeButton + timingButton + simulationButton + '</div>' + flightNote;
}

function travelDuration(minutes) {
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const remainder = rounded % 60;
  if (!hours) return remainder + " 分钟";
  return hours + " 小时" + (remainder ? " " + remainder + " 分钟" : "");
}

function travelDurationRange([low, high]) {
  return (low === high ? travelDuration(low) : travelDuration(low) + "–" + travelDuration(high)).trim();
}

function hasTimingRisk(check) {
  return check.status === "late" || check.status === "tight";
}

function dayTiming(day, groups) {
  if (!day || !window.evaluateTravelTiming) return [];
  const checks = window.travelTimingPlans?.[state.trip.id]?.[day.id] ?? [];
  if (checks.length === 0) return [];
  const estimates = window.travelLegEstimates?.[state.trip.id]?.[day.id] ?? {};
  return window.evaluateTravelTiming(checks, groups ?? dailyGroundStops(day, state.trip.places), estimates);
}

function timeStatus(check) {
  return { late: "可能赶不上", tight: "时间偏紧", ok: "有余量", unknown: "到达目标" }[check.status];
}

function planningClock(minutes, zone = "PT") {
  const clock = ((minutes % 1440) + 1440) % 1440;
  const prefix = minutes < 0 ? "前一天 " : minutes >= 1440 ? "次日 " : "";
  return prefix + String(Math.floor(clock / 60)).padStart(2, "0") + ":" +
    String(clock % 60).padStart(2, "0") + " " + zone;
}

function timingBadge(status, label) {
  return '<span class="timing-badge" data-status="' + escapeHtml(status) + '">' + escapeHtml(label) + '</span>';
}

function renderTimingCard(check) {
  const zone = check.zone ?? "PT";
  const from = state.trip.places[check.path[0]]?.name;
  const destination = state.trip.places[check.path.at(-1)]?.name;
  const deadline = Number.isFinite(check.deadlineMinutes) ? planningClock(check.deadlineMinutes, zone) : "";
  const cutoff = Number.isFinite(check.latestMinutes) ? planningClock(check.latestMinutes, zone) : "";
  const critical = check.kind !== "plan";
  const buffer = check.buffer ?? 0;
  const basis = [];
  if (Number.isFinite(check.plannedMinutes)) basis.push("按 " + planningClock(check.plannedMinutes, zone) + " 出发");
  if (deadline) basis.push(deadline + " 前到 " + destination);
  if (deadline && Number.isFinite(check.plannedMinutes) && check.deadlineMinutes >= check.plannedMinutes) {
    basis.push("时段留 " + travelDuration(check.deadlineMinutes - check.plannedMinutes));
  }
  if (check.travel) basis.push("交通约 " + travelDurationRange(check.travel));
  if (buffer > 0) basis.push("另留 " + travelDuration(buffer));

  let margin = "";
  if (check.status === "late") {
    margin = "按较快估算也差 " + travelDuration(-check.bestSlack);
  } else if (Number.isFinite(check.slack)) {
    margin = check.slack < 0 ? "按用时上限还差 " + travelDuration(-check.slack) :
      "按用时上限还剩 " + travelDuration(check.slack);
  }
  const latest = cutoff ? '<div class="timing-cutoff"><span>' + (critical ? "建议最晚出发" : "按此目标最晚出发") + '</span><strong>' +
    escapeHtml(cutoff) + '</strong><p>从 ' + escapeHtml(from) + ' 出发</p></div>' : "";
  const manual = critical && check.path.length === 1 && deadline ? '<label class="timing-manual">' +
    '到航站楼预计用时（分钟）<input class="timing-input" type="number" inputmode="numeric" min="1" max="1440" step="1"' +
    ' data-arrival="' + check.deadlineMinutes + '" data-buffer="' + buffer + '" data-zone="' + escapeHtml(zone) +
    '"></label><p class="timing-manual-result" aria-live="polite">填入从实际起点到航站楼的总用时，即可倒推。</p>' : "";
  const checkpoint = check.checkpoint?.note ? '<p class="timing-note">' + escapeHtml(check.checkpoint.note) + '</p>' : "";
  const note = check.note || check.sourceUrl ? '<p class="timing-note">' + escapeHtml(check.note) +
    (check.sourceUrl ? ' ' + externalLink("参考", check.sourceUrl) : '') + '</p>' : "";

  return '<li class="timing-check" data-id="' + escapeHtml(check.id) + '" data-status="' + escapeHtml(check.status) +
    '"><div class="timing-check-heading"><strong>' + escapeHtml(check.title) + '</strong>' +
    timingBadge(check.status, timeStatus(check)) + '</div>' + latest +
    (basis.length ? '<p class="timing-basis">' + escapeHtml(basis.join(" · ")) + '</p>' : '') +
    (margin ? '<p class="timing-margin">' + escapeHtml(margin) + '</p>' : '') + checkpoint + note + manual + '</li>';
}

function renderTimingPanel(day, checks) {
  const panel = byId("route-timing");
  panel.open = false;
  panel.hidden = checks.length === 0;
  if (panel.hidden) {
    panel.replaceChildren();
    return;
  }
  const risk = checks.filter(hasTimingRisk).length;
  const label = risk ? risk + " 处时间需留意" : checks.length + " 项到达目标";
  panel.innerHTML = '<summary><span>' + monthDay(day.id) + ' 时间检查</span> <strong class="route-time-total">' +
    escapeHtml(label) + '</strong></summary><div class="route-times-body"><ol aria-label="当天时间检查">' +
    checks.map(renderTimingCard).join("") +
    '</ol><p class="route-times-note">按交通估算上限与额外缓冲倒推，最晚出发时间向前取整到 5 分钟。按上限余量少于 15 分钟的时段标为偏紧。</p></div>';
}

function describeRouteLeg(key, from, to, estimate) {
  const modeLabel = {
    drive: "开车", transit: "公交／轨道", walk: "步行", mixed: "混合交通",
  }[estimate.mode] ?? "交通待确认";
  const range = amountRange(estimate.minutes);
  const hasDistance = Number.isFinite(estimate.miles);
  const miles = hasDistance
    ? new Intl.NumberFormat("zh-CN", { maximumFractionDigits: estimate.miles < 1 ? 2 : 1 }).format(estimate.miles)
    : null;
  const distancePrefix = estimate.distanceKind === "straight" ? "直线约 " : "约 ";
  const approximate = estimate.distanceKind === "approximate" ? "（粗估）" : "";
  const compactMinutes = range && (range[0] === range[1] ? range[0] : range.join("–"));
  return {
    key, fromId: from.id, toId: to.id, fromName: from.name, toName: to.name,
    mode: estimate.mode, modeLabel, miles: hasDistance ? estimate.miles : null, range,
    distance: miles === null ? "距离待估" : distancePrefix + miles + " 英里" + approximate,
    duration: range ? "约 " + travelDurationRange(range) : "用时待估",
    compactDistance: miles === null ? "距离待估" : distancePrefix + miles + " mi",
    compactDuration: range ? compactMinutes + " 分" : "用时待估",
    detail: estimate.detail, sourceUrl: estimate.sourceUrl,
  };
}

function renderMapRouteSummary(legs) {
  const summary = byId("map-route-summary");
  const list = summary.querySelector("ol");
  summary.hidden = legs.length === 0;
  byId("map-route-summary-count").textContent = legs.length + " 段";
  list.innerHTML = legs.map(({ fromName, toName, modeLabel, distance, duration }) =>
    '<li><strong class="map-route-summary-stop">' + escapeHtml(fromName + " → " + toName) +
    '</strong><span class="map-route-summary-values"><span>' + escapeHtml(modeLabel) + '</span><span>' +
    escapeHtml(distance) + '</span><strong>' + escapeHtml(duration) + '</strong></span></li>').join("");
  list.scrollTop = 0;
}

function renderRouteLeg(leg, risk) {
  const { fromId, toId, fromName, toName, mode, modeLabel, miles, range, distance, duration, detail, sourceUrl } = leg;
  return '<li class="route-leg" data-from="' + escapeHtml(fromId) + '" data-to="' + escapeHtml(toId) +
    '" data-mode="' + escapeHtml(mode) + '"' + (risk ? ' data-risk="' + risk + '"' : '') +
    (miles === null ? '' : ' data-miles="' + miles + '"') +
    (range ? ' data-min-minutes="' + range[0] + '" data-max-minutes="' + range[1] + '"' : '') +
    '><div class="route-leg-top"><strong>' + escapeHtml(fromName + " → " + toName) +
    '</strong><span class="route-leg-mode">' + modeLabel + '</span></div><p class="route-leg-values"><span>' +
    distance + '</span><strong>' + duration + '</strong></p>' +
    (risk ? '<p class="route-leg-flag">' + timingBadge(risk, risk === "late" ? "相关时段可能赶不上" : "相关时段偏紧") + '</p>' : '') +
    (detail ? '<p class="route-leg-note">' + escapeHtml(detail) +
    (sourceUrl ? ' · ' + externalLink("参考", sourceUrl) : '') + '</p>' : '') + '</li>';
}

function renderRouteTimes(day, legs, checks, planNote) {
  const panel = byId("route-times");
  panel.open = false;
  panel.hidden = legs.length === 0;
  if (panel.hidden) {
    panel.replaceChildren();
    return;
  }
  const risks = new Map();
  for (const check of checks.filter(hasTimingRisk)) {
    for (const key of check.legKeys) {
      if (risks.get(key) !== "late") risks.set(key, check.status);
    }
  }
  const total = [0, 0];
  let estimated = 0;
  const rows = legs.map((leg) => {
    const { range } = leg;
    if (range) {
      estimated++;
      total[0] += range[0];
      total[1] += range[1];
    }
    return renderRouteLeg(leg, risks.get(leg.key));
  });
  const totalText = estimated === 0 ? "在途时间待估" :
    (estimated === rows.length ? "在途约 " : "已估 " + estimated + "/" + rows.length + " 段 · 约 ") + travelDurationRange(total);
  panel.innerHTML = '<summary><span>' + monthDay(day.id) + ' 分段距离与用时</span> <strong class="route-time-total"' +
    (estimated ? ' data-min-minutes="' + total[0] + '" data-max-minutes="' + total[1] + '"' : '') +
    '>' + totalText + '</strong></summary><div class="route-times-body">' +
    (planNote ? '<p class="route-plan-note">' + escapeHtml(planNote) + '</p>' : '') +
    '<ol aria-label="当天各段地面行程">' + rows.join("") + '</ol>' +
    '<p class="route-times-note">合计为站间交通时间。候车与换乘见各段说明，出发前以当时路况和班次为准。</p></div>';
}

function renderEventBody(event) {
  const placeId = event.place ?? event.to ?? event.from;
  const place = eventPlace(event);
  const address = placeAddress(place);
  const costs = eventExpenses(event);
  const hasMap = canMap(event);
  const hasActions = place || hasMap || costs.length || event.url;
  return (address ? '<p class="address">' + escapeHtml(address) + '</p>' : '') +
    (event.detail ? '<p>' + escapeHtml(event.detail) + '</p>' : '') +
    (hasActions ? '<div class="event-actions">' +
      (hasMap ? action("在地图查看", "event-map", event.id) : "") +
      navigationLink(place) +
      (costs.length ? action("相关费用", "event-cost", event.id) : "") +
      (event.url ? externalLink("查看资料", event.url, "outline") : "") + '</div>' : '') +
    renderXiaohongshu(place, placeId, "timeline");
}

function renderEvent(event, numbers, checks) {
  const selected = event.id === state.eventId;
  const address = placeAddress(eventPlace(event));
  const immediatelyUseful = !selected && address && event.type === "stay" ? address : "";
  const meta = [typeLabels[event.type], event.status, departureDuration(event.schedule), immediatelyUseful].filter(Boolean);
  const alerts = checks.filter((check) => check.eventId === event.id).map((check) => {
    const zone = check.zone ?? "PT";
    const risk = hasTimingRisk(check) ? timingBadge(check.status, timeStatus(check)) : "";
    if (check.kind === "plan") return risk;
    if (Number.isFinite(check.latestMinutes)) {
      const place = state.trip.places[check.path[0]];
      const origin = place?.attraction?.label ?? place?.name;
      return risk + timingBadge(check.status, "建议最晚 " + planningClock(check.latestMinutes, zone) +
        (origin ? " 从 " + origin : "") + " 出发");
    }
    return risk + (Number.isFinite(check.deadlineMinutes)
      ? timingBadge("unknown", planningClock(check.deadlineMinutes, zone) + " 前到")
      : "");
  }).join("");
  const number = numbers.get(event.id);
  const key = escapeHtml(event.id);
  return '<li id="event-' + key + '"' + (selected ? ' class="selected"' : '') + '><button class="event-open" ' +
    'type="button" data-action="event" data-value="' + key + '" aria-expanded="' + selected +
    '" aria-controls="event-detail-' + key + '">' +
    '<span class="event-time">' + escapeHtml(eventTime(event)) + '</span>' +
    '<span class="event-number' + (number ? '' : ' empty') + '" aria-hidden="true">' + (number ?? "") + '</span>' +
    '<span class="event-main"><strong>' + escapeHtml(event.title) + '</strong><span class="event-meta">' +
    escapeHtml(meta.join(" · ")) + '</span>' + (alerts ? '<span class="event-timing">' + alerts + '</span>' : '') +
    '</span></button><div class="event-body" id="event-detail-' + key + '"' +
    (selected ? '' : ' hidden') + '>' + (selected ? renderEventBody(event) : '') + '</div></li>';
}

function renderItinerary() {
  const day = getDay();
  if (!day) {
    itinerary.innerHTML = renderOverview();
    return;
  }
  const numbers = window.travelStopNumbers?.(state.trip, day.id) ?? new Map();
  const checks = dayTiming(day);
  itinerary.innerHTML = '<header class="section-heading"><div><h2>' + escapeHtml(day.title) + '</h2><p>' +
    escapeHtml(day.id + " " + weekday(day.id) + (state.trip.timeZone === "America/Los_Angeles" ? " · 当地时间 PT" : "") +
    (day.overnight ? " · " + day.overnight : "")) +
    '</p></div></header><ol class="timeline">' + day.events.map((event) => renderEvent(event, numbers, checks)).join("") + '</ol>';
}

function expenseEvent(expense, wantedDay = null) {
  if (expense.event) return findEvent(expense.event);
  const days = wantedDay ? state.trip.days.filter((day) => day.id === wantedDay) : state.trip.days;
  for (const day of days) {
    const event = day.events.find((item) => item.costIds?.includes(expense.id));
    if (event) return { day, event };
  }
  return null;
}

function renderExpense(expense) {
  const related = expenseEvent(expense, state.budgetDay);
  const meta = [expense.basis, expense.status, expense.asOf ? "查价 " + expense.asOf : "", expense.note].filter(Boolean);
  return '<li class="expense" id="cost-' + escapeHtml(expense.id) + '"><strong>' + escapeHtml(expense.title) +
    '</strong><strong class="amount">' + escapeHtml(formatRange(amountRange(expense.amount))) +
    '</strong>' + (meta.length ? '<small>' + escapeHtml(meta.join(" · ")) + '</small>' : '') +
    (related ? action("查看相关行程", "jump", related.event.id, "text-button") : '') +
    (expense.url ? '<small>' + externalLink("价格资料", expense.url) + '</small>' : '') + '</li>';
}

function expenseGroups(expenses, groupByCategory = true, name = "跨日费用与全程预留") {
  const groups = new Map();
  for (const expense of expenses) {
    const category = groupByCategory ? expense.category : name;
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(expense);
  }
  return Array.from(groups, ([category, items]) => {
    const total = summarize(items);
    const label = total.amount
      ? '<span>' + (total.unknown ? '已知 ' : '') + escapeHtml(formatRange(total.amount)) + '</span>' : '';
    return '<section class="expense-group"><h3>' + escapeHtml(category) + label + '</h3><ul class="expense-list">' +
      items.map(renderExpense).join("") + '</ul></section>';
  }).join("");
}

function renderBudget() {
  const { trip, budgetDay } = state;
  const expenses = budgetDay ? trip.expenses.filter((expense) => expense.day === budgetDay) : trip.expenses;
  const summary = summarize(expenses);
  const scope = budgetDay ? budgetDay + " 当日" : "全程";
  const label = summary.unknown ? (budgetDay ? "当日已知小计" : desktopBudgetLabel(summary)) : scope + "预算";
  const notes = [];
  if (summary.unknown) {
    const missing = expenses.filter((item) => !amountRange(item.amount)).map((item) => item.title);
    notes.push("待补报价 " + missing.join("、"));
  }
  if (budgetDay) notes.push("跨日费用和全程预留另列");
  if (!budgetDay && trip.budgetNote) notes.push(trip.budgetNote);
  const amount = expenses.length ? formatRange(summary.amount) : "当日暂无金额";
  const options = trip.days.map((day) => '<option value="' + day.id + '"' + (budgetDay === day.id ? ' selected' : '') + '>' +
    day.id + " " + weekday(day.id) + '</option>').join("");
  budget.innerHTML = '<div class="budget-panel"><header class="section-heading"><div><h2>预算明细</h2><p>' +
    escapeHtml(trip.name + " · " + trip.people + " 人 · " + trip.currency) + '</p></div>' +
    action("返回行程", "view", "itinerary") + '</header><label class="budget-filter" for="budget-day">统计范围' +
    '<span class="select-wrap"><select id="budget-day"><option value="">全程</option>' + options +
    '</select></span></label><div class="budget-summary"><span>' + escapeHtml(label) + '</span><strong>' + escapeHtml(amount) +
    '</strong>' + (notes.length ? '<p>' + escapeHtml(notes.join("。")) + '</p>' : '') + '</div>' + expenseGroups(expenses) +
    (budgetDay ? expenseGroups(trip.expenses.filter((expense) => !expense.day), false) : '') + '</div>';
}

function renderMapDetail() {
  const day = getDay();
  const event = findEvent(state.eventId)?.event;
  const pinnedPlace = state.trip.places[state.placeId];
  const place = pinnedPlace ?? window.travelMapPlace?.(state.trip, event);
  byId("map-subtitle").textContent = day ? monthDay(day.id) + " " + day.title : "全程 · " + state.trip.days.length + " 天";
  byId("reset-map").textContent = day ? "重看当天" : "重看全程";
  byId("full-map").hidden = !day;
  const detail = byId("map-detail");
  detail.hidden = !place;
  if (detail.hidden) {
    detail.replaceChildren();
    return;
  }
  const attraction = place?.attraction;
  const placeId = state.placeId ?? (attraction && Object.keys(state.trip.places).find((id) => state.trip.places[id] === place));
  const title = pinnedPlace?.name ?? event?.title ?? place.name;
  const time = event && [eventTime(event), departureDuration(event.schedule)].filter(Boolean).join(" · ");
  const address = placeAddress(place);
  detail.innerHTML =
    (attraction?.category ? '<p class="attraction-category">' + escapeHtml(attraction.category) + '</p>' : '') +
    '<h3>' + escapeHtml(title) + '</h3>' +
    (address ? '<p class="address">' + escapeHtml(address) + '</p>' : '') +
    '<div class="map-detail-actions">' + navigationLink(place) +
    (event ? action("回到这站", "jump", event.id) : '') + '</div>' +
    (attraction?.summary ? '<p class="attraction-summary">' + escapeHtml(attraction.summary) + '</p>' : '') +
    (attraction?.tip ? '<p>' + escapeHtml(attraction.tip) + '</p>' : '') +
    (attraction?.url ? '<p>' + externalLink("官方到访信息", attraction.url) + '</p>' : '') +
    renderXiaohongshu(place, placeId, "map") +
    (time || event?.detail ? '<div class="map-event-context">' +
      (time ? '<strong>' + escapeHtml((attraction ? "行程安排 · " : "") + time) + '</strong>' : '') +
      (event?.detail ? '<p>' + escapeHtml(event.detail) + '</p>' : '') + '</div>' : '');
}

function renderMapStatus(status) {
  const element = byId("map-status");
  element.hidden = status === "ready";
  element.innerHTML = status === "error" ? '底图加载失败。仍可查看行程与已定位的站点。' +
    action("重试", "retry-map") : status === "loading" ? '正在加载底图…' : '';
}

const geo = window.L && window.createTravelMap?.({
  element: byId("map"),
  onStatus: renderMapStatus,
  onSelect(eventId, dayId, placeId) {
    selectEvent(eventId, { dayId, placeId, scroll: !mobile.matches && state.view !== "budget", fromMap: true });
    if (mobile.matches) byId("map-detail").scrollIntoView({ block: "nearest" });
  },
});

function updateMap(fit = false) {
  renderMapDetail();
  renderDayRoute();
  geo?.render(state.trip, state.dayId, state.eventId, fit, state.placeId, mapRouteLegs);
  if (!geo) renderMapStatus("error");
}

function showView(view, scroll = false) {
  state.view = view;
  workspace.dataset.view = view;
  for (const button of mobileNav.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.value === view));
  }
  if (view === "budget") renderBudget();
  requestAnimationFrame(() => {
    geo?.resize();
    if (!scroll) return;
    if (scroll === "dates") {
      dates.scrollIntoView({ block: "start" });
    } else if (view === "itinerary" && state.eventId) {
      scrollToEvent(state.eventId);
    } else {
      (view === "map" ? mapPanel : view === "budget" ? budget : itinerary).scrollIntoView({ block: "start" });
    }
  });
}

function scrollToEvent(eventId, focus = false) {
  const row = byId("event-" + eventId);
  if (!row) return;
  row.scrollIntoView({ block: "nearest" });
  if (focus) row.querySelector("button")?.focus({ preventScroll: true });
}

function selectDay(dayId) {
  state.dayId = dayId;
  state.eventId = null;
  state.placeId = null;
  state.budgetDay = dayId;
  renderDates();
  renderItinerary();
  if (state.view === "budget") renderBudget();
  updateMap(true);
}

function selectEvent(eventId, { dayId, placeId = null, scroll = false, focus = false, fromMap = false, toggle = false } = {}) {
  const match = findEvent(eventId);
  if (!match && !placeId) return;
  const selectedDay = dayId ?? match?.day.id ?? state.dayId;
  const changedDay = selectedDay !== state.dayId;
  if (changedDay) {
    state.dayId = selectedDay;
    renderDates();
  }
  state.eventId = toggle && state.eventId === eventId ? null : eventId;
  state.placeId = placeId;
  renderItinerary();
  updateMap(changedDay && !fromMap);
  if (!fromMap && state.eventId) geo?.focus(state.eventId);
  if (scroll) scrollToEvent(eventId, focus);
  else if (focus) byId("event-" + eventId)?.querySelector("button")?.focus({ preventScroll: true });
}

function bindControls() {
  tripChoice.addEventListener("change", () => {
    state.trip = trips.find((trip) => trip.id === tripChoice.value) ?? state.trip;
    renderTrip();
    showView("itinerary");
    selectDay(null);
  });
  document.addEventListener("change", (event) => {
    if (event.target.id !== "budget-day") return;
    state.budgetDay = event.target.value || null;
    renderBudget();
    byId("budget-day").focus({ preventScroll: true });
  });
  byId("route-timing").addEventListener("input", (event) => {
    const input = event.target;
    if (!input.matches(".timing-input")) return;
    const result = input.closest(".timing-check").querySelector(".timing-manual-result");
    const travel = input.valueAsNumber;
    if (!Number.isInteger(travel) || travel <= 0 || travel > 1440) {
      result.textContent = "填入从实际起点到航站楼的总用时，即可倒推。";
      return;
    }
    const latest = Math.floor((Number(input.dataset.arrival) - travel - Number(input.dataset.buffer)) / 5) * 5;
    result.textContent = "建议最晚 " + planningClock(latest, input.dataset.zone) + " 出发";
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const { action: command, value } = button.dataset;
    switch (command) {
      case "day": {
        const fromDates = dates.contains(button);
        const fromMobileOverview = mobile.matches && itinerary.contains(button);
        selectDay(value || null);
        if (fromDates || fromMobileOverview) {
          dates.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
          if (fromMobileOverview) dates.scrollIntoView({ block: "start" });
        } else if (!mapPanel.contains(button)) {
          const firstEvent = itinerary.querySelector(".event-open");
          firstEvent?.focus({ preventScroll: true });
          itinerary.scrollIntoView({ block: "start" });
        }
        break;
      }
      case "event":
        selectEvent(value, { toggle: true, focus: true });
        break;
      case "event-map":
        showView("map", mobile.matches);
        requestAnimationFrame(() => geo?.focus(value));
        break;
      case "event-cost": {
        const match = findEvent(value);
        const cost = match && eventExpenses(match.event)[0];
        state.budgetDay = cost?.day ? match.day.id : null;
        showView("budget", true);
        requestAnimationFrame(() => byId("cost-" + cost?.id)?.scrollIntoView({ block: "nearest" }));
        break;
      }
      case "jump":
        showView("itinerary");
        selectEvent(value, { scroll: true, focus: true });
        break;
      case "view": {
        const comingBack = value === "itinerary" && state.view === "budget";
        const fromMobileTab = mobile.matches && mobileNav.contains(button);
        if (value === "budget" && state.view !== "budget") state.budgetDay = state.dayId;
        showView(value, fromMobileTab ? "dates" : comingBack || button.id === "budget-shortcut");
        break;
      }
      case "reset-map":
        geo?.reset();
        break;
      case "route-times":
      case "route-timing":
      case "route-simulator": {
        const panel = byId(command);
        panel.open = true;
        panel.scrollIntoView({ block: "start" });
        panel.querySelector("summary")?.focus({ preventScroll: true });
        break;
      }
      case "zoom-in":
        geo?.zoomIn();
        break;
      case "zoom-out":
        geo?.zoomOut();
        break;
      case "retry-map":
        geo?.retry();
        break;
    }
  });
}

if (state.trip) {
  tripChoice.replaceChildren(...trips.map((trip) => new Option(trip.name, trip.id)));
  tripChoice.value = state.trip.id;
  renderTrip();
  const initialDay = getDay(initialParams.get("day"));
  selectDay(initialDay?.id ?? null);
  bindControls();
  bindXiaohongshu();
  mobile.addEventListener("change", () => geo?.resize());
} else {
  itinerary.textContent = "行程数据加载失败。请确认网页及行程数据文件保存在同一个目录。";
}
