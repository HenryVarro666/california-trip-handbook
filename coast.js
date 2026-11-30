(() => {
  "use strict";

  const tripList = window.travelTrips;
  const sf = tripList.find(trip => trip.id === "california").places;
  const la = tripList.find(trip => trip.id === "los-angeles").places;
  const quickMap = "https://quickmap.dot.ca.gov/";
  const julia = "https://www.parks.ca.gov/?page_id=578";
  const boardwalk = "https://visitcambriaca.com/moonstone-beach-boardwalk/";
  const elephantSeals = "https://elephantseal.org/locations/";
  const hilton = "https://www.hilton.com/en/book/reservation/rooms/?ctyhocn=SFOFDHF&arrivalDate=2026-12-11&departureDate=2026-12-14&room1NumAdults=2";
  const courtyard = "https://www.marriott.com/en-us/hotels/laxmp-courtyard-los-angeles-monterey-park/overview/";
  const rentalSF = "https://www.enterprise.com/en/car-rental-locations/us/ca/san-francisco-union-square-233g.html";
  const rentalLA = "https://www.flylax.com/lax-traffic-and-ground-transportation";
  const petersen = "https://petersen.org/pages/visit";
  const griffith = "https://griffithobservatory.lacity.gov/visit/";
  const alcatraz = "https://www.nps.gov/alca/planyourvisit/directions.htm";
  const universal = "https://www.universalstudioshollywood.com/web/en/us/calendar-and-hours/";

  // A highway pass-through is navigated by its road coordinates so directions
  // stay on the main road even when a map search would suggest a parking lot.
  function roadPoint(name, city, lat, lng, address) {
    return { name, city, lat, lng, address, navigation: lat + "," + lng, state: "CA" };
  }

  function stop(id, title, time, type, place, detail, extra = {}) {
    return { id, title, time, type, place, detail, ...extra };
  }

  function drive(from, to, title, time, detail, url = quickMap, via = []) {
    return { id: "coast-drive-" + from + "-" + to, title, time, type: "drive", from, to, via, detail, url, costIds: ["coast-fuel"] };
  }

  function stay(id, title, place, detail, costId, time = "晚间") {
    return stop(id, title, time, "stay", place, detail, { status: "酒店待订", costIds: [costId] });
  }

  const places = {
    dfw: sf.dfw, sfo: sf.sfo, lax: la.lax,
    "sf-stay": {name: "Hilton San Francisco Financial District", city: "旧金山", state: "CA",
      lat: 37.795128, lng: -122.404205, address: "750 Kearny St, San Francisco, CA 94108"},
    chinatown: sf.chinatown, "north-beach": sf["north-beach"], ferry: sf.ferry,
    palace: sf.palace, presidio: sf.presidio,
    wharf: { ...sf.wharf, attraction: { ...sf.wharf.attraction,
      tip: "下船后沿 Embarcadero 向西，到 Jefferson Street 与 Taylor Street 路口看渔人码头的船舵招牌。" } },
    crissy: { ...sf.crissy, attraction: { ...sf.crissy.attraction,
      tip: "沿海滨往西走，看正前方的金门大桥。想休息或避风，可以从海滨转往 Presidio Tunnel Tops。" } },
    pier33: { name: "Pier 33 · 恶魔岛登船处", city: "旧金山", lat: 37.8065, lng: -122.4056,
      address: "Pier 33, The Embarcadero, San Francisco, CA", state: "CA",
      attraction: { label: "恶魔岛登船码头", category: "海岛游览", summary: "从 Pier 33 乘船往返恶魔岛，岛上参观和步行另留半天。", tip: "以船票的登船时间为准。回到原码头后可沿海滨走向渔人码头。", url: alcatraz } },
    "sf-pickup": sf["union-rental"],
    castroville: roadPoint("Castroville · CA-156 接 CA-1 途经点", "Castroville", 36.769977, -121.737985, "CA-156 西行，Castroville, CA"),
    carmel: { name: "Carmel · The Crossroads 补给", city: "Carmel", lat: 36.53844, lng: -121.90901, state: "CA",
      navigation: "The Crossroads Carmel, Carmel-by-the-Sea, CA", address: "Crossroads Blvd 与 CA-1 附近，Carmel, CA" },
    bixby: roadPoint("Bixby Bridge · 行车经过", "Big Sur", 36.3714, -121.9017, "Highway 1, Bixby Creek Bridge, CA"),
    "big-sur": { name: "Big Sur 村 · 午餐", city: "Big Sur", lat: 36.27063, lng: -121.80851, state: "CA",
      navigation: "Big Sur River Inn, 46800 Highway 1, Big Sur, CA", address: "Big Sur River Inn 一带，46800 Highway 1, Big Sur, CA" },
    piedras: { name: "Piedras Blancas 象海豹观景区", city: "San Simeon", lat: 35.663028, lng: -121.257556,
      state: "CA", navigation: "35.663028,-121.257556", address: "Elephant Seal Vista Point, Highway 1, San Simeon, CA",
      attraction: { label: "象海豹观景区", category: "野生动物", summary: "从公用停车场进入海边观景栈道，在栏杆后看海滩上的象海豹。", tip: "停车和观察留 15–20 分钟。若沿路延误，直接继续南下到 Cambria。", url: elephantSeals } },
    moonstone: { name: "Cambria · Moonstone Beach Drive 住宿区", city: "Cambria", lat: 35.581773, lng: -121.121129,
      area: true, state: "CA", navigation: "Leffingwell Landing, Moonstone Beach Drive, Cambria, CA",
      address: "Moonstone Beach Dr, Cambria, CA · 地图标在北端 Leffingwell Landing，旅馆待选",
      attraction: { label: "Moonstone Beach", category: "海边栈道与住宿", summary: "海边栈道沿 Moonstone Beach Drive 延伸到 Leffingwell Landing。住这条路可以走到海边，次日直接接回一号公路。", tip: "订房时比较含税、停车和取消条款。抵达太晚，第二天早晨再走栈道。", url: boardwalk } },
    morro: roadPoint("Morro Bay · CA-1 向南", "Morro Bay", 35.381495, -120.856039, "CA-1 南行，Morro Bay, CA"),
    slo: roadPoint("San Luis Obispo · 转 US-101 South", "San Luis Obispo", 35.288479, -120.665116, "CA-1 接 US-101 South，San Luis Obispo, CA"),
    gaviota: roadPoint("Gaviota · US-101 海岸途经点", "Gaviota", 34.473277, -120.215194, "US-101 南行，Gaviota, CA"),
    "santa-barbara": { name: "Santa Barbara 海滨 · Stearns Wharf", city: "Santa Barbara", lat: 34.4121, lng: -119.6890,
      state: "CA", navigation: "Dolphin Fountain, State St & Cabrillo Blvd, Santa Barbara, CA", address: "Stearns Wharf 陆侧入口，Santa Barbara, CA",
      attraction: { label: "圣巴巴拉海滨", category: "海边午餐", summary: "到 Stearns Wharf 入口附近停好车，走上码头吃午饭、看看海港。", tip: "估算进洛杉矶的交通后再决定停留多久。", url: "https://stearnswharf.org/" } },
    "la-stay": {name: "Courtyard Los Angeles Monterey Park", city: "Monterey Park", state: "CA",
      lat: 34.0688708, lng: -118.1347551, address: "555 N Atlantic Blvd, Monterey Park, CA 91754"},
    petersen: { ...la.petersen, attraction: { ...la.petersen.attraction,
      tip: "普通展厅可留 2–3 小时。Vault 参观项目另查票价与时间，停车入口在 Fairfax Avenue。" } },
    "urban-light": { ...la.urbanLight, attraction: { ...la.urbanLight.attraction,
      tip: "看完 Petersen，从 Wilshire Boulevard 与 Fairfax Avenue 的路口过街到灯柱广场。" } },
    griffith: { ...la.griffith, attraction: { ...la.griffith.attraction,
      tip: "周三可入馆。日落前提前上山，停车、接驳和走到平台都需要时间。", url: griffith } },
    universal: { ...la.universal, attraction: { ...la.universal.attraction,
      tip: "从园区停车场走过 CityWalk 到入口。入园后用园方 App 查看排队时间与当天演出。" } },
    "lax-rental": { name: "LAX 租车中心 · 还车", city: "洛杉矶", lat: 33.95, lng: -118.375, state: "CA",
      address: "5251 W 98th St, Los Angeles, CA 90045", navigation: "LAX Rental Car Center, 5251 W 98th St, Los Angeles, CA" }
  };

  tripList.push({
    id: "coast", name: "旧金山经一号公路到洛杉矶", shortName: "加州海岸七晚自驾",
    start: "2026-12-11", end: "2026-12-18", timeZone: "America/Los_Angeles",
    people: 2, currency: "USD", nights: 7, mode: "旧金山市内公交 · 一号公路自驾",
    route: "旧金山 3 晚 → Cambria 1 晚 → 洛杉矶 3 晚",
    source: { label: "七晚住宿与一号公路路书", url: "coast-plan.html", published: true },
    places,
    days: [
      {
        id: "2026-12-11", title: "抵达旧金山，唐人街与 North Beach", overnight: "旧金山 · 第 1 / 3 晚",
        summary: "SFO 落地后搭 BART 进城。早到可串联两个街区，晚到直接入住。",
        events: [
          { id: "coast-outbound", title: "DFW → SFO", time: "航班时刻待补", type: "flight", from: "dfw", to: "sfo", status: "日期与航线已定", costIds: ["coast-air"], detail: "2026-12-11 从达拉斯飞旧金山，准确时刻以机票为准。" },
          { id: "coast-bart", title: "BART 进城，寄存行李", time: "落地后", type: "transit", from: "sfo", to: "sf-stay", detail: "搭 BART 到 Montgomery，步行去唐人街旁的 Hilton Financial District。市区用步行与公交，周一离城时再取车。", costIds: ["coast-transit"], url: "https://www.bart.gov/guide/airport/sfo" },
          stop("coast-chinatown", "从龙门逛唐人街", "到得早时", "walk", "chinatown", "沿 Grant Avenue 向北散步，遇到想吃的点心店就停。"),
          stop("coast-north-beach", "North Beach 晚餐", "傍晚", "food", "north-beach", "沿 Columbus Avenue 找晚餐。若晚到，这段可挪到周六渔人码头之后。", { costIds: ["coast-meals"] }),
          stay("coast-sf-first", "入住 Hilton Financial District", "sf-stay", "12/11 入住、12/14 退房。地址 750 Kearny St，三晚候选。截图普通 King 或 2 Double 为 Honors $186/晚、其他房价 $158 起，税费与取消条款以结账页为准。", "coast-sf-lodging")
        ]
      },
      {
        id: "2026-12-12", title: "周六市集、恶魔岛与渔人码头", overnight: "旧金山 · 第 2 / 3 晚",
        summary: "上午吃市集早餐，下午从 Pier 33 坐船上岛。没有合适船票就多逛海滨。",
        events: [
          stop("coast-sat-start", "从市中心出发", "上午", "walk", "sf-stay", "带一件防风外套，沿海湾散步。"),
          stop("coast-market", "Ferry Building 农夫市集", "08:00–14:00 市集时段", "food", "ferry", "上午到场挑早餐。之后沿 Embarcadero 北行到 Pier 33。", { url: "https://foodwise.org/markets/ferry-plaza-farmers-market/", costIds: ["coast-meals"] }),
          stop("coast-alcatraz", "Pier 33 坐船往返恶魔岛", "下午 · 按船票", "visit", "pier33", "给轮渡、岛上步行与参观留半天。提前查看官方船班和票量。", { url: alcatraz, costIds: ["coast-alcatraz-ticket"], status: "船票待订" }),
          stop("coast-wharf", "渔人码头散步", "下船后", "walk", "wharf", "沿海滨走到渔人码头，再决定是否到 North Beach 吃晚饭。"),
          stay("coast-sf-second", "回旧金山原酒店", "sf-stay", "继续住市中心。", "coast-sf-lodging")
        ]
      },
      {
        id: "2026-12-13", title: "艺术宫、Crissy Field 与金门大桥", overnight: "旧金山 · 第 3 / 3 晚",
        summary: "从艺术宫走到海边，把能见度较好的时段留给金门大桥。晚上确认次日车况。",
        events: [
          stop("coast-sun-start", "从酒店出发去 Marina", "上午", "transit", "sf-stay", "按入住地址选择到艺术宫的公交。"),
          stop("coast-palace", "艺术宫绕湖散步", "上午", "visit", "palace", "从 Lyon Street 一侧进公园，看圆顶和潟湖倒影。"),
          stop("coast-crissy", "Crissy Field 看金门大桥", "中午前后", "walk", "crissy", "从艺术宫走到海边，沿水岸向西看桥。"),
          stop("coast-presidio", "Presidio Tunnel Tops", "下午", "visit", "presidio", "从海滨上到观景草坡。有雾时可等一会儿，再回城休息。", { url: "https://presidio.gov/explore/attractions/presidio-tunnel-tops" }),
          stay("coast-sf-third", "回原酒店，确认取车与路况", "sf-stay", "确认预约门店、早班取车与 LAX 异地还车。查看 CA-1 次日封闭和单线管制，提前下载离线地图。", "coast-sf-lodging")
        ]
      },
      {
        id: "2026-12-14", title: "一号公路南下，日落前到 Cambria", overnight: "Cambria · Moonstone Beach Drive 1 晚",
        summary: "旧金山市区取车，经 Carmel、Bixby Bridge 和 Big Sur 南下，把日落前的时间留给沿海山路。",
        events: [
          stop("coast-pickup", "Union Square 候选门店取车", "07:30 目标", "drive", "sf-pickup", "争取 08:00 上路。Enterprise 233 Ellis St 周一 07:30 开门。首选 Full Size 汽油轿车，比如 Malibu 同级；同口径比较 Avis 的 Camry 同级和 Hertz。选定门店和车型后核实 LAX 异地还车总价。", { url: rentalSF, status: "租车待订", costIds: ["coast-rental"] }),
          stop("coast-road-check", "确认 Big Sur 能否全程通行", "出发前", "other", "sf-pickup", "看 Caltrans QuickMap 的封路、单线交通和事故，进 Carmel 时再看一次。如果 Carmel 至 Cambria 中途封闭，在 Monterey 改 CA-68 向东到 Salinas，接 US-101 South，在 Paso Robles 转 CA-46 West 去 Cambria。已开入 Big Sur 时按官方指示原路退出。", { url: quickMap }),
          drive("sf-pickup", "carmel", "经 US-101、CA-156 到 Carmel", "08:00 左右出城", "湾区至 Monterey 半岛走内陆快速路线，经 Prunedale 和 Castroville 接 CA-1，沿 Monterey 市区外围到 Carmel 的 The Crossroads 补油、买水。", quickMap, ["castroville"]),
          drive("carmel", "big-sur", "驶过 Bixby Bridge，到 Big Sur 村午餐", "中午前后", "沿 CA-1 直接过桥，桥面与桥边均不安排停车。Big Sur River Inn 一带是午餐参考点，给村内餐厅留约 30 分钟。", quickMap, ["bixby"]),
          drive("big-sur", "piedras", "沿 Big Sur 海崖开往象海豹观景区", "午后", "2026-12-14 起，Julia Pfeiffer Burns 的主入口停车场、洗手间及 McWay Falls 观景步道因施工关闭。按当天开放的 CA-1 继续南下，沿路在合法开放的停车区休息。", julia),
          stop("coast-seals", "有余量时看象海豹", "下午 · 可跳过", "visit", "piedras", "从正规停车场到观景栈道，留 15–20 分钟。若遇施工等待或天色变暗，直接去 Cambria。", { url: elephantSeals }),
          drive("piedras", "moonstone", "经 San Simeon 到 Moonstone Beach", "目标 16:30 前到", "在 Cambria 北侧转入 Moonstone Beach Drive。先找到旅馆，再决定是否去栈道看日落。"),
          stay("coast-cambria-checkin", "住 Moonstone Beach Drive 海边", "moonstone", "首选 Cambria，已走完 Big Sur 弯道，次日可沿较平缓的路段南下。Monterey 或 Carmel 会把山路留给次日；住 Morro Bay 还需往南多开一段。若海边房价高，可住 Cambria 的 West Village，清晨再到栈道。", "coast-cambria-lodging", "下午至晚间")
        ]
      },
      {
        id: "2026-12-15", title: "Cambria 栈道、圣巴巴拉海滨、洛杉矶", overnight: "洛杉矶 · Monterey Park 第 1 / 3 晚",
        summary: "早餐后沿 CA-1 经 Morro Bay，在 San Luis Obispo 接 US-101 南下，中午至午后在 Santa Barbara 停一次。",
        events: [
          stop("coast-boardwalk", "Moonstone Beach 栈道", "07:30–08:30 左右", "walk", "moonstone", "早起走一小段海滨栈道，吃过早餐后争取 09:00 上路。", { url: boardwalk }),
          drive("moonstone", "morro", "沿海到 Morro Bay", "09:00 左右出发", "从 CA-1 南下经过 Morro Bay。当天进洛杉矶时间宽裕时，可以下高速到 Embarcadero 看一眼 Morro Rock。"),
          drive("morro", "slo", "San Luis Obispo 接 US-101", "上午", "在 San Luis Obispo 按 US-101 South 指示继续。地图点用于指引道路。"),
          drive("slo", "santa-barbara", "经 Gaviota 到 Santa Barbara", "中午至午后", "跟 US-101 沿海，经 Gaviota 到 Stearns Wharf 的陆侧入口，留约 45–60 分钟吃饭和看海。若进城时间紧，就缩短午餐。", "https://stearnswharf.org/", ["gaviota"]),
          drive("santa-barbara", "la-stay", "沿 US-101 进入洛杉矶", "午饭后出发", "尽量在下午较早时离开 Santa Barbara，给 Ventura 和洛杉矶下午车流留余量。抵达后在酒店附近吃晚饭。"),
          stay("coast-la-checkin", "入住 Courtyard Monterey Park，连住三晚", "la-stay", "12/15 入住、12/18 退房。截图 King 和 2 Queen 都是 $165 起，房价日期与含税总价待核。酒店官网室内停车 $21/天，三天先预留 $63。", "coast-la-lodging")
        ]
      },
      {
        id: "2026-12-16", title: "Petersen 汽车博物馆与格里菲斯日落", overnight: "洛杉矶 · Monterey Park 第 2 / 3 晚",
        summary: "上午留足两三个小时看车，下午上格里菲斯天文台，看白天、日落和城市亮灯。",
        events: [
          stop("coast-wed-start", "从 Monterey Park 开往博物馆", "约 08:45", "drive", "la-stay", "周三早高峰，给开车和博物馆停车留 45–90 分钟。"),
          stop("coast-petersen", "Petersen 汽车博物馆", "10:00 左右", "visit", "petersen", "馆方建议普通参观留 2–3 小时。若想看 Vault，先核对当天门票与额外参观时间。", { url: petersen, costIds: ["coast-museum"] }),
          stop("coast-light", "过街看 Urban Light", "午饭前后", "walk", "urban-light", "从 Petersen 过街看 LACMA 的城市之光灯柱，附近午餐后出发去天文台。"),
          stop("coast-griffith", "格里菲斯天文台看日落", "目标 15:30–16:00 到场", "visit", "griffith", "日落前留出上山停车或接驳的时间，先到平台看城市，再进馆逛展。周三常规开放到 22:00。", { url: griffith }),
          stay("coast-la-second", "返回 Monterey Park", "la-stay", "晚餐可以放在 Monterey Park 或圣盖博谷，结合天文台下山时间选餐厅。", "coast-la-lodging")
        ]
      },
      {
        id: "2026-12-17", title: "好莱坞环球影城，或 Getty 与 Santa Monica", overnight: "洛杉矶 · Monterey Park 第 3 / 3 晚",
        summary: "主线给环球影城整天。更喜欢博物馆和海边，可将全天换成 Getty Center 加 Santa Monica。",
        events: [
          stop("coast-thu-start", "从酒店前往环球影城", "按开园时间", "drive", "la-stay", "按当天开园时间倒推车程、停车和安检。"),
          stop("coast-universal", "好莱坞环球影城一整天", "开园至傍晚", "visit", "universal", "优先搭 Studio Tour，再选超级任天堂世界、哈利·波特或当日节庆活动。查看当日开放时间和门票。", { url: universal, costIds: ["coast-park"] }),
          { id: "coast-getty-option", title: "备选整天 · Getty Center → Santa Monica", time: "替代环球", type: "other", detail: "如果选择西区，上午预约 Getty Center 免费定时入场，下午到 Santa Monica 码头看海与日落。地图当天默认显示环球路线。", url: "https://www.getty.edu/visit/center/" },
          stay("coast-la-third", "返回 Monterey Park，整理行李", "la-stay", "确认明日航班、还车地址和接驳安排。", "coast-la-lodging")
        ]
      },
      {
        id: "2026-12-18", title: "洛杉矶还车，从 LAX 回 DFW", overnight: "",
        summary: "返程时刻待补。根据航班倒推还车、接驳与安检，当天只留附近早餐。",
        events: [
          stop("coast-checkout", "退房，按航班时间出发", "航班确定后倒推", "other", "la-stay", "从 Monterey Park 到 LAX 还车中心，另给周五早高峰、补油、交车以及接驳航站楼留时间。目标可先按起飞前 3 小时 15 分到还车中心倒推。"),
          { id: "coast-dropoff", title: "LAX 还车", time: "按合同与航班", type: "drive", from: "la-stay", to: "lax-rental", costIds: ["coast-rental"], detail: "机场租车中心在 5251 W 98th St。使用该中心的品牌按合同内还车标识进场；其他品牌使用订单上的实际地址。", url: rentalLA },
          { id: "coast-lax-terminal", title: "转往执飞航站楼", time: "还车后", type: "transit", from: "lax-rental", to: "lax", detail: "按租车公司与 LAX 当天的接驳指引前往航站楼。", url: rentalLA },
          { id: "coast-return", title: "LAX → DFW", time: "航班时刻待补", type: "flight", from: "lax", to: "dfw", costIds: ["coast-air"], status: "日期与航线已定", detail: "按机票上的当地时间抵达达拉斯。" }
        ]
      }
    ],
    expenses: [
      { id: "coast-air", title: "DFW → SFO 与 LAX → DFW", category: "交通", amount: null, basis: "实付金额待补", status: "日期与航线已定", event: "coast-outbound", note: "机票金额、行李费用和航班时刻按实际票据补入。" },
      { id: "coast-sf-lodging", title: "Hilton Financial District · 3 晚", category: "住宿", amount: null, basis: "截图价 $158 起／Honors $186", status: "酒店待订", event: "coast-sf-first", note: "按 2 成人比价，三晚房费示意 $474 或 $558。税费与退改待核，旧金山不租车。", url: hilton },
      { id: "coast-cambria-lodging", title: "Cambria · 1 晚", category: "住宿", amount: null, day: "2026-12-14", basis: "待报价", status: "酒店待订", event: "coast-cambria-checkin", note: "12/14 入住、12/15 退房。比较 Moonstone Beach Drive 与 West Village 含税、停车和取消条款。", url: boardwalk },
      { id: "coast-la-lodging", title: "Courtyard Monterey Park · 3 晚", category: "住宿", amount: null, basis: "截图 $165 起", status: "酒店待订", event: "coast-la-checkin", note: "若三晚均为截图价，房费 $495，另按每天 $21 加三天停车 $63。适用日期和含税总价待核。", url: courtyard },
      { id: "coast-rental", title: "旧金山取车、LAX 异地还车", category: "交通", amount: null, basis: "待报价", status: "租车待订", event: "coast-pickup", note: "先用 12/14 07:30 至 12/18 07:30 与中午两个窗口对比价格，再按实际航班倒推更正。比较 Full Size、Standard 与中型 SUV 的税费、异地费和里程。", url: rentalSF },
      { id: "coast-fuel", title: "油费和沿途停车", category: "交通", amount: null, basis: "待估", event: "coast-drive-sf-pickup-carmel", note: "按车型与实际里程计入，酒店停车另计入住宿。" },
      { id: "coast-transit", title: "BART、市内公交", category: "交通", amount: null, basis: "待估", event: "coast-bart" },
      { id: "coast-alcatraz-ticket", title: "恶魔岛往返船票", category: "门票", amount: null, day: "2026-12-12", basis: "待报价", status: "船票待订", event: "coast-alcatraz", url: alcatraz },
      { id: "coast-museum", title: "Petersen 门票", category: "门票", amount: null, day: "2026-12-16", basis: "待报价", status: "门票待订", event: "coast-petersen", url: petersen },
      { id: "coast-park", title: "环球影城入场与停车", category: "门票", amount: null, day: "2026-12-17", basis: "待报价", status: "门票待订", event: "coast-universal", note: "若选 Getty 与 Santa Monica，改核算西区停车费。", url: universal },
      { id: "coast-meals", title: "八天餐饮", category: "餐饮", amount: null, basis: "待估", note: "按沿途餐厅、税费和小费实际计入。" }
    ]
  });
})();
