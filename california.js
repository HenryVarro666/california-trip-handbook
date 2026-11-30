(() => {
// OSRM (OpenStreetMap), 2026-11-29. Simplified static geometry from the plan’s mapped stops.
const driveRoutes = {
  "sf-sgv-drive": [
    [37.78522, -122.41006], [37.78508, -122.41116], [37.78601, -122.41135], [37.78622, -122.4097],
    [37.78436, -122.40933], [37.77781, -122.40032], [37.77911, -122.40014], [37.78618, -122.39069],
    [37.8124, -122.36261], [37.8185, -122.35141], [37.82483, -122.30637], [37.82753, -122.29406],
    [37.8263, -122.28893], [37.82724, -122.28121], [37.82252, -122.26097], [37.81827, -122.25312],
    [37.81039, -122.24876], [37.80577, -122.23617], [37.80081, -122.22852], [37.79628, -122.21022],
    [37.79373, -122.20516], [37.78874, -122.19989], [37.78541, -122.19318], [37.78334, -122.17771],
    [37.77243, -122.15714], [37.75961, -122.14808], [37.75691, -122.14847], [37.75327, -122.15163],
    [37.75018, -122.15162], [37.74506, -122.1489], [37.73707, -122.14068], [37.72479, -122.13758],
    [37.71416, -122.13111], [37.70048, -122.10927], [37.69134, -122.1005], [37.68993, -122.09621],
    [37.69067, -122.07099], [37.69349, -122.05863], [37.69337, -122.05016], [37.69486, -122.04582],
    [37.70007, -122.03964], [37.70173, -122.03558], [37.70068, -122.024], [37.70267, -122.01603],
    [37.70335, -122.00236], [37.70262, -121.99577], [37.6996, -121.98742], [37.69705, -121.96825],
    [37.69825, -121.95748], [37.69818, -121.93475], [37.70174, -121.91651], [37.70067, -121.79528],
    [37.69942, -121.7874], [37.70275, -121.76047], [37.70231, -121.74169], [37.70345, -121.73666],
    [37.71644, -121.70587], [37.72151, -121.6829], [37.7213, -121.67613], [37.71819, -121.66938],
    [37.71818, -121.66405], [37.72666, -121.63713], [37.73346, -121.62777], [37.73492, -121.6104],
    [37.74118, -121.5803], [37.74183, -121.56923], [37.74086, -121.56174], [37.7386, -121.5571],
    [37.71818, -121.53342], [37.62005, -121.3718], [37.53401, -121.2601], [37.50386, -121.22448],
    [37.49429, -121.21156], [37.46135, -121.17867], [37.43794, -121.16182], [37.41203, -121.14858],
    [37.38393, -121.12939], [37.31363, -121.10639], [37.19803, -121.07657], [37.11357, -121.02172],
    [37.09265, -121.00479], [37.00144, -120.91658], [36.97073, -120.88969], [36.92911, -120.83943],
    [36.9098, -120.81908], [36.8907, -120.80233], [36.72037, -120.68493], [36.62396, -120.61103],
    [36.5213, -120.47572], [36.49534, -120.44927], [36.43381, -120.39262], [36.29705, -120.27129],
    [36.2579, -120.24643], [36.25432, -120.24604], [36.25447, -120.23839], [36.25627, -120.24414],
    [36.25963, -120.24676], [36.26859, -120.24666], [36.26896, -120.22886], [36.25468, -120.2289],
    [36.25469, -120.24572], [36.25508, -120.24492], [36.25276, -120.24319], [36.1797, -120.1972],
    [36.08003, -120.10633], [36.04769, -120.05404], [36.03047, -120.02303], [36.00662, -119.98624],
    [35.89022, -119.86691], [35.86743, -119.84514], [35.85134, -119.83001], [35.83227, -119.81442],
    [35.60706, -119.64662], [35.56949, -119.61074], [35.49439, -119.52877], [35.37647, -119.36665],
    [35.31344, -119.27783], [35.29845, -119.25847], [35.19703, -119.15026], [35.09754, -119.04027],
    [35.04951, -118.98893], [35.03365, -118.97417], [35.02119, -118.95954], [35.00574, -118.95157],
    [34.94157, -118.93131], [34.93235, -118.93084], [34.92873, -118.92881], [34.92483, -118.92836],
    [34.92131, -118.92548], [34.91293, -118.92358], [34.90578, -118.92397], [34.89819, -118.92207],
    [34.89092, -118.91484], [34.8853, -118.90262], [34.87965, -118.89872], [34.87507, -118.89272],
    [34.86183, -118.87951], [34.83984, -118.86351], [34.83751, -118.86312], [34.83491, -118.86426],
    [34.81581, -118.88372], [34.8123, -118.88477], [34.80897, -118.88374], [34.79731, -118.86969],
    [34.79209, -118.83523], [34.77442, -118.80761], [34.7681, -118.80109], [34.76154, -118.79714],
    [34.75749, -118.79603], [34.74671, -118.796], [34.72685, -118.79937], [34.71367, -118.79854],
    [34.69765, -118.79219], [34.68898, -118.78745], [34.67573, -118.77688], [34.67148, -118.76711],
    [34.66541, -118.76243], [34.66073, -118.75655], [34.65771, -118.75499], [34.65166, -118.75444],
    [34.64037, -118.74884], [34.63547, -118.74032], [34.63327, -118.72981], [34.62379, -118.7191],
    [34.61207, -118.71282], [34.60104, -118.71148], [34.58904, -118.71178], [34.58462, -118.70947],
    [34.57558, -118.6991], [34.57122, -118.6896], [34.56377, -118.68445], [34.55456, -118.67243],
    [34.54374, -118.6533], [34.53526, -118.64547], [34.52578, -118.64268], [34.50668, -118.62862],
    [34.49907, -118.62635], [34.48338, -118.61525], [34.47882, -118.61462], [34.4679, -118.61683],
    [34.46196, -118.61538], [34.45567, -118.61616], [34.4522, -118.61526], [34.44603, -118.61055],
    [34.43875, -118.59744], [34.42935, -118.58674], [34.40044, -118.57304], [34.38855, -118.57006],
    [34.38026, -118.56667], [34.36502, -118.55647], [34.35705, -118.55281], [34.35196, -118.54693],
    [34.34698, -118.53446], [34.34252, -118.52899], [34.34005, -118.51933], [34.33382, -118.50856],
    [34.32538, -118.50368], [34.31816, -118.49235], [34.29053, -118.46864], [34.28431, -118.45892],
    [34.26086, -118.43959], [34.23316, -118.41023], [34.23012, -118.39617], [34.22654, -118.38777],
    [34.22642, -118.37674], [34.22229, -118.36971], [34.22062, -118.35796], [34.20888, -118.34511],
    [34.19839, -118.3376], [34.18444, -118.31711], [34.18027, -118.31329], [34.1765, -118.3079],
    [34.17075, -118.30505], [34.16297, -118.29467], [34.15563, -118.28966], [34.15103, -118.28134],
    [34.14863, -118.27977], [34.12258, -118.27226], [34.1137, -118.26761], [34.10253, -118.25018],
    [34.08929, -118.23777], [34.08331, -118.22855], [34.08117, -118.22274], [34.0783, -118.21988],
    [34.07294, -118.21939], [34.06784, -118.21663], [34.05484, -118.21426], [34.0476, -118.2147],
    [34.03991, -118.21933], [34.03408, -118.22146], [34.02981, -118.2179], [34.02811, -118.20723],
    [34.03153, -118.19053], [34.03188, -118.18437], [34.03444, -118.17733], [34.03645, -118.16295],
    [34.03634, -118.15379], [34.03295, -118.14381], [34.03326, -118.11314], [34.03556, -118.10146],
    [34.03584, -118.09328], [34.04072, -118.07517], [34.04107, -118.05995], [34.03632, -118.03332],
    [34.02927, -118.01673], [34.02891, -118.00453], [34.02769, -117.99921], [34.02449, -117.99337],
    [34.01377, -117.98283], [34.01142, -117.97923], [33.99706, -117.93331], [33.99578, -117.93139],
    [33.99085, -117.93188], [33.99031, -117.91642],
  ],
  "sgv-sd-drive": [
    [34.07964, -118.10264], [34.07933, -118.1083], [34.07208, -118.10886], [34.07177, -118.14485],
    [34.06175, -118.16376], [34.06208, -118.16604], [34.05329, -118.16428], [34.04429, -118.17013],
    [34.03345, -118.17021], [34.02078, -118.17347], [34.01632, -118.17291], [34.01073, -118.16057],
    [34.00318, -118.15184], [33.98747, -118.13756], [33.97839, -118.12753], [33.97282, -118.12346],
    [33.96446, -118.12035], [33.9514, -118.10354], [33.91683, -118.07986], [33.90968, -118.07016],
    [33.90253, -118.06255], [33.87622, -118.01405], [33.87061, -118.00631], [33.85983, -117.98735],
    [33.85523, -117.97691], [33.83552, -117.94147], [33.83257, -117.93278], [33.78115, -117.87936],
    [33.77144, -117.87056], [33.75977, -117.86228], [33.75173, -117.84654], [33.74285, -117.84002],
    [33.73474, -117.81738], [33.7097, -117.78214], [33.68295, -117.764], [33.67646, -117.75735],
    [33.66872, -117.75444], [33.6336, -117.72651], [33.61093, -117.7034], [33.60226, -117.68694],
    [33.59839, -117.67712], [33.59315, -117.67229], [33.54749, -117.67292], [33.53305, -117.6751],
    [33.53027, -117.67373], [33.52459, -117.66762], [33.50513, -117.65933], [33.50097, -117.65851],
    [33.49363, -117.66061], [33.47678, -117.67392], [33.47248, -117.67493], [33.46932, -117.67365],
    [33.46109, -117.66101], [33.45251, -117.64345], [33.43623, -117.61865], [33.4278, -117.61124],
    [33.41849, -117.60496], [33.39698, -117.59412], [33.38721, -117.58651], [33.37871, -117.56625],
    [33.375, -117.56138], [33.36738, -117.54751], [33.32319, -117.48491], [33.32036, -117.48289],
    [33.31494, -117.48217], [33.31195, -117.48061], [33.29373, -117.45878], [33.2728, -117.4429],
    [33.2635, -117.43094], [33.24786, -117.41864], [33.24182, -117.41543], [33.23761, -117.40919],
    [33.22266, -117.39278], [33.21426, -117.3898], [33.20586, -117.38448], [33.20337, -117.38123],
    [33.2, -117.37185], [33.19801, -117.36892], [33.16892, -117.34539], [33.14778, -117.33411],
    [33.14214, -117.33334], [33.13427, -117.32938], [33.08358, -117.29807], [33.04186, -117.28532],
    [33.02576, -117.27468], [33.01677, -117.27168], [33.00393, -117.25839], [32.98419, -117.25483],
    [32.95918, -117.24564], [32.92733, -117.24022], [32.92068, -117.2374], [32.91404, -117.23018],
    [32.90395, -117.22466], [32.90052, -117.22468], [32.89364, -117.22716], [32.87408, -117.22941],
    [32.8719, -117.23061], [32.87184, -117.23789], [32.87031, -117.2423], [32.86164, -117.24301],
    [32.85956, -117.24646], [32.85234, -117.24567], [32.85052, -117.25102], [32.8497, -117.26111],
    [32.84718, -117.26737], [32.84852, -117.27038], [32.85001, -117.27119],
  ],
};
// 主线取自 2026-11-29 的《加州 三城 六日自驾》。餐馆及取车门店坐标按
// US Census Geocoder 的街道门牌定位；同一广场各铺号共享门牌坐标。
(() => {
  const outbound = 'https://www.google.com/travel/flights/search?tfs=GiASCjIwMjYtMTItMTEoAEAFSAtqBRIDREZXcgUSA1NGT0ABSAGYAQI&hl=en&curr=USD&gl=us';
  const inbound = 'https://www.google.com/travel/flights/search?tfs=GiASCjIwMjYtMTItMTYoAEAMSBJqBRIDU0FOcgUSA0RGV0ABSAGYAQI&hl=en&curr=USD&gl=us';
  const hotelSF = '旧金山 · Montgomery、Embarcadero 或 Powell 站周边';
  const hotelSGV = '圣盖博谷 · Alhambra 或 San Gabriel';
  const hotelSD = '圣迭戈 · Little Italy 或 Embarcadero';

  (window.travelTrips ??= []).push({
    id: 'california',
    name: '加州三城六日自驾',
    shortName: '加州三城自驾',
    start: '2026-12-11', end: '2026-12-16',
    timeZone: 'America/Los_Angeles',
    people: 1, currency: 'USD', nights: 5,
    mode: '自驾・公共交通',
    route: '旧金山 → 圣盖博谷 → 圣迭戈',
    source: {label: '加州三城六日自驾 · 规划报告'},
    places: {
      dfw: {name: '达拉斯／沃思堡机场 DFW', city: '达拉斯', lat: 32.8998, lng: -97.0403},
      sfo: {name: '旧金山国际机场 SFO', city: '旧金山', lat: 37.6213, lng: -122.3790},
      'sf-stay': {name: '旧金山市中心住宿区', city: '旧金山', lat: 37.7896, lng: -122.4011, area: true, address: 'Montgomery、Embarcadero 或 Powell 站，酒店待定'},
      ferry: {
        name: 'Ferry Building 海滨市场', city: '旧金山', lat: 37.7955, lng: -122.3937, address: '1 Ferry Building, San Francisco, CA',
        attraction: {
          label: "渡轮大厦", category: "海滨市场",
          summary: "沿渡轮大厦中央走廊逛本地食品铺，再绕到临海一侧看渡轮靠岸。",
          tip: "Market Street 尽头就是钟楼。各店铺营业时间不同，想吃哪一家可先查商户列表。",
          url: "https://www.ferrybuildingmarketplace.com/visit/"
        }
      },
      chinatown: {
        name: '唐人街', city: '旧金山', lat: 37.7940, lng: -122.4078, area: true, address: 'Chinatown, San Francisco, CA',
        navigation: "Dragon Gate, Grant Ave & Bush St, San Francisco, CA 94108",
        attraction: {
          label: "唐人街", category: "历史街区",
          summary: "沿 Grant Avenue 看牌楼和店铺，再转向 Stockton Street 逛蔬果、海味和点心铺。",
          tip: "从 Grant Avenue 与 Bush Street 路口的龙门步行向北，接下来可顺路走到 North Beach。",
          url: "https://www.sftravel.com/neighborhoods/visit-chinatown"
        }
      },
      'north-beach': {
        name: 'North Beach', city: '旧金山', lat: 37.8007, lng: -122.4101, area: true, address: 'Washington Square 一带，San Francisco, CA',
        navigation: "Washington Square, Columbus Ave & Union St, San Francisco, CA 94133",
        attraction: {
          label: "北滩小意大利", category: "历史街区",
          summary: "Washington Square 周围聚集着意大利餐馆和咖啡馆，沿 Columbus Avenue 可以边走边选晚餐。",
          tip: "从唐人街向北，把 Washington Square 作为散步落脚点，再步行到附近餐馆。",
          url: "https://www.sftravel.com/neighborhoods/north-beach"
        }
      },
      presidio: {
        name: 'Presidio Tunnel Tops', city: '旧金山', lat: 37.8039, lng: -122.4555, address: '210 Lincoln Blvd, San Francisco, CA',
        attraction: {
          label: "隧顶公园", category: "观景公园",
          summary: "公路隧道上方的草坡和观景台面向旧金山湾，天气晴朗时可以望见金门大桥。",
          tip: "从 Lincoln Boulevard 游客中心一侧进入，向海岸下行即可接 Crissy Field 步道。",
          url: "https://presidio.gov/explore/attractions/presidio-tunnel-tops"
        }
      },
      crissy: {
        // Pin East Beach, the endpoint used by navigation and the adjacent walking estimates.
        name: 'Crissy Field', city: '旧金山', lat: 37.806004, lng: -122.450714, area: true, address: 'Crissy Field 海滨步道 · East Beach，San Francisco, CA',
        navigation: "Crissy Field East Beach, near Mason St & Yacht Rd, San Francisco, CA 94129",
        attraction: {
          label: "克里西海滨", category: "海滨步道",
          summary: "从湾边的 Golden Gate Promenade 看大桥、海滩和湿地水鸟，途中有多处可停下休息。",
          tip: "下一站是艺术宫。沿水边向东走到 East Beach 一带，步行转往 Marina 街区。",
          url: "https://presidio.gov/explore/attractions/crissy-field"
        }
      },
      palace: {
        name: 'Palace of Fine Arts 艺术宫', city: '旧金山', lat: 37.8029, lng: -122.4481, address: '3601 Lyon St, San Francisco, CA',
        attraction: {
          label: "旧金山艺术宫", category: "历史建筑",
          summary: "绕潟湖看圆顶、柱廊和水面倒影。这里的建筑源自 1915 年巴拿马太平洋万国博览会。",
          tip: "本次走户外公园。从 Lyon Street 一侧进入，沿湖岸能拍到较完整的圆顶。",
          url: "https://sfrecpark.org/facilities/facility/details/Palace-of-Fine-Arts-423"
        }
      },
      wharf: {
        name: 'Fisherman’s Wharf 渔人码头', city: '旧金山', lat: 37.8080, lng: -122.4177, area: true, address: 'Fisherman’s Wharf, San Francisco, CA',
        navigation: "Fisherman’s Wharf Sign, Jefferson St & Taylor St, San Francisco, CA 94133",
        attraction: {
          label: "渔人码头", category: "海滨街区",
          summary: "从船舵形大招牌走向沿湾码头，可以看到渔船、海鲜店和港区风景。",
          tip: "以 Jefferson Street 与 Taylor Street 路口的招牌为集合点。若改去恶魔岛，应另导航到 Pier 33 乘船。",
          url: "https://www.fishermanswharf.org/about-us/faqs/"
        }
      },
      'union-rental': {name: 'Enterprise Union Square 取车候选门店', city: '旧金山', lat: 37.785155, lng: -122.410048, address: '233 Ellis St, San Francisco, CA 94102'},
      coalinga: {name: 'Coalinga 休息区', city: 'Coalinga', overview: false, lat: 36.2549, lng: -120.2392, area: true, address: 'I-5 西侧 Harris Ranch 一带，休息点可调整'},
      sizzling: {name: '龙腾轩 Sichuan Sizzling', city: 'City of Industry', region: '洛杉矶 · 圣盖博谷', lat: 33.990232, lng: -117.916448, address: '17829 Colima Rd, City of Industry, CA 91748'},
      'sgv-stay': {name: '圣盖博谷住宿区', city: '圣盖博谷', region: '洛杉矶 · 圣盖博谷', lat: 34.0788, lng: -118.1170, area: true, address: 'Alhambra 或 San Gabriel 的 Valley Blvd 一带，酒店待定'},
      'spicy-bay': {name: '蓉合川菜 Szechuan Spicy Bay', city: 'Alhambra', region: '洛杉矶 · 圣盖博谷', lat: 34.079265, lng: -118.110629, address: '1265 E Valley Blvd, Alhambra, CA 91801'},
      petersen: {
        name: 'Petersen 汽车博物馆', city: '洛杉矶', region: '洛杉矶 · 圣盖博谷', lat: 34.06232, lng: -118.36119, address: '6060 Wilshire Blvd, Los Angeles, CA',
        attraction: {
          label: "汽车博物馆", category: "博物馆",
          summary: "展车串起汽车设计、工程和流行文化。想看特定车辆，可先查看当期展览。",
          tip: "自驾车库从 Fairfax Avenue 进入。馆方提示常见参观时长为 2–3 小时，当天还要赶天文台日落，可先选最想看的展厅。",
          url: "https://petersen.org/pages/visit"
        }
      },
      'urban-light': {
        name: 'Urban Light 城市之光', city: '洛杉矶', region: '洛杉矶 · 圣盖博谷', lat: 34.06305, lng: -118.35922, address: '5905 Wilshire Blvd, Los Angeles, CA',
        navigation: "Urban Light at LACMA, 5905 Wilshire Blvd, Los Angeles, CA 90036",
        attraction: {
          label: "城市之光", category: "公共艺术",
          summary: "Chris Burden 把 202 盏修复的铸铁路灯排列成露天装置。沿不同方向穿过灯柱，能看到透视线改变。",
          tip: "作品在 LACMA 的 Wilshire Boulevard 街侧入口。逛完 Petersen 可从路口步行过街，下午适合看灯柱细节。",
          url: "https://www.lacma.org/guides/urbanlight"
        }
      },
      griffith: {
        name: '格里菲斯天文台户外观景区', city: '洛杉矶', region: '洛杉矶 · 圣盖博谷', lat: 34.1184, lng: -118.3004, address: '2800 E Observatory Rd, Los Angeles, CA',
        attraction: {
          label: "格里菲斯观景台", category: "城市观景",
          summary: "从天文台外围俯瞰洛杉矶市区，转向西北侧能望见好莱坞标志。",
          tip: "本次计划周一看日落。馆内周一闭馆，室外场地通常随公园开放，山顶停车紧张时要给上山和步行留时间。",
          url: "https://griffithobservatory.lacity.gov/visit/"
        }
      },
      erwa: {name: '二娃冷锅鱼', city: 'San Gabriel', region: '洛杉矶 · 圣盖博谷', lat: 34.080094, lng: -118.093494, address: '529 E Valley Blvd #178A, San Gabriel, CA 91776'},
      'hilton-plaza': {name: 'Hilton Plaza · Shanghai Dumpling House', city: 'San Gabriel', region: '洛杉矶 · 圣盖博谷', lat: 34.079646, lng: -118.102679, address: '227 W Valley Blvd, San Gabriel, CA 91776 · 小笼包 #128B'},
      'la-jolla': {
        name: 'La Jolla Cove', city: '圣迭戈', lat: 32.8507, lng: -117.2707, address: 'Coast Blvd, La Jolla, CA',
        navigation: "La Jolla Cove, Coast Blvd, La Jolla, CA 92037",
        attraction: {
          label: "拉霍亚海湾", category: "海岸风景",
          summary: "两侧砂岩峭壁环抱一小片海滩，从崖顶便能俯瞰海湾和近岸礁石。",
          tip: "从 Coast Boulevard 海滨步道看海，再向西步行到 Scripps Park。当天海浪与救生员标识决定能靠近水边的位置。",
          url: "https://www.sandiego.gov/lifeguards/beaches/cove"
        }
      },
      scripps: {
        name: 'Ellen Browning Scripps Park', city: '圣迭戈', lat: 32.8504, lng: -117.2735, address: 'Coast Blvd, La Jolla, CA',
        navigation: "Ellen Browning Scripps Park, 1160 Coast Blvd, La Jolla, CA 92037",
        attraction: {
          label: "斯克里普斯公园", category: "海滨公园",
          summary: "坐在海崖上方的草地或长椅看太平洋。公园正好位于 La Jolla Cove 和 Children’s Pool 之间。",
          tip: "把车留在附近后步行串联三站。公园临 Coast Boulevard，官网列出路边停车。",
          url: "https://www.sandiego.gov/park-and-recreation/parks/regional/shoreline/ebscripps"
        }
      },
      'children-pool': {
        name: 'Children’s Pool 海豹观景点', city: '圣迭戈', lat: 32.8475, lng: -117.2781, address: 'Children’s Pool 步道，Coast Blvd, La Jolla, CA',
        navigation: "Children’s Pool Lifeguard Station, 850 Coast Blvd, La Jolla, CA 92037",
        attraction: {
          label: "海豹观景点", category: "野生动物观察",
          summary: "弧形防波堤围出的小沙滩常有港海豹上岸休息，可以从岸上观察。",
          tip: "12 月 15 日是年度幼崽季沙滩封闭的第一天。停在开放的上方步道，按现场围栏远观。",
          url: "https://www.sandiego.gov/lifeguards/beaches/pool"
        }
      },
      'sd-stay': {name: '圣迭戈海滨住宿区', city: '圣迭戈', lat: 32.7218, lng: -117.1705, area: true, address: 'Little Italy 或 Embarcadero，酒店待定'},
      balboa: {
        name: 'Balboa Park · El Prado', city: '圣迭戈', lat: 32.7318, lng: -117.1500, area: true, address: 'El Prado, Balboa Park, San Diego, CA',
        navigation: "Balboa Park Visitors Center, 1549 El Prado, San Diego, CA 92101",
        attraction: {
          label: "巴尔博亚公园", category: "文化公园",
          summary: "沿 El Prado 走过文化区的拱廊、庭院和博物馆建筑，中途可在 Plaza de Panama 歇脚。",
          tip: "可先在 House of Hospitality 游客中心取地图。返程当天上午按户外散步安排，进馆时另查各馆开放时间。",
          url: "https://balboapark.org/balboa-park-faqs/"
        }
      },
      'san-rental': {name: 'SAN 租车中心', city: '圣迭戈', lat: 32.736422, lng: -117.181220, address: '3355 Admiral Boland Way, San Diego, CA'},
      san: {name: '圣迭戈国际机场 SAN', city: '圣迭戈', lat: 32.7338, lng: -117.1933}
    },
    days: [
      {
        id: '2026-12-11', title: '抵达旧金山，漫步海滨与唐人街', summary: 'DFW 飞 SFO，坐 BART 进城，步行串联海滨市场、唐人街与 North Beach。', overnight: hotelSF,
        events: [
          {id: 'fly-sfo', title: 'Frontier · DFW → SFO', time: '07:00 CT → 09:16 PT', type: 'flight', from: 'dfw', to: 'sfo', costIds: ['fare-out'], status: '待预订', detail: '直飞，去程报价按座位下个人物品计。', url: outbound,
            schedule: {start: '2026-12-11T07:00:00-06:00', end: '2026-12-11T09:16:00-08:00', startZone: 'America/Chicago', endZone: 'America/Los_Angeles'}},
          {id: 'bart-to-city', title: 'BART 进城，寄存行李', time: '抵达后', type: 'transit', from: 'sfo', to: 'sf-stay', costIds: ['local-transit'], detail: '到市中心约 30 分钟车程，另留候车及步行时间。在酒店寄存行李后出发。', url: 'https://www.bart.gov/guide/airport/sfo'},
          {id: 'ferry-market', title: '逛 Ferry Building 海滨市场', time: '午后', type: 'visit', place: 'ferry', url: 'https://www.ferrybuildingmarketplace.com/visit/'},
          {id: 'sf-chinatown', title: '步行逛唐人街', time: '午后', type: 'walk', place: 'chinatown'},
          {id: 'north-beach-dinner', title: 'North Beach 散步、就近晚餐', time: '傍晚', type: 'food', place: 'north-beach', costIds: ['meals']},
          {id: 'sf-night-1', title: '入住旧金山', time: '晚间', type: 'stay', place: 'sf-stay', status: '酒店待定', costIds: ['lodging-sf']}
        ]
      },
      {
        id: '2026-12-12', title: '从 Presidio 看金门大桥', summary: '上午走北岸步道和艺术宫，下午逛渔人码头。', overnight: hotelSF,
        events: [
          {id: 'tunnel-tops', title: 'Presidio Tunnel Tops', time: '上午', type: 'visit', place: 'presidio', detail: '从公园看旧金山湾和金门大桥。', url: 'https://presidio.gov/explore/attractions/presidio-tunnel-tops'},
          {id: 'crissy-walk', title: '沿 Crissy Field 海滨步道散步', time: '上午', type: 'walk', place: 'crissy', url: 'https://presidio.gov/explore/attractions/crissy-field'},
          {id: 'fine-arts', title: '沿湖观赏艺术宫', time: '上午', type: 'visit', place: 'palace', url: 'https://sfrecpark.org/facilities/facility/details/Palace-of-Fine-Arts-423'},
          {id: 'wharf-afternoon', title: '渔人码头', time: '下午', type: 'visit', place: 'wharf', detail: '备选为从 Pier 33 乘船去恶魔岛。若选渡轮，预留 2–3 小时替换下午行程，提前核对船位。', url: 'https://www.nps.gov/alca/planyourvisit/directions.htm'},
          {id: 'sf-night-2', title: '续住旧金山', time: '晚间', type: 'stay', place: 'sf-stay', costIds: ['lodging-sf']}
        ]
      },
      {
        id: '2026-12-13', title: '旧金山 → 圣盖博谷', summary: '市区取车，沿 I-5 南下，中途休息后到 City of Industry 吃晚饭。', overnight: hotelSGV,
        events: [
          {id: 'sf-pickup', title: '市区取车', time: '约 08:00', type: 'drive', place: 'union-rental', status: '门店待定', costIds: ['rental'], detail: 'Enterprise Union Square 是候选门店，需确认当天车源和 SAN 异地还车报价。若改在 SFO 取车，搭 BART 和 AirTrain 后按 09:15–09:45 上路。', url: 'https://www.enterprise.com/en/car-rental-locations/us/ca/san-francisco-union-square-233g.html'},
          {id: 'sf-sgv-drive', via: ['coalinga'], geometry: driveRoutes["sf-sgv-drive"], title: '沿 I-5 南下圣盖博谷', time: '08:30–09:00 出城', type: 'drive', from: 'union-rental', to: 'sizzling', costIds: ['fuel'], detail: '长途预留 7–8.5 小时，含休息与加油。市区到 Alhambra 的参考里程为 386–387 英里。地图按候选取车点、Harris Ranch 和 City of Industry 餐馆绘制，约 407 英里。出发前查 Grapevine／Tejon Pass 路况。', url: 'https://quickmap.dot.ca.gov/'},
          {id: 'coalinga-rest', title: 'Coalinga 一带午餐、加油', time: '途中', type: 'other', place: 'coalinga', detail: 'Harris Ranch 一带可停靠，按车流和疲劳程度决定休息时间。', costIds: ['meals', 'fuel']},
          {id: 'sizzling-dinner', title: '龙腾轩 · 四川菜晚餐', time: '17:30–19:30 之间到店', type: 'food', place: 'sizzling', status: '堂食待确认', costIds: ['meals'], detail: '这是到店窗口。长途出发前可致电 626-964-5709 确认周日晚市，再按车流调整。', url: 'https://www.chinesedaily.com/business/detail-28122.html'},
          {id: 'sgv-night-1', title: '入住圣盖博谷', time: '晚餐后', type: 'stay', place: 'sgv-stay', status: '酒店待定', costIds: ['lodging-sgv'], detail: '比较 Valley Blvd 一带含停车和税费的总价。'}
        ]
      },
      {
        id: '2026-12-14', title: '圣盖博谷中餐与洛杉矶日落', summary: '午餐后参观汽车博物馆，在天文台户外看日落，晚餐回圣盖博谷。', overnight: hotelSGV,
        events: [
          {id: 'spicy-lunch', title: '蓉合川菜午餐', time: '11:00', type: 'food', place: 'spicy-bay', costIds: ['meals'], detail: '报告记录周一午市 11:00–15:00，电话 626-872-1188。', url: 'https://www.sichuanspicybay.com/contact-us/'},
          {id: 'petersen-visit', title: 'Petersen 汽车博物馆', time: '约 13:00', type: 'visit', place: 'petersen', costIds: ['admission'], url: 'https://petersen.org/pages/visit'},
          {id: 'urban-light-walk', title: '过街看 Urban Light', time: '博物馆后', type: 'walk', place: 'urban-light'},
          {id: 'griffith-sunset', title: '格里菲斯天文台户外观景、看日落', time: '约 15:30 到 · 约 16:45 日落', type: 'visit', place: 'griffith', detail: '周一馆内闭馆，安排户外平台。山顶车位有限，可在 Greek Theatre 附近停车后搭 DASH。', url: 'https://griffithobservatory.lacity.gov/visit/getting-here/'},
          {id: 'erwa-dinner', title: '二娃冷锅鱼晚餐', time: '约 18:15', type: 'food', place: 'erwa', status: '堂食待确认', costIds: ['meals'], detail: '626-872-0808。官网列周一外带时段，堂食和小份需问店家。线上黑鱼片冷锅 $42.99 为家庭份菜单价。', url: 'https://www.erwacoldpotfish.com/'},
          {id: 'sgv-night-2', title: '续住圣盖博谷', time: '晚间', type: 'stay', place: 'sgv-stay', costIds: ['lodging-sgv']}
        ]
      },
      {
        id: '2026-12-15', title: '圣盖博谷 → 圣迭戈海岸', summary: 'Hilton Plaza 吃小笼包，再沿海岸走 La Jolla Cove、Scripps Park 和海豹观景点。', overnight: hotelSD,
        events: [
          {id: 'hilton-breakfast', title: 'Hilton Plaza · 小笼包', time: '10:00', type: 'food', place: 'hilton-plaza', costIds: ['meals'], detail: '主选 Shanghai Dumpling House #128B（10:00）。同址备选有库迪咖啡 #198C（07:00 后）与活粥王 #148B（11:00）。', url: 'https://www.sangabrieled.com/DocumentCenter/View/1129/San-Gabriel-Available-Property-Listing---May-2026?bidId='},
          {id: 'sgv-sd-drive', geometry: driveRoutes["sgv-sd-drive"], title: '开往圣迭戈海岸', time: '约 11:00 出发', type: 'drive', from: 'hilton-plaza', to: 'la-jolla', costIds: ['fuel'], detail: '南下路程预留 2.5–3.5 小时，按橙县和洛杉矶的车流调整。', url: 'https://quickmap.dot.ca.gov/'},
          {id: 'cove-visit', title: 'La Jolla Cove 看海', time: '下午', type: 'visit', place: 'la-jolla', url: 'https://www.sandiego.gov/lifeguards/beaches/cove'},
          {id: 'scripps-walk', title: '穿过 Scripps Park', time: '下午', type: 'walk', place: 'scripps'},
          {id: 'seals-view', title: 'Children’s Pool 岸上观海豹', time: '下午', type: 'walk', place: 'children-pool', detail: '当天开始进入幼崽季沙滩关闭期，沿开放步道远观。', url: 'https://www.sandiego.gov/lifeguards/beaches/pool'},
          {id: 'sd-night', title: '入住圣迭戈', time: '晚间', type: 'stay', place: 'sd-stay', status: '酒店待定', costIds: ['lodging-sd'], detail: 'Little Italy 或 Embarcadero 一带，比较含停车费用的总价。'}
        ]
      },
      {
        id: '2026-12-16', title: '圣迭戈半日，返回达拉斯', summary: '上午逛公园，下午还车并接驳到机场，晚间抵达 DFW。', overnight: '当晚抵达 DFW',
        events: [
          {id: 'balboa-walk', title: 'Balboa Park · El Prado 散步', time: '上午', type: 'walk', place: 'balboa', detail: '另一种安排是从 USS Midway 开馆时段起逛海滨，再按还车时间出发。', url: 'https://balboapark.org/plan-your-visit/parking/'},
          {id: 'san-dropoff', title: 'SAN 租车中心还车', time: '14:45–15:00', type: 'drive', place: 'san-rental', costIds: ['rental'], detail: '提前加油。办完还车手续后乘免费接驳到航站楼。', url: 'https://www.san.org/before-you-go-travel-tips/rental-car-center/'},
          {id: 'san-terminal', title: '抵达 SAN 航站楼', time: '15:55 前', type: 'deadline', from: 'san-rental', to: 'san', detail: '这是计划抵达目标，给 17:56 的航班留出约两小时。', url: 'https://www.san.org/before-you-go-travel-tips/'},
          {id: 'fly-dfw', title: 'Alaska · SAN → DFW', time: '17:56 PT → 22:59 CT', type: 'flight', from: 'san', to: 'dfw', costIds: ['fare-back'], status: '待预订', detail: '直飞。查询页列含一件标准登机箱，结账时再核对票型。', url: inbound,
            schedule: {start: '2026-12-16T17:56:00-08:00', end: '2026-12-16T22:59:00-06:00', startZone: 'America/Los_Angeles', endZone: 'America/Chicago'}}
        ]
      }
    ],
    expenses: [
      {id: 'fare-out', title: 'Frontier 去程机票', category: '交通', amount: 195, day: '2026-12-11', basis: '参考报价', status: '待预订', asOf: '2026-11-29', note: '1 人单程，按座位下个人物品计。携带标准登机箱时按票型另查。', event: 'fly-sfo', url: outbound},
      {id: 'fare-back', title: 'Alaska 回程机票', category: '交通', amount: 139, day: '2026-12-16', basis: '参考报价', status: '待预订', asOf: '2026-11-29', note: '1 人单程，查询页列含标准登机箱。', event: 'fly-dfw', url: inbound},
      {id: 'lodging-sf', title: '旧金山住宿 · 2 晚', category: '住宿', amount: null, basis: '待报价', status: '酒店待定', note: '12 月 11 日至 13 日，按一人一间的含税总价比较。', event: 'sf-night-1'},
      {id: 'lodging-sgv', title: '圣盖博谷住宿 · 2 晚', category: '住宿', amount: null, basis: '待报价', status: '酒店待定', note: '12 月 13 日至 15 日，按一人一间、含税和酒店停车的总价比较。', event: 'sgv-night-1'},
      {id: 'lodging-sd', title: '圣迭戈住宿 · 1 晚', category: '住宿', amount: null, day: '2026-12-15', basis: '待报价', status: '酒店待定', note: '12 月 15 日入住至 16 日，计入酒店停车。', event: 'sd-night'},
      {id: 'rental', title: '租车及异地还车', category: '交通', amount: null, basis: '待报价', status: '待预订', note: '12 月 13 日市区取车，16 日 SAN 还车，需取得含税及异地费的完整报价。', event: 'sf-pickup', url: 'https://www.enterprise.com/en/car-rental-faqs/us-general/one-way-car-rental-policy.html'},
      {id: 'fuel', title: '油费与游览停车', category: '交通', amount: null, basis: '待估', note: '覆盖自驾各段，酒店停车另归入住宿。', event: 'sf-sgv-drive'},
      {id: 'local-transit', title: 'BART、Muni 与当地接驳', category: '交通', amount: null, basis: '待估', note: '覆盖旧金山市区和机场交通等付费乘车。', event: 'bart-to-city'},
      {id: 'meals', title: '六天餐饮', category: '餐饮', amount: null, basis: '待估', note: '按实际单人点餐和税费、小费估价。二娃的家庭份菜单价仅供点菜时参考。'},
      {id: 'admission', title: 'Petersen 门票', category: '门票', amount: null, day: '2026-12-14', basis: '待报价', status: '待预订', note: '三城主方案参观的 1 人票价待核。', event: 'petersen-visit', url: 'https://petersen.org/pages/visit'}
    ]
  });
})();

})();
