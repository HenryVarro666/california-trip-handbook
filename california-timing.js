// 计划目标据 2026-11-29 三城行程。buffer 只计途中另行预留的停留或手续，
// 逐段交通上限由 california-travel-times.js 提供。
(window.travelTimingPlans ??= {}).california = {
  '2026-12-11': [
    {
      id: 'ca-dfw-outbound', title: '07:00 CT 去程航班 · 抵达 DFW 航站楼',
      kind: 'flight', path: ['dfw'], deadline: '05:00', zone: 'CT', eventId: 'fly-sfo',
      note: 'Frontier 去程计划 07:00 CT 起飞。按 DFW 机场建议提前至少两小时抵达，目标为 05:00 CT。请按实际出发地填写到航站楼的总用时，自驾停车和接驳也算在内。',
      sourceUrl: 'https://www.dfwairport.com/dfwnewsroom/traveltips/'
    }
  ],
  '2026-12-13': [
    {
      id: 'ca-sunday-dinner', title: '赶在预计到店窗口结束前到龙腾轩',
      kind: 'plan', path: ['union-rental', 'coalinga', 'sizzling'],
      planned: '09:00', deadline: '19:30', buffer: 60, eventId: 'sizzling-dinner',
      note: '原计划 08:30–09:00 出城，以较晚的 09:00 比较。17:30–19:30 是计划到店窗口，堂食仍待确认。两段车程之外，先给 Coalinga 的午餐、加油和休息预留 60 分钟，可按实际停留调整。',
      sourceUrl: 'https://quickmap.dot.ca.gov/'
    }
  ],
  '2026-12-14': [
    {
      id: 'ca-petersen-arrival', title: '从午餐店出发，约 13:00 到 Petersen',
      kind: 'plan', path: ['spicy-bay', 'petersen'], deadline: '13:00', eventId: 'petersen-visit',
      note: '原计划 11:00 到蓉合用餐，约 13:00 到博物馆。倒推的是离开餐馆的时刻；13:00 是参观目标，门票待定。',
      sourceUrl: 'https://petersen.org/pages/visit'
    },
    {
      id: 'ca-griffith-arrival', title: '离开 Petersen，经城市之光到天文台',
      kind: 'plan', path: ['petersen', 'urban-light', 'griffith'], deadline: '15:30', buffer: 10,
      eventId: 'griffith-sunset',
      note: '计划约 13:00 进博物馆、约 15:30 到天文台户外。倒推从博物馆离开的时间。除过街、取车和上山车程外，先留 10 分钟看灯柱；若看展较久，可调整天文台到达目标。',
      sourceUrl: 'https://griffithobservatory.lacity.gov/visit/getting-here/'
    },
    {
      id: 'ca-erwa-arrival', title: '看完日落，约 18:15 到二娃冷锅鱼',
      kind: 'plan', path: ['griffith', 'erwa'], deadline: '18:15', eventId: 'erwa-dinner',
      note: '当日约 16:45 日落。可将倒推结果与打算结束观景、开车下山的时刻对照；18:15 是晚餐计划，堂食时段待店家确认。',
      sourceUrl: 'https://www.erwacoldpotfish.com/'
    }
  ],
  '2026-12-16': [
    {
      id: 'ca-san-return', title: '17:56 PT 返程航班 · 还车并接驳到 SAN',
      kind: 'flight', path: ['balboa', 'san-rental', 'san'], deadline: '15:55', buffer: 20,
      eventId: 'san-terminal',
      checkpoint: {at: 'san-rental', deadline: '15:00', note: '计划 14:45–15:00 到租车中心，15:00 是抵达还车点的较晚目标。'},
      note: '从 Balboa Park 离开后，计划 15:55 前到航站楼，搭乘 17:56 PT 的 Alaska 航班。公园到租车中心和免费接驳分开计时；另给交车、检查和取行李预留 20 分钟。需要加油时可增加预留。',
      sourceUrl: 'https://www.san.org/before-you-go-travel-tips/rental-car-center/'
    }
  ]
};
