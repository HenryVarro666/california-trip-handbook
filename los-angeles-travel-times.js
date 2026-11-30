(() => {
  const metro = 'https://www.metro.net/riding/schedules/';
  const bus = 'https://www.bigbluebus.com/Routes-and-Schedules/PdfHandler.ashx/1/little-blue-book.pdf';
  const flyAway = 'https://www.flylax.com/flyaway-bus/faqs';
  const getty = 'https://www.getty.edu/visit/center/parking-and-transportation/';
  const griffith = 'https://www.ladottransit.com/dash/observatory-los-feliz/';
  const universal = 'https://www.universalstudioshollywood.com/web/en/us/plan-your-visit/directions-parking';

  // Walking distances use Valhalla's pedestrian network. Allow time for crossings and finding the entrance.
  // Rail sections use LA Metro GTFS shapes and timetable samples (https://gitlab.com/LACMTA/gtfs_rail).
  // FlyAway's published GTFS shapes run in loops. Only the portion between Union and LAX counts here.
  // https://laxflyaway.transloc.com/Secure/Admin/Reports/GTFSDownload.aspx
  // Mixed-mode distances are planning approximations; minutes include access, waiting and transfers as described.
  function walk(miles, minutes, detail) {
    return { mode: 'walk', miles, distanceKind: 'route', minutes, detail, sourceUrl: 'https://valhalla.openstreetmap.de/' };
  }

  function transit(miles, minutes, detail, sourceUrl = metro, mode = 'transit', distanceKind = 'approximate') {
    return { mode, miles, distanceKind, minutes, detail, sourceUrl };
  }

  const hotelToUnion = walk(0.4, [8, 15], '从 Metro Plaza 步行至 Union Station；若搭 FlyAway，继续按 East Portal 的 Bus Bay 1 指示走。');

  window.travelLegEstimates ??= {};
  window.travelLegEstimates['los-angeles'] = {
    '2026-12-11': {
      'lax>union': transit(20, [40, 90], '到航站楼站牌搭 FlyAway 直达 Union Station。官方单程车程约 30–60 分钟；此处另留约 10–30 分钟候车，不含下机和取行李。机场站点随航站楼而异。', flyAway),
      'union>hotel': walk(0.4, [8, 15], '下 FlyAway 后穿过 Union Station，步行到 Chinatown 的酒店，包含出站与过街。'),
      'hotel>wonkok': walk(0.3, [5, 10], '从酒店步行到 Alpine St 的 Won Kok，按餐馆门牌定位。'),
      'wonkok>dtSantaMonica': transit(18, [70, 95], '从唐人街走到 Little Tokyo/Arts District，或搭 A Line 一站换 E Line。E Line 轨道段约 16.7 mi、车上约 52 分钟，另计走路和等车。'),
      'dtSantaMonica>canals': transit(4, [30, 55], '可步行到 Big Blue Bus 1 路乘车点，在 Main St／Market St 一带下车后步行至运河；已留候车与步行时间。里程按两端当地路网近似。', bus),
      'canals>beach': walk(0.8, [15, 25], '从运河步道步行到当日海滩图钉。观赏运河或沿沙滩游玩的时间另计。'),
      'beach>palisades': transit(4, [40, 70], '从海滨步行至 Venice 的公交站，搭 Big Blue Bus 1 路回 Santa Monica 市区，再步行到 Ocean Ave 崖顶公园。里程按两端路网近似。', bus),
      'palisades>pier': walk(1.4, [25, 40], '按公园图钉沿 Ocean Ave 向南至码头。桥梁施工或改走临时步道可能增加路程。'),
      'pier>dan': walk(0.6, [10, 20], '从码头进入市区，步行至 2nd St 的 Dan Modern Chinese。'),
      'dan>hotel': transit(18, [75, 100], '步行至 Downtown Santa Monica 乘 E Line 东行，在 Little Tokyo/Arts District 换 A Line 或步行到酒店。含晚间候车和两端步行。'),
    },
    '2026-12-12': {
      'union>getty': transit(21, [65, 105], 'D Line 至 Wilshire/La Cienega（约 21 分钟车程），换网约车到 Getty 山下公共入口，再搭馆方电车上山。含等车与换乘，里程合计轨道与估算接驳。', getty, 'mixed'),
      'getty>sichuan': transit(5, [35, 65], '从展馆搭电车下山，换向南的 Metro 761，再步行到 Santa Monica Blvd 的川菜馆；含候车。实际距离随下车点而异。', getty, 'mixed'),
      'sichuan>rodeo': transit(3.5, [25, 50], '沿 Santa Monica Blvd 搭 Metro 4 向东，再步行到 Rodeo Drive。里程按道路走向和两端步行估算。'),
      'rodeo>gardens': walk(0.5, [8, 15], '从 Rodeo Drive 步行到 Beverly Gardens Park 的 Lily Pond，不含沿街停留。'),
      'gardens>bao': transit(2.5, [25, 50], '从公园向东搭当地公交再步行至 Beverly Blvd；换乘与候车长短视所选班次而定。里程按两处街区间路网估算。'),
      'bao>hotel': transit(11, [65, 100], '从 Beverly Blvd 向东搭公交回市中心，例如 Metro 14，再步行或转乘回 Chinatown 酒店。里程按经过 Beverly／Vermont 和市中心的道路估算，时间含晚间候车与末段步行。'),
      planNote: '行程原排 09:00 从 Union Station 出发、10:30 到 Getty。地铁、网约车和上山电车需分别候车，出门前宜对照预约时段。',
    },
    '2026-12-13': {
      'union>hollywood': transit(9.4, [30, 50], 'B Line 到 Hollywood/Highland，出站步行到 TCL 中国剧院。轨道段约 9.2 mi、车上约 23 分钟。'),
      'hollywood>dolby': walk(0.2, [3, 8], '沿 Hollywood Blvd 从中国剧院前庭步行到杜比剧院入口。按临街门牌测算。'),
      'dolby>huitou': walk(0.6, [12, 20], '从杜比剧院临街入口向东，再到 N Cahuenga Blvd 的回头香。'),
      'huitou>sunset': transit(2.7, [15, 35], '步行到 Hollywood/Vine 搭 B Line，在 Vermont/Sunset 下车；轨道段约 2.2 mi，另计进站和候车。'),
      'sunset>griffith': transit(3, [20, 45], '从 Vermont/Sunset 搭 DASH Observatory/Los Feliz 上山。表定车上约 18 分钟；范围含等车及下车步行。里程按上山道路近似。', griffith),
      'griffith>hotel': transit(10, [55, 90], '从天文台搭 DASH 下山，到 Vermont/Sunset 转 B Line 回 Union Station（轨道约 6.4 mi，车上约 19 分钟），再步行约 0.4 mi 到酒店。合计含下山接驳、候车及出站。', griffith),
    },
    '2026-12-14': {
      'union>studioStation': transit(12.5, [35, 50], 'B Line 直达 Universal / Studio City，常规班表车上约 27 分钟。范围包括进站和候车。', metro, 'transit', 'route'),
      'studioStation>universal': transit(1, [15, 35], '从车站经人行天桥到上山接驳站，搭免费班车后步行至乐园入口。包含步行与候车，未加安检排队。', universal),
      // Measured from the public entrance (34.137069, -118.355361) to OSM node 12056657423 (34.1361635, -118.3524785).
      'universal>citywalk': { mode: 'walk', miles: 0.18, distanceKind: 'straight', minutes: [5, 15], detail: '从乐园正门附近到 CityWalk 二楼 Panda Express V202，直线约 0.18 mi。步行时间包含沿商业街找入口和上楼，园内最后一个项目到正门的时间另计。', sourceUrl: 'https://www.openstreetmap.org/node/12056657423' },
      'citywalk>hotel': transit(14, [55, 90], '从 CityWalk 步行到免费接驳站，下山换 B Line 到 Union Station（轨道约 12.5 mi，车上约 27 分钟），再步行至酒店。里程含估算接驳段，时间含晚间候车。', universal),
    },
    '2026-12-15': {
      'hotel>concert': walk(0.9, [20, 30], '从酒店步行到 Bunker Hill 音乐厅。有上坡和路口，时间按步行方案估算。'),
      'concert>broad': walk(0.1, [3, 8], '沿 Grand Ave 从音乐厅门前走至 The Broad 的 Grand Ave 入口，按临街门牌测算。'),
      'broad>market': walk(0.4, [8, 15], '从 Bunker Hill 步行下坡到中央市场，实际距离依选用的步道与入口而异。'),
      'market>littleTokyo': walk(0.7, [15, 25], '从中央市场步行至小东京 Japanese Village Plaza，留出沿途过街时间。'),
      'littleTokyo>chinatown': walk(1.3, [25, 40], '从小东京步行去 Chinatown Central Plaza，此处按步行估算。'),
      'chinatown>phoenix': walk(0.1, [3, 6], '从中央广场走至 North Broadway 的 Phoenix Bakery。'),
      'phoenix>mamalu': walk(0.5, [10, 18], '从点心店步行至 N Spring St 的 Mama Lu’s，路口等灯另留少量时间。'),
    },
    '2026-12-16': {
      'hotel>union': hotelToUnion,
      'union>urbanLight': transit(8.4, [30, 55], 'D Line 至 Wilshire/Fairfax，再步行至 LACMA 灯阵。轨道段约 8 mi、车上约 19 分钟，已留等车时间。'),
      'urbanLight>petersen': walk(0.2, [4, 10], '从 LACMA 的 Wilshire Blvd 街灯区过街到 Petersen，留出等红灯时间。'),
      'petersen>hotel': transit(8.5, [40, 65], '步行回 Wilshire/Fairfax 搭 D Line，Union Station 下车后步行回酒店。含两端步行与候车。'),
      'union>lax': transit(20, [40, 80], '从 Union Station East 的 Patsaouras Transit Plaza 搭 FlyAway。官方单程车程约 30–60 分钟，估算另含提前候车和航站楼停靠。', flyAway),
      planNote: '原行程安排 15:00 搭 FlyAway，目标 16:30 前到 LAX，至 18:54 起飞约有 2 小时 24 分钟。',
    },
  };
})();
