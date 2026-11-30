(() => {
  "use strict";

  const allEstimates = window.travelLegEstimates ??= {};
  const coast = allEstimates.coast ??= {};
  const older = allEstimates.california;
  const fridaySF = older["2026-12-11"];
  const museumDay = older["2026-12-14"];

  const foot = "https://routing.openstreetmap.de/routed-foot/route/v1/driving/";
  const car = "https://router.project-osrm.org/route/v1/driving/";
  const rentalInfo = "https://www.flylax.com/lax-traffic-and-ground-transportation";
  const sunset = "https://aa.usno.navy.mil/api/rstt/oneday?date=2026-12-14&coords=35.58,-121.12&tz=-8";

  // Route distance is between the stated map or navigation points. Minutes are
  // planning allowances for this trip, independent of the routing service's speed model.
  function routed(mode, coordinates, miles, minutes, detail) {
    const engine = mode === "walk" ? foot : car;
    return { mode, miles, minutes, distanceKind: "route", detail, sourceUrl: engine + coordinates + "?overview=false" };
  }

  Object.assign(coast, {
    "2026-12-11": {
      "sfo>sf-stay": {
        ...fridaySF["sfo>sf-stay"],
        detail: "BART 到旧金山市中心，官方列车用时约 30 分钟。总留时含从航站楼走到车站、候车，以及从 Montgomery 站走到 Hilton Financial District。落地、取行李和酒店寄存另计。",
        sourceUrl: "https://www.bart.gov/guide/airport/sfo",
      },
      "sf-stay>chinatown": routed("walk", "-122.404205,37.795128;-122.40562,37.79058", 0.4, [8, 16],
        "从 Kearny St 的 Hilton 走到 Grant Ave 与 Bush St 的龙门。"),
      "chinatown>north-beach": fridaySF["chinatown>north-beach"],
      "north-beach>sf-stay": routed("walk", "-122.4100,37.8008;-122.404205,37.795128", 0.6, [12, 20],
        "从 North Beach 的 Washington Square 一带走回 Hilton。"),
      planNote: "出发与落地时刻待补。晚到可直接入住，将两个街区的散步移到周六。",
    },
    "2026-12-12": {
      "sf-stay>ferry": routed("walk", "-122.404205,37.795128;-122.3937,37.7955", 0.7, [14, 22],
        "从 Kearny St 的 Hilton 走到 Ferry Building。"),
      "ferry>pier33": routed("walk", "-122.3937,37.7955;-122.4056,37.8065", 1.40, [28, 40],
        "沿 Embarcadero 往北步行到 Pier 33。上岛往返和岛上游览另在码头这一站计时。"),
      "pier33>wharf": routed("walk", "-122.4056,37.8065;-122.4168,37.8081", 0.68, [15, 25],
        "从 Pier 33 下船，沿海滨走到 Jefferson St 与 Taylor St 的渔人码头招牌。"),
      "wharf>sf-stay": routed("walk", "-122.4168,37.8081;-122.404205,37.795128", 1.1, [25, 35],
        "从渔人码头经 North Beach 步行回 Hilton，沿途有坡。"),
      planNote: "恶魔岛船票待订。船公司建议提前 30 分钟到场，之后往返两趟船及岛上参观至少再留 2.5–3 小时。地面分段合计只算市内交通。",
    },
    "2026-12-13": {
      "sf-stay>palace": {
        mode: "transit", miles: 4.4, distanceKind: "approximate", minutes: [40, 70],
        detail: "由市中心步行到 Muni 30 路站牌，往 Marina 方向坐到艺术宫附近，再步行到湖边。含候车和两端步行，里程按市中心住宿区粗估。",
        sourceUrl: "https://www.sfmta.com/routes/30-stockton",
      },
      "palace>crissy": routed("walk", "-122.4481,37.8029;-122.450714,37.806004", 0.37, [8, 15],
        "从艺术宫向北到 Crissy Field East Beach。继续沿水岸往西观桥的散步计在站内停留。"),
      "crissy>presidio": routed("walk", "-122.450714,37.806004;-122.4555,37.8039", 0.38, [8, 15],
        "从 East Beach 一侧沿步道到隧顶公园东侧。赏景、上坡散步和拍照另外留时间。"),
      "presidio>sf-stay": {
        mode: "transit", miles: 5.3, distanceKind: "approximate", minutes: [40, 80],
        detail: "从 Tunnel Tops 走到 Presidio Transit Center，搭 Presidio GO Downtown Route 回市区。园方给出的车上时间约 25 分钟，另留步行和候车时间。周日出发前核对末班车。",
        sourceUrl: "https://presidio.gov/visit/getting-to-and-around-the-park/presidio-go-shuttle",
      },
    },
    "2026-12-16": {
      "la-stay>petersen": routed("drive", "-118.1347551,34.0688708;-118.36119,34.06232", 17.6, [45, 90],
        "从 Courtyard Monterey Park 开到 Petersen，预留周三早高峰和博物馆停车时间。"),
      "petersen>urban-light": museumDay["petersen>urban-light"],
      "urban-light>griffith": museumDay["urban-light>griffith"],
      "griffith>la-stay": routed("drive", "-118.30029,34.11822;-118.1347551,34.0688708", 14.6, [35, 75],
        "从天文台下山回 Monterey Park。晚间找车、下山车流和酒店停车可能延长用时。"),
      planNote: "汽车博物馆参观、午餐与观景时间另计。天文台日落时段的停车和上山车流会改变到达时间。",
    },
    "2026-12-17": {
      "la-stay>universal": routed("drive", "-118.1347551,34.0688708;-118.35438,34.13923", 17.5, [40, 80],
        "从 Monterey Park 到 Universal City 游客停车区一带。含市内车流、停车和从车库走到入口，安检排队另计。"),
      "universal>la-stay": routed("drive", "-118.35438,34.13923;-118.1347551,34.0688708", 17.5, [40, 80],
        "从园区入口步行至车库，取车驶回 Monterey Park。离园人流、夜间车况及酒店位置会影响用时。"),
      planNote: "当天主线为环球影城。乐园营业时间与门票按当日官方日历核对。选择 Getty 加 Santa Monica 时，改按西区路线安排。",
    },
    "2026-12-18": {
      "la-stay>lax-rental": routed("drive", "-118.1347551,34.0688708;-118.375,33.95", 22.4, [60, 90],
        "从 Courtyard Monterey Park 到 LAX Rental Car Center，还车中心地址为 5251 W 98th St。给周五车流和进场留时，加油、交车验车另计。机场外品牌按订单门牌出发。"),
      "lax-rental>lax": {
        mode: "transit", minutes: [25, 55],
        detail: "按 2026-11-30 的机场指引，中心内租车品牌以接驳巴士往返航站楼。交车后按公司指示候车，到执飞航站楼再步行到值机区。时间范围含候车及机场环道车流；路程随航站楼而变。",
        sourceUrl: rentalInfo,
      },
      planNote: "返程起飞时刻待补。填写酒店出发时间可以试算到达航站楼的区间，再按实际机票与航司要求留出托运和安检时间。",
    },
  });

  const simulations = (window.travelSimulationPlans ??= {}).coast ??= {};
  Object.assign(simulations, {
    "2026-12-11": {
      dwell: { "sf-stay": 25, chinatown: 40, "north-beach": 60 },
      note: "填入取完行李、准备从 SFO 前往 BART 的时刻。示例给寄存行李留 25 分钟，街区散步 40 分钟，North Beach 用餐 60 分钟。",
    },
    "2026-12-12": {
      start: "09:30", dwell: { ferry: 90, pier33: 210, wharf: 45 },
      note: "默认留 90 分钟逛市集。Pier 33 的 210 分钟含提前到码头 30 分钟、上岛往返和参观 3 小时。订票后把多出的等船时间也填进这一站。",
    },
    "2026-12-13": {
      start: "09:30", dwell: { palace: 45, crissy: 60, presidio: 90 },
      note: "从市中心酒店出发。湖畔、Crissy Field 海滨和隧顶公园的停留可按能见度调整。回城时留意接驳班次。",
    },
    "2026-12-14": {
      start: "08:00", dwell: { carmel: 20, "big-sur": 30, piedras: 20 },
      note: "08:00 指办好取车后驶离门店。Carmel 补给 20 分钟，Big Sur 午餐 30 分钟，象海豹栈道 20 分钟。经过 Bixby Bridge 时停留为零。对照 16:30 的抵达目标，Moonstone Beach 当地日落约 16:52。若跳过象海豹，在该站填 0 分钟继续沿海岸南下。",
    },
    "2026-12-15": {
      start: "09:00", dwell: { morro: 30, "santa-barbara": 60 },
      note: "从 Moonstone Beach 吃完早餐、走完栈道后上路。Morro Bay 预留 30 分钟驶离并返回 CA-1、看 Morro Rock；只经过时填 0。San Luis Obispo 和 Gaviota 为道路途经点。Santa Barbara 留 60 分钟停车、午餐和码头散步。",
    },
    "2026-12-16": {
      start: "08:45", dwell: { petersen: 150, "urban-light": 60, griffith: 45 },
      holds: { petersen: "10:00", griffith: "16:46" },
      note: "约 10:00 起看车 2.5 小时，灯柱与午餐合计 1 小时。天文台公布当日日落为 16:46，到得早会等到日落，再留 45 分钟看夜景、逛馆。",
    },
    "2026-12-17": {
      dwell: { universal: 480 },
      note: "依当天开园时间设置从酒店出发的时刻。园内默认 8 小时，可按营业时段和想看的项目调整。",
    },
    "2026-12-18": {
      dwell: { "lax-rental": 25 },
      note: "填入拟离开酒店的时刻。示例给交车、验车与拿行李留 25 分钟。若需加油，可增加还车站停留。试算到值机区为止。",
    },
  });

  const timing = (window.travelTimingPlans ??= {}).coast ??= {};
  const coastArrival = {
    id: "coast-moonstone-daylight", title: "日落前到 Moonstone Beach",
    kind: "plan", path: ["sf-pickup", "castroville", "carmel", "bixby", "big-sur", "piedras", "moonstone"],
    planned: "08:00", deadline: "16:30", buffer: 70, eventId: "coast-drive-piedras-moonstone",
    note: "16:30 是计划抵达海边的时刻，当地日落约 16:52。默认补给、午餐和看象海豹共留 70 分钟。施工排队或雨天会拉长车程。",
    sourceUrl: sunset,
  };
  const checks = timing["2026-12-14"] ??= [];
  if (!checks.some(check => check.id === coastArrival.id)) checks.push(coastArrival);
})();
