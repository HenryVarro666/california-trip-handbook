(() => {
  const pt = 'America/Los_Angeles';
  const ct = 'America/Chicago';
  const quoteDate = '2026-11-29';
  const metro = 'https://www.metro.net/riding/schedules/';
  const flyaway = 'https://www.flylax.com/flyaway-bus/union-station';
  const universal = 'https://www.universalstudioshollywood.com/web/en/us/calendar-and-hours';
  const petersen = 'https://petersen.org/pages/visit';
  const getty = 'https://www.getty.edu/visit/center/';
  const broad = 'https://www.thebroad.org/visit';
  const hotel = 'Chinatown · Metro Plaza Hotel（待订）';

  function site(name, lat, lng, address, city = '洛杉矶') {
    return { name, lat, lng, address, city };
  }

  function event(id, title, time, type, fields = {}) {
    return { id, title, time, type, status: '计划中', ...fields };
  }

  function dailyFood(date, amount, eventId) {
    return {
      id: `food-${date}`, title: '当天餐饮', category: '餐饮', amount, day: date,
      basis: '预算', status: '计划中', event: eventId,
      note: '一人当天餐饮合计，含税和常规小费。各餐参考价已计入当日额度。',
    };
  }

  (window.travelTrips ??= []).push({
    id: 'los-angeles', name: '洛杉矶六天自由行', shortName: '洛杉矶自由行',
    start: '2026-12-11', end: '2026-12-16', timeZone: pt, people: 1, currency: 'USD', nights: 5,
    mode: '公共交通与步行', route: 'DFW → 洛杉矶 LAX → DFW',
    source: { label: '洛杉矶逐日行程与预算' },
    places: {
      // LA attractions use the original six-day map. FAA airport reference point for DFW:
      // https://www.faa.gov/air_traffic/publications/atpubs/aip_html/part3_ad_2.0_texas.html
      dfw: site('达拉斯–沃思堡机场 DFW', 32.89723, -97.03769, 'DFW International Airport, TX', '达拉斯–沃思堡'),
      lax: site('洛杉矶国际机场 LAX', 33.94217, -118.42136, 'Los Angeles International Airport, CA'),
      hotel: site('Metro Plaza Hotel', 34.05864, -118.23779, '711 N Main St, Los Angeles, CA'),
      canals: {
        ...site('Venice Canals', 33.98418, -118.46619, 'Venice Canal Historic District'),
        navigation: 'Venice Canals Walkway, Dell Avenue, Venice, CA',
        attraction: {
          label: '威尼斯运河', category: '历史街区',
          summary: '住宅间的六条运河由小拱桥连起来，桥上能看到水边人家和停泊的小船。',
          tip: '沿公共步道过桥，进出时留意住户院落的边界。这一站可按下机后的体力取舍。',
          url: 'https://venicecanals.org/canals/',
        },
      },
      beach: {
        ...site('Venice Beach', 33.97996, -118.46877, 'Venice Beach, Los Angeles, CA'),
        navigation: 'Venice Beach Boardwalk, 1800 Ocean Front Walk, Venice, CA 90291',
        attraction: {
          label: '威尼斯海滩', category: '海滩',
          summary: 'Ocean Front Walk 平行于海岸，一侧是沙滩，另一侧有小店和露天球场。',
          tip: '从运河步行到海边后，沿 Ocean Front Walk 走一段，再往 Santa Monica。',
          url: 'https://beaches.lacounty.gov/venice-beach/',
        },
      },
      palisades: {
        ...site('Palisades Park', 34.02252, -118.50840, 'Palisades Park, Santa Monica, CA', 'Santa Monica'),
        navigation: 'Palisades Park, Ocean Avenue, Santa Monica, CA',
        attraction: {
          label: '海崖公园', category: '海滨公园',
          summary: 'Ocean Avenue 旁的崖顶步道可以俯看圣莫尼卡湾，沿路有长椅和观景点。',
          tip: '从 Ocean Avenue 一侧进入公园，沿步道向南走，下一站是圣莫尼卡码头。',
          url: 'https://www.santamonica.gov/places/parks/palisades-park',
        },
      },
      pier: {
        ...site('Santa Monica Pier', 34.00890, -118.49740, 'Santa Monica Pier, Santa Monica, CA', 'Santa Monica'),
        navigation: 'Santa Monica Pier, Santa Monica, CA 90401',
        attraction: {
          label: '圣莫尼卡码头', category: '海滨码头',
          summary: '从木码头回望摩天轮与海岸线，日落后还可以拍到游乐园灯光。',
          tip: '码头桥施工期间，按现场标示走临时人行通道。行程按约 16:44 看日落。',
          url: 'https://www.santamonicapier.org/faqs',
        },
      },
      getty: {
        ...site('Getty Center', 34.07702, -118.47401, 'Getty Center, Los Angeles, CA'),
        navigation: 'Getty Center Visitor Entrance, N Sepulveda Blvd & Getty Center Dr, Los Angeles, CA 90049',
        attraction: {
          label: '盖蒂中心', category: '美术馆',
          summary: '山顶展馆和中央花园相连，逛完画廊可以沿步道看园景和洛杉矶市区。',
          tip: '计划预约 10:30 免费入场。网约车定位山下的公共入口，另留搭电车上山的时间。',
          url: 'https://www.getty.edu/visit/center/parking-and-transportation/',
        },
      },
      rodeo: {
        ...site('Rodeo Drive', 34.06750, -118.40095, 'Rodeo Drive, Beverly Hills, CA', 'Beverly Hills'),
        navigation: 'Two Rodeo Drive, 9480 Dayton Way, Beverly Hills, CA 90210',
        attraction: {
          label: '罗迪欧大道', category: '购物街区',
          summary: '沿 Rodeo Drive 看精品橱窗，再拐进 Two Rodeo 的弧形石板路看拱廊与喷泉。',
          tip: '可从 Two Rodeo 的 Dayton Way 一侧开始，逛完步行去 Beverly Gardens Park。',
          url: 'https://lovebeverlyhills.com/articles/view/two-rodeo-drive',
        },
      },
      gardens: {
        ...site('Beverly Gardens Park', 34.07229, -118.40350, 'Beverly Gardens Park, Beverly Hills, CA', 'Beverly Hills'),
        navigation: 'Beverly Hills Sign and Lily Pond, 9439 Santa Monica Blvd, Beverly Hills, CA 90210',
        attraction: {
          label: '比佛利荷池', category: '城市公园',
          summary: '池水倒映着 Beverly Hills 城市招牌，池畔能把两者一起拍进画面。',
          tip: '公园沿大道延伸数个街区，导航到 Lily Pond。行程暂按 17:30 看季节灯光，场次以活动公告为准。',
          url: 'https://lovebeverlyhills.com/things-to-do/view/beverly-hills-sign-and-lily-pond',
        },
      },
      hollywood: {
        ...site('星光大道与 TCL 中国剧院', 34.10207, -118.34095, 'Hollywood Blvd, Los Angeles, CA'),
        navigation: 'TCL Chinese Theatre, 6925 Hollywood Blvd, Hollywood, CA 90028',
        attraction: {
          label: '星光大道', category: '电影地标',
          summary: '人行道上铺着明星星章，中国剧院前庭则保存着影人的水泥手印和脚印。',
          tip: '从 TCL Chinese Theatre 主楼前庭开始，沿 Hollywood Boulevard 步行到杜比剧院。',
          url: 'https://www.tclchinesetheatres.com/tours',
        },
      },
      dolby: {
        ...site('Dolby Theatre', 34.10269, -118.34047, 'Hollywood Blvd, Los Angeles, CA'),
        navigation: 'Dolby Theatre, 6801 Hollywood Blvd, Hollywood, CA 90028',
        attraction: {
          label: '杜比剧院', category: '剧院建筑',
          summary: '好莱坞大道上的高门廊通往剧院，沿阶梯两侧可找历届奥斯卡最佳影片的铭牌。',
          tip: '从 Ovation Hollywood 临街入口看门廊和台阶，本次按步行外观安排。',
          url: 'https://dolbytheatre.com/about/about-the-dolby-theatre/',
        },
      },
      griffith: {
        ...site('格里菲斯天文台', 34.11822, -118.30029, 'Griffith Observatory, Los Angeles, CA'),
        navigation: 'Griffith Observatory, 2800 E Observatory Rd, Los Angeles, CA 90027',
        attraction: {
          label: '格里菲斯天文台', category: '天文台',
          summary: '展厅里能看天文学展品，室外平台能同时眺望城市与山上的 Hollywood 标志。',
          tip: '本行程计划周日 15:30 到，先看展厅再到平台等日落。DASH 接驳后留出步行时间。',
          url: 'https://griffithobservatory.lacity.gov/visit/',
        },
      },
      universal: {
        ...site('好莱坞环球影城', 34.13923, -118.35438, 'Universal Studios Hollywood, Universal City, CA'),
        navigation: 'Universal Studios Hollywood, 100 Universal City Plaza, Universal City, CA 91608',
        attraction: {
          label: '好莱坞环球影城', category: '主题乐园',
          summary: '从超级任天堂世界到哈利·波特园区，Studio Tour 电车一路穿过影视拍摄场地。',
          tip: 'B Line 到 Universal / Studio City 后换免费接驳车。入园后用园方 App 核对排队时间和当天演出。',
          url: 'https://www.universalstudioshollywood.com/web/en/us/plan-your-visit/directions-parking',
        },
      },
      concert: {
        ...site('Walt Disney Concert Hall', 34.05543, -118.24991, 'Walt Disney Concert Hall, Los Angeles, CA'),
        navigation: 'Walt Disney Concert Hall, 111 S Grand Ave, Los Angeles, CA 90012',
        attraction: {
          label: '迪士尼音乐厅', category: '音乐建筑',
          summary: '弗兰克·盖里的弧形不锈钢外墙像交叠的船帆，绕着街角走能看到反光变化。',
          tip: '本次沿 Grand Avenue 看建筑外观，拍完向南步行去 The Broad。',
          url: 'https://www.laphil.com/about-us/our-venues/about-walt-disney-concert-hall',
        },
      },
      broad: {
        ...site('The Broad', 34.05446, -118.25059, 'The Broad, Los Angeles, CA'),
        navigation: 'The Broad, 221 S Grand Ave, Los Angeles, CA 90012',
        attraction: {
          label: '布罗德美术馆', category: '当代美术馆',
          summary: '蜂巢状白色外墙后是当代艺术展厅。草间弥生的大型镜屋可步入，内部由微光和镜面构成。',
          tip: '计划约 11:00 从 Grand Avenue 入馆。想进大型镜屋，预约时选含 Infinity Mirrored Room 的票种。',
          url: 'https://www.thebroad.org/visit',
        },
      },
      market: {
        ...site('Grand Central Market', 34.05082, -118.24893, 'Grand Central Market, Los Angeles, CA'),
        navigation: 'Grand Central Market, 317 S Broadway, Los Angeles, CA 90013',
        attraction: {
          label: '中央市场', category: '历史市场',
          summary: '这座老市场自 1917 年营业，室内摊位汇集洛杉矶不同社区的口味。',
          tip: '从 Broadway 一侧进入。计划在市场选一份主食，吃完接着去小东京。',
          url: 'https://grandcentralmarket.com/visit-the-market/',
        },
      },
      littleTokyo: {
        ...site('Little Tokyo', 34.04905, -118.23988, 'Japanese Village Plaza, Los Angeles, CA'),
        navigation: 'Japanese Village Plaza, 335 E 2nd St, Los Angeles, CA 90012',
        attraction: {
          label: '小东京', category: '文化街区',
          summary: 'Japanese Village Plaza 是小东京的步行商场，沿街可以看日式餐馆、小铺和橱窗。',
          tip: '这段散步以 Japanese Village Plaza 为落点，从 East 2nd Street 一侧即可进入。',
          url: 'https://www.japanesevillageplaza.net/faq',
        },
      },
      chinatown: {
        ...site('Chinatown Central Plaza', 34.06530, -118.23757, 'Chinatown Central Plaza, Los Angeles, CA'),
        navigation: 'Chinatown Central Plaza, 943 N Broadway, Los Angeles, CA 90012',
        attraction: {
          label: '唐人街中央广场', category: '历史街区',
          summary: '中央广场保留了洛杉矶新唐人街的商业庭院，从 Broadway 的门楼步行进去便能逛到店铺。',
          tip: '按 Central Plaza 定位，逛完沿 North Broadway 顺路到 Phoenix Bakery。',
          url: 'https://tourism.lacity.gov/neighborhood-gems/cultural-neighborhoods',
        },
      },
      urbanLight: {
        ...site('Urban Light', 34.06305, -118.35922, 'LACMA, Wilshire Blvd, Los Angeles, CA'),
        navigation: 'Urban Light at LACMA, 5905 Wilshire Blvd, Los Angeles, CA 90036',
        attraction: {
          label: '城市之光', category: '户外艺术',
          summary: '克里斯·伯登将 202 盏旧街灯排成整齐的灯阵，白天可以近看不同灯柱的装饰。',
          tip: '作品在 LACMA 临 Wilshire Boulevard 的露天广场，早上看完可步行过街去汽车博物馆。',
          url: 'https://www.lacma.org/guides/urbanlight',
        },
      },
      petersen: {
        ...site('Petersen 汽车博物馆', 34.06232, -118.36119, 'Petersen Automotive Museum, Los Angeles, CA'),
        navigation: 'Petersen Automotive Museum, 6060 Wilshire Blvd, Los Angeles, CA 90036',
        attraction: {
          label: '彼得森汽车馆', category: '汽车博物馆',
          summary: '从街角就能看见红色外墙上的银色带状结构，馆内通过实车展览讲汽车设计和文化。',
          tip: '正馆是本次参观重点。地下 Vault 需另买票，上午结束后还要回酒店取行李。',
          url: 'https://petersen.org/pages/visit',
        },
      },
      // For these restaurants the U.S. Census Geocoder matched the public street address.
      // Coordinates approximate the street address; the address identifies the restaurant.
      // https://geocoding.geo.census.gov/geocoder/Geocoding_Services_API.html
      wonkok: site('Won Kok', 34.06185, -118.23708, '210 Alpine St, Los Angeles, CA 90012'),
      dan: site('Dan Modern Chinese', 34.01487, -118.49693, '1403 2nd St, Santa Monica, CA 90401', 'Santa Monica'),
      sichuan: site('Sichuan Impression West LA', 34.04814, -118.44305, '11057 Santa Monica Blvd, Los Angeles, CA 90025'),
      bao: site('Bao Dim Sum House', 34.07601, -118.36955, '8256 Beverly Blvd, Los Angeles, CA 90048'),
      huitou: site('Hui Tou Xiang Hollywood', 34.10057, -118.32960, '1643 N Cahuenga Blvd, Los Angeles, CA 90028'),
      phoenix: site('Phoenix Bakery', 34.06597, -118.23647, '969 N Broadway, Los Angeles, CA 90012'),
      mamalu: site('Mama Lu’s Dumpling House', 34.05987, -118.23779, '700 N Spring St, Los Angeles, CA 90012'),
      // Station coordinates from LA Metro GTFS: https://gitlab.com/LACMTA/gtfs_rail
      union: site('Union Station', 34.056197, -118.234249, 'Union Station, Los Angeles, CA'),
      dtSantaMonica: site('Downtown Santa Monica 站', 34.01401, -118.491384, 'Downtown Santa Monica Station', 'Santa Monica'),
      sunset: site('Vermont / Sunset 站', 34.097708, -118.291756, 'Vermont / Sunset Station, Los Angeles, CA'),
      studioStation: site('Universal / Studio City 站', 34.140002, -118.362699, 'Universal / Studio City Station'),
      // CityWalk restaurant point: https://www.openstreetmap.org/node/12056657423
      citywalk: { name: 'Panda Express · CityWalk 二楼', address: '1000 Universal City Plaza V202（二楼）, Universal City, CA 91608', lat: 34.1361635, lng: -118.3524785, city: '洛杉矶' },
    },
    days: [
      {
        id: '2026-12-11', title: '威尼斯与圣莫尼卡海岸', summary: '早班机飞抵洛杉矶，唐人街寄存行李，傍晚在码头看日落。', overnight: hotel,
        events: [
          event('dfw-arrive', '到 DFW 航站楼', '04:00 CT 前', 'deadline', { place: 'dfw', detail: '自驾约 03:30 CT 到 Remote 停车场，再坐接驳车。接送以 04:00 CT 到航站楼为目标。', costIds: ['dfw-ground'] }),
          event('outbound', 'Frontier · DFW → LAX', '06:00 CT → 07:32 PT', 'flight', {
            from: 'dfw', to: 'lax', status: '待订', costIds: ['outbound-fare'],
            schedule: { start: '2026-12-11T06:00:00-06:00', end: '2026-12-11T07:32:00-08:00', startZone: ct, endZone: pt },
            detail: '参考票价含一个座位下小包。抵达后前往 FlyAway 乘车处。',
          }),
          event('inbound-bus', 'FlyAway 进城', '约 08:40 PT', 'transit', { from: 'lax', to: 'union', detail: '坐到 Union Station。洛杉矶当地行程使用太平洋时间。', url: flyaway, costIds: ['la-transit'] }),
          event('store-bags', '酒店寄存行李', '10:15 前', 'stay', { place: 'hotel', detail: '先询问前台能否提前寄存。五晚连住，晚上回来办理入住。', costIds: ['lodging'], status: '住宿待订' }),
          event('wonkok-brunch', 'Won Kok 粤式早午餐', '10:30–11:30', 'food', { place: 'wonkok', detail: '烧卖、叉烧包或炒面，计划 $14–18。', url: 'https://linktr.ee/wonkokrestaurant', costIds: ['food-2026-12-11'] }),
          event('westbound', '换 E Line 去海边', '11:30–13:00', 'transit', { from: 'wonkok', to: 'dtSantaMonica', detail: '步行或搭 A Line 一站到 Little Tokyo/Arts District，换 E Line 向西。', url: metro }),
          event('canal-walk', 'Venice Canals 运河', '13:00–15:15 时段内', 'visit', { place: 'canals', status: '可选', detail: '用当地公交和步行串联运河、海滩。若想休息，可从 Downtown Santa Monica 直接往海边。' }),
          event('venice-beach', 'Venice Beach 海岸散步', '运河之后', 'walk', { from: 'canals', to: 'beach', place: 'beach', status: '可选', detail: '15:15 左右回 Santa Monica。' }),
          event('coastal-park', 'Palisades Park 海景', '15:15–17:15 时段内', 'visit', { place: 'palisades', detail: '沿海岸向南走到码头。' }),
          event('pier-sunset', 'Santa Monica 码头日落', '约 16:44', 'visit', { from: 'palisades', to: 'pier', place: 'pier', detail: '天黑后可拍摩天轮。', url: 'https://www.santamonicapier.org/faqs' }),
          event('dan-dinner', 'Dan Modern Chinese 晚餐', '17:30 起', 'food', { place: 'dan', detail: '饺子、面或炒饭约 $22–27。饭后搭 E Line 返回 Chinatown，预计 20:15 前后到酒店。', url: 'https://www.danmodernchinese.com/pages/santa-monica', costIds: ['food-2026-12-11'] }),
          event('check-in', '返回 Chinatown 办理入住', '晚餐后', 'stay', { place: 'hotel', from: 'dan', to: 'hotel', costIds: ['lodging'] }),
        ],
      },
      {
        id: '2026-12-12', title: 'Getty 与比佛利山庄', summary: '上午看 Getty 花园和摄影展，下午沿 Rodeo Drive 去看灯光秀。', overnight: hotel,
        events: [
          event('getty-breakfast', '唐人街早餐', '08:00–09:00', 'food', { detail: '买面包、咖啡和水，之后到 Union Station。', costIds: ['food-2026-12-12'] }),
          event('getty-transfer', '地铁转网约车上 Getty', '09:00–10:30', 'transit', { from: 'union', to: 'getty', detail: 'D Line 至 Wilshire/La Cienega，网约车到访客入口，再坐上山电车。', costIds: ['la-transit'], url: 'https://www.getty.edu/visit/center/parking-and-transportation/' }),
          event('getty-visit', 'Getty Center 定时参观', '10:30–13:00', 'visit', { place: 'getty', status: '待预约', costIds: ['getty-ticket'], detail: '预约 10:30 免费入场。看花园、建筑和摄影展 Every Minute Is History。', url: getty }),
          event('sichuan-lunch', 'Sichuan Impression 川菜午餐', '约 13:30 入座', 'food', { place: 'sichuan', detail: '13:00 下山，搭 761 向南后步行。预计午餐 $20–25。', costIds: ['food-2026-12-12'], url: 'https://sichuanimpressions.com/locations2' }),
          event('rodeo-walk', 'Rodeo Drive 与 Two Rodeo', '14:30–17:30 时段内', 'walk', { place: 'rodeo', detail: '沿 Santa Monica Blvd 向东，步行去 Beverly Gardens Park。' }),
          event('gardens-lights', 'Lily Pond 灯光秀', '17:30', 'visit', { from: 'rodeo', to: 'gardens', place: 'gardens', url: 'https://lovebeverlyhills.com/itineraries/view/celebrate-together-in-beverly-hills' }),
          event('bao-dinner', 'Bao Dim Sum House 晚餐', '18:15–20:30 含返程', 'food', { place: 'bao', detail: '选两三份点心或一份主食，约 $22–27，再回 Chinatown。', url: 'https://www.baodimsum.com/menu', costIds: ['food-2026-12-12'] }),
          event('bao-return', '晚餐后返回唐人街', '晚餐后', 'transit', { from: 'bao', to: 'hotel', detail: '按原行程回唐人街住宿区，出发时查从 Beverly Blvd 返回的班次。', url: metro, costIds: ['la-transit'] }),
        ],
      },
      {
        id: '2026-12-13', title: '好莱坞与格里菲斯', summary: '沿星光大道看剧院，午后搭 DASH 上山看天文台、日落和夜景。', overnight: hotel,
        events: [
          event('hollywood-transfer', '早餐后搭 B Line', '08:30–10:00', 'transit', { from: 'union', to: 'hollywood', detail: '在 Hollywood/Highland 下车。出行前核对当天生效的新班表。', url: metro }),
          event('theatre-walk', '星光大道与中国剧院', '10:00–11:45 时段内', 'walk', { place: 'hollywood', detail: '沿 Hollywood Blvd 步行，拍剧院外观。' }),
          event('dolby-visit', 'Dolby Theatre 外观', '午餐前', 'visit', { from: 'hollywood', to: 'dolby', place: 'dolby' }),
          event('huitou-lunch', 'Hui Tou Xiang 锅贴', '12:00–13:00', 'food', { place: 'huitou', detail: '回头锅贴、汤饺或馄饨，约 $17–22。', url: 'https://www.huitouxiang.com/order-online', costIds: ['food-2026-12-13'] }),
          event('los-feliz', 'B Line 至 Los Feliz', '13:00–14:30', 'transit', { place: 'sunset', from: 'huitou', to: 'sunset', detail: '从 Hollywood/Vine 上车，Vermont/Sunset 下车，换 DASH 前可休息。', url: metro }),
          event('griffith-shuttle', 'DASH 接驳上山', '14:30 起', 'transit', { from: 'sunset', to: 'griffith', detail: '计划 15:30 到天文台。', url: 'https://www.ladottransit.com/dash/observatory-los-feliz/' }),
          event('griffith-visit', '格里菲斯天文台与日落', '约 15:30–17:45', 'visit', { place: 'griffith', detail: '先看免费展厅和 Hollywood Sign。约 16:45 日落，之后留半小时看夜景。天象厅票可另买。', url: 'https://griffithobservatory.lacity.gov/visit/getting-here/' }),
          event('griffith-return', '搭 DASH 和 B Line 回唐人街', '17:45 左右出发', 'transit', { from: 'griffith', to: 'hotel', detail: '从天文台下山，在 Vermont/Sunset 换 B Line，再由 Union Station 步行回酒店附近。', url: 'https://www.ladottransit.com/dash/observatory-los-feliz/', costIds: ['la-transit'] }),
          event('chinatown-dinner', '唐人街烧味饭', '约 19:00', 'food', { detail: '在 Metro Plaza 酒店附近吃饭，具体餐馆待定。', costIds: ['food-2026-12-13'] }),
        ],
      },
      {
        id: '2026-12-14', title: '环球影城一日', summary: '从超级任天堂世界出发，乘 Studio Tour，看哈利·波特园区的夜间表演。', overnight: hotel,
        events: [
          event('universal-transfer', 'B Line 与上山接驳车', '08:00–10:00', 'transit', { from: 'union', to: 'studioStation', detail: '早餐后约 08:45 搭地铁，在 Universal / Studio City 换免费班车，开园前安检。', url: 'https://www.universalstudioshollywood.com/web/en/us/plan-your-visit/directions-parking' }),
          event('universal-visit', '环球影城 · 超级任天堂世界', '10:00–11:45', 'visit', { place: 'universal', status: '待购票', costIds: ['universal-ticket'], detail: '普票预算上限 $145，先玩 Mario Kart。全日按 10:00–19:00 规划，入园前确认开园时间。', url: universal }),
          event('studio-tour', 'Studio Tour 摄影棚电车', '11:45–13:15', 'visit', { place: 'universal', detail: '共用园区图钉。排队较长可先吃午饭，再按园方 App 回来。' }),
          event('park-lunch', '园内午餐', '13:15–14:00', 'food', { place: 'universal', detail: 'Three Broomsticks 等园内餐厅，一份主食约 $20–25。', costIds: ['food-2026-12-14'] }),
          event('potter', '哈利·波特园区', '14:00–17:00', 'visit', { place: 'universal', detail: '选一个喜欢的项目，或看 Grinch 节日装饰。' }),
          event('universal-night', '霍格沃茨投影或季节表演', '17:00–19:00', 'visit', { place: 'universal', detail: '依当天园方 App 公布场次和闭园时间安排。', url: universal }),
          event('citywalk-dinner', 'CityWalk 二楼简餐', '19:00–21:00 含返程', 'food', { place: 'citywalk', detail: 'Panda Express 约 $15–19，之后搭接驳和 B Line 回酒店。', url: 'https://www.pandaexpress.com/locations/ca/universal-city/530', costIds: ['food-2026-12-14'] }),
          event('citywalk-return', '接驳车和 B Line 回酒店', '晚餐后', 'transit', { from: 'citywalk', to: 'hotel', detail: '搭免费接驳下山，在 Universal / Studio City 转 B Line 至 Union Station，再步行回酒店。', url: metro, costIds: ['la-transit'] }),
        ],
      },
      {
        id: '2026-12-15', title: '市中心、小东京与唐人街', summary: '预约 The Broad 常设展，穿过中央市场和小东京，傍晚回唐人街吃小笼包。', overnight: hotel,
        events: [
          event('bunker-hill', '早餐后到 Bunker Hill', '08:30–10:00', 'walk', { from: 'hotel', to: 'concert', detail: '从酒店步行或短程公交过去。' }),
          event('concert-hall', '迪士尼音乐厅外观', '10:00–11:00', 'visit', { place: 'concert', detail: '拍完外观提前到 The Broad。' }),
          event('broad-visit', 'The Broad 常设展', '11:00–12:20', 'visit', { place: 'broad', status: '待预约', detail: '选 11:00 免费票。大型草间弥生镜屋需要相应票种。', url: broad, costIds: ['broad-ticket'] }),
          event('market-lunch', 'Grand Central Market 午餐', '12:30–13:30', 'food', { place: 'market', detail: '选一家主食摊，约 $15–18。', url: 'https://grandcentralmarket.com/visit-the-market/', costIds: ['food-2026-12-15'] }),
          event('little-tokyo', 'Little Tokyo 散步', '13:45–15:15', 'walk', { place: 'littleTokyo', detail: '走 Japanese Village Plaza，留一段时间休息。' }),
          event('central-plaza', 'Chinatown Central Plaza', '15:15–17:15 时段内', 'walk', { place: 'chinatown', detail: '下午回唐人街，顺路到 Phoenix Bakery。' }),
          event('bakery', 'Phoenix Bakery 点心', '晚餐前', 'food', { place: 'phoenix', url: 'https://www.phoenixbakeryinc.com/about-1', costIds: ['food-2026-12-15'] }),
          event('mamalu-dinner', 'Mama Lu’s 小笼包', '17:30–19:00', 'food', { place: 'mamalu', detail: '小笼包或煎饺搭一碗面，约 $20–25。', url: 'https://www.mamalusdumpling.com/location', costIds: ['food-2026-12-15'] }),
        ],
      },
      {
        id: '2026-12-16', title: '汽车博物馆与返程', summary: '上午看 Urban Light 和 Petersen。下午取行李搭 FlyAway，搭晚班机回 DFW。', overnight: '当晚抵达达拉斯–沃思堡',
        events: [
          event('checkout', '退房并寄存小包', '08:00–09:00', 'stay', { place: 'hotel', detail: '早餐后在前台寄存，午餐时回来取。', costIds: ['lodging'] }),
          event('urban-light', 'D Line 至 Urban Light', '09:00–10:00', 'transit', { place: 'urbanLight', from: 'union', to: 'urbanLight', detail: '在 Wilshire/Fairfax 下车，经过 LACMA 户外灯柱后步行去对街 Petersen。', url: 'https://www.lacma.org/faq' }),
          event('petersen-visit', 'Petersen 汽车博物馆', '10:00–11:45', 'visit', { place: 'petersen', detail: '普通票预算 $23，参观速度纪录车和 Mercedes-Benz 百年展。', status: '待购票', url: petersen, costIds: ['petersen-ticket'] }),
          event('return-chinatown', '回 Chinatown', '12:00–13:00', 'transit', { from: 'petersen', to: 'hotel', detail: '搭 D Line 回城。', url: metro }),
          event('takeaway', '打包午餐、取行李', '13:00–14:15', 'food', { place: 'hotel', detail: '附近点心或烧味饭约 $16–19。取行李后备好可带走的晚餐。', costIds: ['food-2026-12-16'] }),
          event('airport-bus', 'FlyAway 去 LAX', '15:00 PT', 'transit', { from: 'union', to: 'lax', detail: '在 Union Station East 的 Patsaouras Transit Plaza，Bus Bay 1 上车。遇班车变动可提前一班或叫车。', url: flyaway, costIds: ['la-transit'] }),
          event('lax-deadline', '抵达 LAX 航站楼', '16:30 前', 'deadline', { place: 'lax', detail: '预留安检和登机时间。' }),
          event('return-flight', 'Delta · LAX → DFW', '18:54 PT → 23:52 CT', 'flight', {
            from: 'lax', to: 'dfw', status: '待订', costIds: ['return-fare'],
            schedule: { start: '2026-12-16T18:54:00-08:00', end: '2026-12-16T23:52:00-06:00', startZone: pt, endZone: ct },
            detail: '计划当地午夜前 8 分钟落地。若当天必须回到 DFW，同价备选为 AA 14:00 PT → 19:18 CT，改搭 10:30 FlyAway，并调整上午安排。',
          }),
        ],
      },
    ],
    expenses: [
      { id: 'outbound-fare', title: 'Frontier 去程机票', category: '交通', amount: 247, day: '2026-12-11', event: 'outbound', basis: '参考报价', asOf: quoteDate, status: '待订', note: '一人单程含税，含座位下小包。标准登机箱需另查。' },
      { id: 'return-fare', title: 'Delta 回程机票', category: '交通', amount: 315, day: '2026-12-16', event: 'return-flight', basis: '参考报价', asOf: quoteDate, status: '待订', note: '一人单程含标准随身登机箱。若接受次日落地，原笔记另有 Frontier 往返 $356 的参考方案。' },
      { id: 'lodging', title: 'Chinatown 住宿五晚', category: '住宿', amount: 620, event: 'store-bags', basis: '预算上限', asOf: quoteDate, status: '待订', note: '一人一间，五晚预算 $620。比价页按两位成人一间显示含税 $557–569，可取消参考 $708。预订时按单人重查。' },
      dailyFood('2026-12-11', 48, 'wonkok-brunch'),
      dailyFood('2026-12-12', 52, 'sichuan-lunch'),
      dailyFood('2026-12-13', 44, 'huitou-lunch'),
      dailyFood('2026-12-14', 45, 'park-lunch'),
      dailyFood('2026-12-15', 44, 'market-lunch'),
      dailyFood('2026-12-16', 37, 'takeaway'),
      { id: 'la-transit', title: '洛杉矶市内交通', category: '交通', amount: 85, event: 'inbound-bus', basis: '预算', note: 'FlyAway 往返 $25.50，Metro 七天封顶 $18，余 $41.50 用于公交和 Getty 一段网约车。', url: 'https://www.metro.net/fares/fare-capping/' },
      { id: 'universal-ticket', title: '环球普票', category: '门票', amount: 145, day: '2026-12-14', event: 'universal-visit', basis: '预算上限', status: '待购票', asOf: quoteDate, note: '一人日期票参考约 $135，按结账上限 $145 预留。', url: universal },
      { id: 'petersen-ticket', title: 'Petersen 普通票', category: '门票', amount: 23, day: '2026-12-16', event: 'petersen-visit', basis: '参考票价', status: '待购票', asOf: quoteDate, url: 'https://petersen.org/products/general-admission-adult-1' },
      { id: 'getty-ticket', title: 'Getty Center 入场', category: '门票', amount: 0, day: '2026-12-12', event: 'getty-visit', basis: '免费定时入场', status: '待预约', url: getty },
      { id: 'broad-ticket', title: 'The Broad 常设展', category: '门票', amount: 0, day: '2026-12-15', event: 'broad-visit', basis: '免费定时入场', status: '待预约', url: broad },
      { id: 'dfw-ground', title: 'DFW 停车或接送', category: '交通', amount: 100, event: 'dfw-arrive', basis: '预留', note: '全程选择一种方式。原笔记按 Remote 约六个计费日估算，TollTag $84 或信用卡出场 $96。', url: 'https://www.dfwairport.com/park/remote/' },
      { id: 'reserve', title: '应急预留', category: '预留', amount: 60, basis: '预留', note: '用于延误餐食、额外短程交通或小幅价格变动。' },
    ],
  });
})();
