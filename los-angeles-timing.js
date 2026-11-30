(() => {
  window.travelTimingPlans ??= {};
  window.travelTimingPlans['los-angeles'] = {
    '2026-12-11': [
      {
        id: 'dfw-terminal', title: '去程 · 04:00 到 DFW 航站楼', kind: 'flight',
        path: ['dfw'], zone: 'CT', deadline: '04:00', eventId: 'dfw-arrive',
        note: '06:00 CT 起飞，行程按提前两小时到航站楼安排。输入自己到航站楼所需的总时间；若自驾，计入停车和 Remote 班车。03:30 是原计划抵达停车场的时间。',
        sourceUrl: 'https://www.dfwairport.com/park/remote/',
      },
      {
        id: 'santa-monica-train', title: '早午餐后搭 E Line 到海边', kind: 'plan',
        path: ['wonkok', 'dtSantaMonica'], planned: '11:30', deadline: '13:00', eventId: 'westbound',
        note: '行程按 11:30 从 Won Kok 离开、13:00 到 Downtown Santa Monica 站安排。前往威尼斯运河的公交和步行从该站另算。',
        sourceUrl: 'https://www.metro.net/riding/schedules/',
      },
      {
        id: 'pier-before-sunset', title: '从海崖公园步行去码头看日落', kind: 'plan',
        path: ['palisades', 'pier'], deadline: '16:44', eventId: 'pier-sunset',
        note: '16:44 是行程采用的约略日落时刻。可据此倒推从公园图钉开始走的时间，临时人行通道和拍照停留会影响抵达。',
        sourceUrl: 'https://www.santamonicapier.org/faqs',
      },
    ],
    '2026-12-12': [
      {
        id: 'getty-entry', title: '盖蒂中心 10:30 入场 · 待预约', kind: 'reservation',
        path: ['union', 'getty'], planned: '09:00', deadline: '10:30', buffer: 15, eventId: 'getty-visit',
        note: '原计划 09:00 从 Union Station 出发，地铁换网约车，再从山下搭电车到展馆。此处按目标票面时段倒推，并自行多留 15 分钟找入口、准备票券。预约成功后按确认单的到达地点和时段调整。',
        sourceUrl: 'https://www.getty.edu/visit/center/',
      },
      {
        id: 'getty-lunch', title: '从盖蒂下山去吃川菜', kind: 'plan',
        path: ['getty', 'sichuan'], planned: '13:00', deadline: '13:30', eventId: 'sichuan-lunch',
        note: '13:00 是计划离开展馆的时间，13:30 是希望到店的时间。下山电车、761 路公交和最后一段步行均在这段路程内。午餐时间可顺延。',
        sourceUrl: 'https://www.getty.edu/visit/center/parking-and-transportation/',
      },
    ],
    '2026-12-13': [
      {
        id: 'griffith-uphill', title: '从 Vermont/Sunset 上山到天文台', kind: 'plan',
        path: ['sunset', 'griffith'], planned: '14:30', deadline: '15:30', eventId: 'griffith-visit',
        note: '行程安排 14:30 开始换乘 DASH，目标 15:30 到天文台。候车时间已计入估算，按当天班次确定何时结束在 Los Feliz 的休息。',
        sourceUrl: 'https://www.ladottransit.com/dash/observatory-los-feliz/',
      },
      {
        id: 'griffith-evening-return', title: '下山回唐人街吃晚餐', kind: 'plan',
        path: ['griffith', 'hotel'], planned: '17:45', deadline: '19:00', eventId: 'griffith-return',
        note: '17:45 左右离开天文台，19:00 是原计划吃晚餐的时间。路线只算到酒店；若餐馆还有一段路，需另外留时间。',
        sourceUrl: 'https://www.ladottransit.com/dash/observatory-los-feliz/',
      },
    ],
    '2026-12-14': [
      {
        id: 'universal-opening', title: '环球影城 · 开园前到入口', kind: 'plan',
        path: ['union', 'studioStation', 'universal'], planned: '08:45', deadline: '10:00', buffer: 15, eventId: 'universal-visit',
        note: '按 08:45 在 Union Station 搭地铁、10:00 开园的计划试算，普通票待购。地面路程含候车及上山接驳，此处另按个人计划留 15 分钟过安检。实际开园时间和排队长度以当日为准。',
        sourceUrl: 'https://www.universalstudioshollywood.com/web/en/us/calendar-and-hours',
      },
    ],
    '2026-12-15': [
      {
        id: 'broad-entry', title: 'The Broad 11:00 入场 · 待预约', kind: 'reservation',
        path: ['concert', 'broad'], deadline: '11:00', buffer: 10, eventId: 'broad-visit',
        note: '行程将 10:00–11:00 留给音乐厅外观及去美术馆的步行，离开音乐厅的具体时刻可调整。此处自行预留 10 分钟在 Grand Avenue 入口找队伍、准备票券。预约成功后核对入场说明。',
        sourceUrl: 'https://www.thebroad.org/visit',
      },
      {
        id: 'broad-to-market', title: '参观后去 Grand Central Market 午餐', kind: 'plan',
        path: ['broad', 'market'], planned: '12:20', deadline: '12:30', eventId: 'market-lunch',
        note: '行程排到 12:20 结束参观，12:30 开始午餐。这里只算从馆门到市场的步行，选摊位和排队点单另计。',
        sourceUrl: 'https://grandcentralmarket.com/visit-the-market/',
      },
    ],
    '2026-12-16': [
      {
        id: 'petersen-morning', title: '途经 Urban Light 去汽车博物馆', kind: 'plan',
        path: ['union', 'urbanLight', 'petersen'], planned: '09:00', deadline: '10:00', eventId: 'petersen-visit',
        note: '若 09:00 已到 Union Station 开始搭 D Line，目标 10:00 到博物馆。路程含在 LACMA 下车步行与过街，不含在 Urban Light 拍照的停留。',
        sourceUrl: 'https://petersen.org/pages/visit',
      },
      {
        id: 'lax-terminal', title: '返程 · 搭 15:00 FlyAway 去 LAX', kind: 'flight',
        path: ['hotel', 'union', 'lax'], planned: '14:15', deadline: '16:30', eventId: 'lax-deadline',
        checkpoint: { at: 'union', deadline: '14:50', note: 'Union Station East，Patsaouras Transit Plaza 的 Bus Bay 1。按 15:00 发车、提前 10 分钟候车倒推；出门前核对当天班表。' },
        note: '按午餐和取行李在 14:15 结束后立即离店试算。计划 15:00 发车，早到 Union Station 需等车。16:30 是到航站楼的目标，Delta 计划 18:54 PT 起飞。若赶不上原班次，按下一班或替代交通的实际时间重算。',
        sourceUrl: 'https://www.flylax.com/flyaway-bus/union-station',
      },
    ],
  };
})();
