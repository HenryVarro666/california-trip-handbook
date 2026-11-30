// 各键对应时间轴按顺序导出的相邻地面站点。自驾数据来自 OSRM，步行使用
// FOSSGIS 的 OSRM foot 路网。里程由米换算为英里；分钟范围是行程留时。
(() => {
  const foot = 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/';
  const car = 'https://router.project-osrm.org/route/v1/driving/';
  const points = {
    'sf-stay': '-122.4011,37.7896', ferry: '-122.3937,37.7955',
    chinatown: '-122.40562,37.79058', 'north-beach': '-122.4101,37.8007',
    presidio: '-122.4555,37.8039', crissy: '-122.450714,37.806004', palace: '-122.4481,37.8029',
    'union-rental': '-122.410048,37.785155', coalinga: '-120.2392,36.2549',
    sizzling: '-117.916448,33.990232', 'sgv-stay': '-118.117,34.0788',
    'spicy-bay': '-118.110629,34.079265', petersen: '-118.36119,34.06232',
    'urban-light': '-118.35922,34.06305', griffith: '-118.3004,34.1184', erwa: '-118.093494,34.080094',
    'hilton-plaza': '-118.102679,34.079646', 'la-jolla': '-117.2707,32.8507',
    scripps: '-117.2735,32.8504', 'children-pool': '-117.2781,32.8475',
    'sd-stay': '-117.1705,32.7218', balboa: '-117.14924,32.73196', 'san-rental': '-117.18122,32.736422'
  };

  function routed(mode, from, to, miles, minutes, detail) {
    const engine = mode === 'walk' ? foot : car;
    return {mode, miles, distanceKind: 'route', minutes, detail,
      sourceUrl: engine + points[from] + ';' + points[to] + '?overview=false'};
  }

  (window.travelLegEstimates ??= {}).california = {
    '2026-12-11': {
      'sfo>sf-stay': {mode: 'transit', miles: 15.6, distanceKind: 'route', minutes: [45, 70],
        detail: 'BART 从国际航站楼至 Montgomery St，官方工作日时刻样本车上约 30 分钟、轨道约 15.6 英里。总留时含走到车站、候车及出站短步行；酒店按 Montgomery 一带估算。',
        sourceUrl: 'https://www.bart.gov/schedules/developers/gtfs'},
      'sf-stay>ferry': routed('walk', 'sf-stay', 'ferry', 0.90, [18, 25], '从 Montgomery 站附近的住宿候选区步行至渡轮大厦，具体酒店会改变起步位置。'),
      'ferry>chinatown': routed('walk', 'ferry', 'chinatown', 1.09, [22, 30], '按人行道走到 Grant Ave 与 Bush St 的龙门。'),
      'chinatown>north-beach': routed('walk', 'chinatown', 'north-beach', 0.80, [16, 23], '从龙门步行至 Washington Square，另留逛街时间。'),
      'north-beach>sf-stay': routed('walk', 'north-beach', 'sf-stay', 1.06, [21, 30], '从 Washington Square 返回 Montgomery 站附近。按街区锚点估算，酒店待定。')
    },
    '2026-12-12': {
      'presidio>crissy': routed('walk', 'presidio', 'crissy', 0.38, [8, 15], '从隧顶公园步行到 Crissy Field East Beach 一侧。去西面湿地或沙滩观景需另留时间。'),
      'crissy>palace': routed('walk', 'crissy', 'palace', 0.37, [8, 15], '从 East Beach 停车区一侧经 Marina 街区步行到艺术宫，绕湖另计。'),
      'palace>wharf': {mode: 'transit', miles: 2.46, distanceKind: 'route', minutes: [30, 50],
        detail: '建议在 Divisadero & Beach 搭 Muni 30，到 North Point & Hyde 下车。SFMTA 周六线路约 1.73 英里，两端步行合计约 0.73 英里。留时含步行及候车。',
        sourceUrl: 'https://www.sfmta.com/routes/30-stockton'},
      'wharf>sf-stay': {mode: 'transit', miles: 2.50, distanceKind: 'route', minutes: [30, 55],
        detail: '从 Jones & Beach 搭 F 线到 Market & 2nd，再步行回 Montgomery 站一带。SFMTA 周六线路约 2.4 英里，两端步行约 0.1 英里，留时含候车。',
        sourceUrl: 'https://www.sfmta.com/routes/f-market-wharves'}
    },
    '2026-12-13': {
      planNote: '原行程给旧金山出城至圣盖博谷预留 7–8.5 小时，含休息、加油与进城车流。到龙腾轩这两个具体路段的静态净车程合计约 7 小时 47 分钟，午餐和晚高峰会压缩余量。',
      'union-rental>coalinga': routed('drive', 'union-rental', 'coalinga', 183.04, [205, 245], '候选门店经湾区和 I-5 到 Harris Ranch。路网净车程约 206 分钟；留时含部分交通波动，另留取车和用餐时间。'),
      'coalinga>sizzling': routed('drive', 'coalinga', 'sizzling', 223.66, [260, 320], '经 Grapevine 开到 City of Industry 的龙腾轩。路网净车程约 261 分钟，周日晚进城或山区路况会延长。'),
      'sizzling>sgv-stay': routed('drive', 'sizzling', 'sgv-stay', 16.10, [25, 45], '龙腾轩到 Valley Blvd 住宿候选区，路网净车程约 23 分钟。留时含进城路口和找车位。')
    },
    '2026-12-14': {
      'spicy-bay>petersen': routed('drive', 'spicy-bay', 'petersen', 19.07, [35, 65], 'Alhambra 开往 Wilshire 博物馆区，路网净车程约 28 分钟；另给市区车流和进车库留时间。'),
      'petersen>urban-light': routed('walk', 'petersen', 'urban-light', 0.21, [5, 10], '步行走 Wilshire 与 Fairfax 的人行过街口到 LACMA 街侧，含等灯。'),
      'urban-light>griffith': routed('drive', 'urban-light', 'griffith', 9.15, [40, 75], '公路里程以 Urban Light 街侧起算，净车程约 23 分钟。留时含走回车位、下午市区车流和山顶找车位；换乘 DASH 时按班次另留余量。'),
      'griffith>erwa': routed('drive', 'griffith', 'erwa', 16.80, [40, 75], '从天文台下山去 San Gabriel，路网净车程约 27 分钟。按日落后出山和晚高峰放宽。'),
      'erwa>sgv-stay': routed('drive', 'erwa', 'sgv-stay', 1.51, [5, 15], '沿 Valley Blvd 回住宿候选区，酒店位置和停车时间待定。')
    },
    '2026-12-15': {
      'hilton-plaza>la-jolla': routed('drive', 'hilton-plaza', 'la-jolla', 113.54, [150, 210], 'San Gabriel 南下至 La Jolla Cove，路网净车程约 140 分钟。原计划按橙县及海岸车流留 2.5–3.5 小时。'),
      'la-jolla>scripps': routed('walk', 'la-jolla', 'scripps', 0.16, [4, 8], '沿岸步行到 Scripps Park 的草地，拍照停留另计。'),
      'scripps>children-pool': routed('walk', 'scripps', 'children-pool', 0.38, [8, 15], '沿 Coast Blvd 步道到 Children’s Pool 上方的观景点。'),
      'children-pool>sd-stay': routed('drive', 'children-pool', 'sd-stay', 12.40, [25, 50], '从 Children’s Pool 街侧至 Little Italy 一带，路网净车程约 18 分钟。若车停在海湾东侧，再预留步行取车时间。')
    },
    '2026-12-16': {
      planNote: '计划 14:45–15:00 到租车中心，15:55 前到航站楼。两个目标间有 55–70 分钟，需覆盖还车手续、取行李、等车和接驳。',
      'balboa>san-rental': routed('drive', 'balboa', 'san-rental', 3.83, [15, 30], '从 El Prado 游客中心附近到 SAN 租车中心。路网净车程约 8 分钟，留时含出停车场和机场周边路口；加油、验车另计。'),
      'san-rental>san': {mode: 'transit', miles: 0.73, distanceKind: 'straight', minutes: [15, 35],
        detail: '租车中心至机场地图代表点直线约 0.73 英里，实际接驳里程随航站楼而变。机场免费班车全天循环；留时含候车、乘车及下车步行，还车手续另计。',
        sourceUrl: 'https://www.san.org/before-you-go-travel-tips/rental-car-center/'}
    }
  };
})();
