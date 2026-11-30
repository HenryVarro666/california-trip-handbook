(() => {
  "use strict";

  // Identifiers repeat across itineraries, e.g. Chinatown in San Francisco and Los Angeles.
  const keywords = {
    "旧金山": {
      ferry: "旧金山 Ferry Building 渡轮大厦",
      chinatown: "旧金山 唐人街 龙门",
      "north-beach": "旧金山 North Beach 小意大利",
      presidio: "旧金山 Presidio Tunnel Tops",
      crissy: "旧金山 Crissy Field 金门大桥",
      palace: "旧金山 艺术宫 Palace of Fine Arts",
      wharf: "旧金山 渔人码头",
    },
    "洛杉矶": {
      canals: "洛杉矶 威尼斯运河 Venice Canals",
      beach: "洛杉矶 威尼斯海滩 Venice Beach",
      getty: "洛杉矶 盖蒂中心 Getty Center",
      hollywood: "洛杉矶 好莱坞星光大道 中国剧院",
      dolby: "洛杉矶 杜比剧院",
      griffith: "洛杉矶 格里菲斯天文台",
      universal: "洛杉矶 好莱坞环球影城",
      concert: "洛杉矶 华特迪士尼音乐厅",
      broad: "洛杉矶 The Broad 美术馆",
      market: "洛杉矶 Grand Central Market 中央市场",
      littleTokyo: "洛杉矶 小东京 Little Tokyo",
      chinatown: "洛杉矶 唐人街 Central Plaza",
      "urban-light": "洛杉矶 LACMA 城市之光",
      urbanLight: "洛杉矶 LACMA 城市之光",
      petersen: "洛杉矶 Petersen 汽车博物馆",
    },
    "Santa Monica": {
      palisades: "圣莫尼卡 Palisades Park 海崖公园",
      pier: "圣莫尼卡码头 Santa Monica Pier",
    },
    "Beverly Hills": {
      rodeo: "比佛利山庄 罗迪欧大道 Rodeo Drive",
      gardens: "比佛利山庄 Beverly Gardens Park",
    },
    "圣迭戈": {
      "la-jolla": "圣迭戈 La Jolla Cove 海湾",
      scripps: "圣迭戈 La Jolla Scripps Park",
      "children-pool": "圣迭戈 La Jolla Children’s Pool 海豹",
      balboa: "圣迭戈 巴尔博亚公园 Balboa Park",
    },
  };

  // Entries are keyed by the exact keyword and added only after checking the public
  // note, its venue, and visible likes together. Keep checkedAt as YYYY-MM-DD.
  const verifiedPosts = {};

  const STORAGE_PREFIX = "travel-handbook:xhs:v1:";
  const shortHosts = new Set(["xhslink.com", "xhslink.cn"]);
  const directHosts = new Set(["xiaohongshu.com", "m.xiaohongshu.com", "rednote.com"]);
  const sitePaths = new Set(["search", "search_result", "profile", "user", "login", "register", "explore", "discovery", "about", "help", "redirect"]);

  function parsePostLink(candidate) {
    try {
      const url = new URL(candidate);
      if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.port) return null;
      const host = url.hostname.replace(/^www\./, "");
      const path = url.pathname.replace(/\/$/, "");
      let id;
      if (shortHosts.has(host)) {
        const short = path.match(/^\/(?:[a-z]\/)?([A-Za-z0-9_-]{1,128})$/);
        if (!short || sitePaths.has(short[1].toLowerCase())) return null;
        id = "share:" + host + ":" + path;
      } else if (directHosts.has(host)) {
        // RedNote also serves localized public note URLs such as /zh/discovery/item/<id>.
        const notePath = host === "rednote.com" ? path.replace(/^\/[a-z]{2}(?:-[a-z]{2,8})?(?=\/)/i, "") : path;
        const note = notePath.match(/^\/(?:explore|discovery\/item|user\/profile\/[a-f\d]{24})\/([a-f\d]{24})$/i);
        if (!note) return null;
        id = "post:" + note[1].toLowerCase();
      } else {
        return null;
      }
      if (url.protocol === "http:") url.protocol = "https:";
      return { id, url: url.href };
    } catch (_) {
      return null;
    }
  }

  function cleanLabel(text) {
    return typeof text === "string" ? text.replace(/[\s\u0000-\u001f]+/g, " ").trim() : "";
  }

  function shareLabel(text) {
    const quoted = text.match(/【([^】\n]+)】/u)?.[1];
    const firstLine = text.trim().split(/\r?\n/u)[0] ?? "";
    const line = quoted ?? firstLine;
    const branding = /\s*[|｜]\s*(?:小红书|RedNote).*$/iu.exec(line);
    const title = branding ? line.slice(0, branding.index) : line;
    const author = branding ? title.lastIndexOf(" - ") : -1;
    const label = cleanLabel(author >= 0 ? title.slice(0, author) : title);
    if (label.length < 2 || label.length > 100 || !/\p{L}/u.test(label) ||
        /^(?:复制|打开|小红书$|RedNote$|https?:|[A-Za-z\d_+=-]+$)/iu.test(label)) return "";
    return label;
  }

  function parseShareText(text, remark) {
    if (typeof text !== "string") return null;
    const urls = text.matchAll(/https?:\/\/[^\s\u200b-\u200f\u2060<>"'“”‘’【】《》「」『』，。！？、；：）［］{}\\]+/giu);
    for (const match of urls) {
      const entered = match[0].replace(/[.,!?;:)\]]+$/u, "");
      const note = parsePostLink(entered);
      if (note) return { ...note, label: cleanLabel(remark) || shareLabel(text.slice(0, match.index)) };
    }
    return null;
  }

  function attractionPrefix(key) {
    return typeof key === "string" && key.trim() ? STORAGE_PREFIX + JSON.stringify(key) + "|" : null;
  }

  function localRecords(storage, prefix) {
    const records = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key?.startsWith(prefix)) continue;
      const raw = storage.getItem(key);
      let record;
      try {
        record = JSON.parse(raw);
      } catch (_) {
        continue;
      }
      const link = parsePostLink(record?.url);
      if (!link || key !== prefix + link.id) continue;
      records.push({
        ...link,
        label: cleanLabel(record.label),
        addedAt: Number.isFinite(record.addedAt) ? record.addedAt : 0,
      });
    }
    return records.sort((a, b) => a.addedAt - b.addedAt || a.id.localeCompare(b.id))
      .map(({ id, url, label }) => ({ id, url, label }));
  }

  function readSaved(key) {
    const prefix = attractionPrefix(key);
    if (!prefix) return { status: "invalid", saved: [] };
    try {
      return { status: "ok", saved: localRecords(window.localStorage, prefix) };
    } catch (_) {
      return { status: "storage-blocked", saved: [] };
    }
  }

  function savePost(key, text, remark = "") {
    const prefix = attractionPrefix(key);
    if (!prefix) return { status: "invalid", saved: [] };
    const post = parseShareText(text, remark);
    if (!post) return { ...readSaved(key), status: "invalid" };

    let saved = [];
    try {
      const storage = window.localStorage;
      saved = localRecords(storage, prefix);
      if (saved.some(entry => entry.id === post.id)) return { status: "duplicate", saved };
      storage.setItem(prefix + post.id, JSON.stringify({ ...post, addedAt: Date.now() }));
      return { status: "ok", saved: [...saved, post] };
    } catch (_) {
      return { status: "storage-blocked", saved };
    }
  }

  function removePost(key, id) {
    const prefix = attractionPrefix(key);
    if (!prefix || typeof id !== "string" || !id) return { status: "invalid", saved: [] };
    let saved = [];
    try {
      const storage = window.localStorage;
      saved = localRecords(storage, prefix);
      if (saved.some(entry => entry.id === id)) storage.removeItem(prefix + id);
      return { status: "ok", saved: saved.filter(entry => entry.id !== id) };
    } catch (_) {
      return { status: "storage-blocked", saved };
    }
  }

  window.travelXiaohongshuSaved = {
    read: readSaved,
    add: savePost,
    remove: removePost,
    matchesStorageKey: key => typeof key === "string" && key.startsWith(STORAGE_PREFIX),
  };

  window.travelXiaohongshu = (place, placeId) => {
    if (!place?.attraction) return null;
    const curated = keywords[place.city]?.[placeId];
    const keyword = curated ??
      [place.city, place.name ?? place.attraction.label].filter(Boolean).join(" ").trim();
    if (!keyword) return null;
    const canonicalId = placeId === "urbanLight" ? "urban-light" : placeId;
    const coordinates = [place.lat, place.lng].every(Number.isFinite) ? [place.lat, place.lng].join(",") : place.address;
    const identity = curated ? [place.city, canonicalId] : [place.city, canonicalId, place.name, coordinates];
    const attractionKey = "place:" + JSON.stringify(identity);
    const { status, saved } = readSaved(attractionKey);
    const query = "keyword=" + encodeURIComponent(keyword);
    // The notes deeplink is published at https://pages.xiaohongshu.com/activity/deeplink.
    return {
      keyword,
      searchUrl: "https://www.xiaohongshu.com/search_result/?" + query,
      appUrl: "xhsdiscover://search/result?" + query + "&target_search=notes",
      posts: verifiedPosts[keyword] ?? [],
      attractionKey,
      saved,
      storageBlocked: status === "storage-blocked",
    };
  };
})();
