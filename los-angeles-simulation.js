(() => {
  window.travelSimulationPlans ??= {};
  window.travelSimulationPlans['los-angeles'] = {
    '2026-12-11': {
      start: '08:20', notBefore: '07:32',
      dwell: { hotel: 15, 'hotel#2': 0, wonkok: 60, canals: 20, beach: 15, palisades: 20, pier: 35, dan: 50 },
      note: '去程计划 07:32 PT 落地，模拟以 08:20 到 LAX 站牌开始候车为例，对应原行程约 08:40 乘车。取行李慢时可推迟起点。酒店寄存暂估 15 分钟，早午餐按 60 分钟；其余是到站后的游览或用餐估算。',
    },
    '2026-12-12': {
      start: '09:00',
      dwell: { getty: 150, sichuan: 55, rodeo: 80, gardens: 20, bao: 60 },
      holds: { getty: '10:30', gardens: '17:30' },
      note: '从 Union Station 开始。Getty 按拟预约的 10:30 时段入馆，参观 150 分钟，对应原定 13:00 离馆；预约待落实。Lily Pond 按计划 17:30 看季节灯光，实际场次需复核。逛街、用餐及看灯时长可调整。',
    },
    '2026-12-13': {
      start: '09:10',
      dwell: { hollywood: 60, dolby: 35, huitou: 60, sunset: 55, griffith: 135 },
      note: '早饭后在 Union Station 启程，取 09:10 作示例。星光大道与杜比剧院合计停留 95 分钟，另计其间步行。Los Feliz 的 55 分钟用于休息；天文台按原定 15:30–17:45 参观 135 分钟。',
    },
    '2026-12-14': {
      start: '08:45',
      dwell: { universal: 540, citywalk: 35 },
      holds: { universal: '10:00' },
      note: '从 Union Station 启程。按待购日期票的 10:00 开园方案模拟，园内 540 分钟覆盖项目、排队、午餐与晚间活动。若晚到或当日提前闭园，可缩短园内停留。CityWalk 晚餐暂估 35 分钟。',
    },
    '2026-12-15': {
      advice: {
        flex: { concert: { minStay: 10, canSkip: true } },
        bypass: {
          'hotel>broad': {
            minutes: [20, 30], sourceUrl: 'https://www.openstreetmap.org/directions?engine=fossgis_valhalla_foot&route=34.05864%2C-118.23779%3B34.054362%2C-118.250078',
            detail: '从 Metro Plaza Hotel 直接步行到 The Broad 的 Grand Avenue 入口。Valhalla 行人路网约 0.97 mi、20 分钟，已为上坡及等灯留出时间。预约前的缓冲另算。',
          },
        },
      },
      start: '09:30',
      dwell: { concert: 40, broad: 80, market: 60, littleTokyo: 80, chinatown: 65, phoenix: 20, mamalu: 75 },
      holds: { broad: '11:00' },
      note: '早餐后从酒店出发，以 09:30 试算。音乐厅外观拍照先留 40 分钟，随后走到 The Broad。按拟预约的 11:00 入场、参观 80 分钟模拟，预约待落实。商业街与餐馆停留均可调整。',
    },
    '2026-12-16': {
      advice: {
        flex: { urbanLight: { minStay: 3, canSkip: true } },
        bypass: {
          'union>petersen': {
            minutes: [30, 55], sourceUrl: 'https://petersen.org/pages/visit',
            detail: '从 Union Station 搭 D Line 到 Wilshire/Fairfax，出站直接步行到博物馆。Metro 班表样本车上约 19 分钟，总时长另含进站、候车、出站与步行。',
          },
        },
      },
      start: '08:45',
      dwell: { urbanLight: 10, petersen: 105, 'hotel#2': 75 },
      holds: { petersen: '10:00' },
      connections: {
        'union>lax': {
          name: 'FlyAway', planned: '15:00', boardBuffer: 2, ride: [30, 60],
          // Everyday schedule published by LAX for Union Station → LAX, checked 2026-11-30.
          departures: [
            '03:00', '04:00', '05:00', '05:30', '06:00', '06:30', '07:00', '07:30',
            '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
            '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
            '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
            '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30',
          ],
          sourceUrl: 'https://www.flylax.com/flyaway-bus/union-station',
        },
      },
      note: '第一次离店按 08:45 退房寄存后出发。Urban Light 拍照暂估 10 分钟，Petersen 按 10:00 开馆、参观 105 分钟。第二次到酒店预留 75 分钟打包午餐和取行李。FlyAway 原定 15:00 发车，按官方建议提前 10 分钟到站，即 14:50。发车前 2 分钟停止上客。模拟选预计到站后最早能赶上的公布班次，车程参考 30–60 分钟。',
    },
  };
})();
