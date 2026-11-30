// start 为离开当天首个地面站的当地时间。停留包含同一地点的手续或活动；
// 已在中途停留计入的缓冲用 embeddedBuffers 对应到到时提醒。
(window.travelSimulationPlans ??= {}).california = {
  '2026-12-11': {
    start: '09:35', notBefore: '09:16', dwell: {},
    note: '航班计划 09:16 PT 落地 SFO，先用 09:35 从航站楼出发试算。领行李耗时可调入出发时刻；寄存、逛街和晚餐可在各站填写。'
  },
  '2026-12-12': {
    start: '09:45', dwell: {},
    note: '原计划上午逛 Presidio，下午去渔人码头。示例从 09:45 离开隧顶公园起算，可按实际打算填写海滨步道、艺术宫和码头的游览时长。'
  },
  '2026-12-13': {
    start: '09:00', dwell: {coalinga: 60},
    embeddedBuffers: {'ca-sunday-dinner': 'coalinga'},
    note: '按市区 08:00 取车、08:30–09:00 出城的较晚时间起算。Coalinga 的 60 分钟覆盖午餐、加油及休息。龙腾轩用餐时长可按需要填写。'
  },
  '2026-12-14': {
    start: '11:50',
    dwell: {petersen: 120, 'urban-light': 10},
    holds: {griffith: '16:45'},
    embeddedBuffers: {'ca-griffith-arrival': 'urban-light'},
    note: '示例按 11:00 到蓉合、11:50 吃完出发。Petersen 取馆方常见参观时长 2–3 小时的下限，城市之光留 10 分钟。周一在天文台户外等到约 16:45 日落后再下山。'
  },
  '2026-12-15': {
    start: '11:00', dwell: {},
    note: '按 10:00 在 Hilton Plaza 吃小笼包、约 11:00 吃完南下。海岸三个观景点时长自由，可逐站填写看海和拍照时间。'
  },
  '2026-12-16': {
    start: '14:15', dwell: {'san-rental': 20},
    embeddedBuffers: {'ca-san-return': 'san-rental'},
    note: '示例以 14:15 离开 Balboa Park，对照 14:45–15:00 还车及 15:55 到航站楼的目标。在租车中心留 20 分钟交车、验车和取行李，再坐接驳。'
  }
};
