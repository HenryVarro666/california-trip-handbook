(() => {
  "use strict";

  const BASEMAP_STYLE = "https://tiles.openfreemap.org/styles/positron";
  const ATTRIBUTION = '<a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';
  const CALIFORNIA_LIMITS = [[31.5, -126], [43, -112.75]];
  const CALIFORNIA_MIN_ZOOM = 2;
  const CALIFORNIA_MASK_LAYER = "california-outside-mask";
  const CALIFORNIA_MASK_COLOR = "#e8efed";
  const REGIONAL_ZOOM = 11;
  const ATTRACTION_ZOOM = 13;
  const GROUND_TRAVEL = new Set(["drive", "transit", "walk"]);
  const scopedPlaces = new WeakMap();

  function coordinates(place) {
    return Number.isFinite(place?.lat) && Number.isFinite(place.lng)
      ? [place.lat, place.lng]
      : null;
  }

  function pointKey(place) {
    return coordinates(place)?.map(value => value.toFixed(5)).join(",") ?? null;
  }

  function insideRing([lat, lng], ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [latA, lngA] = ring[i];
      const [latB, lngB] = ring[j];
      if ((latA > lat) !== (latB > lat) && lng < lngA + (lngB - lngA) * (lat - latA) / (latB - latA)) {
        inside = !inside;
      }
    }
    return inside;
  }

  function californiaPlace(place) {
    const position = coordinates(place);
    if (!position) return null;
    if (scopedPlaces.has(place)) return scopedPlaces.get(place);

    const [lat, lng] = position;
    const [[south, west], [north, east]] = CALIFORNIA_LIMITS;
    const boundary = window.californiaBoundary ?? [];
    // A verified California street address also covers shoreline features just outside the generalized land ring.
    const californiaAddress = [place.state, place.address, place.navigation].some(value =>
      /(?:^|,\s*)(?:CA|California)(?:\s+\d{5}(?:-\d{4})?)?(?:$|\s*(?:,|·))/.test(value ?? ""));
    const result = lat >= south && lat <= north && lng >= west && lng <= east &&
      (californiaAddress || boundary.length === 0 || boundary.some(ring => insideRing(position, ring))) ? place : null;
    scopedPlaces.set(place, result);
    return result;
  }

  function primaryPlaceId(trip, event) {
    const ids = event.type === "flight" ? [event.to, event.from]
      : [event.place, event.to, ...(event.via ?? []).slice().reverse(), event.from];
    return ids.find(id => californiaPlace(trip.places[id]));
  }

  window.travelMapPlace = (trip, event) => trip && event ? trip.places[primaryPlaceId(trip, event)] ?? null : null;

  function eventPlaceIds(trip, event) {
    if (event.type === "flight") {
      const id = primaryPlaceId(trip, event);
      return id ? [id] : [];
    }
    return [...new Set([event.from, ...(event.via ?? []), event.place, event.to].filter(Boolean))];
  }

  function dayPoints(trip, day) {
    const points = new Map();
    let number = 0;

    for (const event of day.events) {
      for (const placeId of eventPlaceIds(trip, event)) {
        const place = californiaPlace(trip.places[placeId]);
        const key = pointKey(place);
        if (!key) continue;

        if (!points.has(key)) {
          points.set(key, { key, place, placeId, number: ++number, events: [] });
        }
        const point = points.get(key);
        if (place.attraction && !point.place.attraction) {
          point.place = place;
          point.placeId = placeId;
        }
        point.events.push({ event, dayId: day.id, placeId });
      }
    }
    return points;
  }

  function primaryPoint(trip, points, event) {
    return points.get(pointKey(window.travelMapPlace(trip, event))) ?? null;
  }

  window.travelStopNumbers = (trip, dayId) => {
    const day = trip.days.find(item => item.id === dayId);
    if (!day) return new Map();

    const points = dayPoints(trip, day);
    const numbers = new Map();
    for (const event of day.events) {
      if (GROUND_TRAVEL.has(event.type) && event.from && event.to) continue;
      const point = primaryPoint(trip, points, event);
      if (point?.number) numbers.set(event.id, point.number);
    }
    return numbers;
  };

  function buildMapData(trip, dayId) {
    const days = dayId ? trip.days.filter(day => day.id === dayId) : trip.days;
    const points = new Map();
    const events = new Map();
    const cities = new Map();
    const routes = [];

    for (const day of days) {
      for (const [key, point] of dayPoints(trip, day)) {
        const previous = points.get(key);
        if (!previous) {
          points.set(key, point);
        } else {
          if (point.place.attraction && !previous.place.attraction) {
            previous.place = point.place;
            previous.placeId = point.placeId;
          }
          previous.events.push(...point.events);
        }
      }

      let previous = null;
      let viaStops = [];
      for (const event of day.events) {
        events.set(event.id, event);
        if (!event.from && !event.to && viaStops.includes(event.place)) continue;
        viaStops = event.via ?? [];
        const from = californiaPlace(trip.places[event.from]);
        const to = californiaPlace(trip.places[event.to]);
        const at = californiaPlace(trip.places[event.place]);
        const start = from ?? at;
        const end = to ?? at ?? from;

        if (event.type === "flight") {
          previous = to;
          continue;
        }

        if (coordinates(previous) && coordinates(start) && pointKey(previous) !== pointKey(start)) {
          routes.push({ positions: [coordinates(previous), coordinates(start)], exact: false, local: true });
        }

        const geometry = event.geometry;
        if (geometry?.length >= 2 && start && end &&
            (!event.from || from) && (!event.to || to)) {
          routes.push({ positions: geometry, exact: true, local: !dayId && from?.city === to?.city });
        } else if (GROUND_TRAVEL.has(event.type) && coordinates(from) && coordinates(to) && pointKey(from) !== pointKey(to)) {
          routes.push({ positions: [coordinates(from), coordinates(to)], exact: false, local: from.city === to.city });
        }

        if (coordinates(end)) previous = end;
      }
    }

    for (const point of points.values()) {
      if (point.place.overview === false) continue;
      const cityName = point.place.region ?? point.place.city ?? point.place.name;
      if (!cities.has(cityName)) cities.set(cityName, []);
      cities.get(cityName).push(point);
    }

    return { points, cities, routes, events };
  }

  function pinIcon(L, label, className, size, attractionLabel) {
    const content = document.createElement("span");
    content.textContent = label;
    if (attractionLabel) {
      const name = document.createElement("span");
      name.className = "trip-attraction-label";
      name.textContent = attractionLabel;
      name.setAttribute("aria-hidden", "true");
      name.hidden = true;
      content.append(name);
    }
    return L.divIcon({
      className,
      html: content,
      iconSize: size,
      iconAnchor: [size[0] / 2, size[1] / 2]
    });
  }

  function pinTitle(marker, title) {
    const element = marker.getElement();
    element?.setAttribute("aria-label", title);
    element?.setAttribute("title", title);
    element?.addEventListener("keydown", event => {
      if (event.key !== " ") return;
      event.preventDefault();
      event.stopPropagation();
      marker.fire("click");
    });
  }

  function setActiveMarker(marker, active) {
    const element = marker.getElement();
    element?.classList.toggle("is-active", active);
    if (active) element?.setAttribute("aria-current", "true");
    else element?.removeAttribute("aria-current");
    marker.setZIndexOffset(active ? 1000 : 0);
  }

  function overlaps(first, second, gap = 3) {
    return first.right + gap > second.left && first.left - gap < second.right &&
      first.bottom + gap > second.top && first.top - gap < second.bottom;
  }

  function addCaliforniaMask(L, map) {
    const rings = window.californiaBoundary ?? [];
    if (rings.length === 0) return;
    map.createPane("california-mask");
    const world = [[-85, -180], [-85, 180], [85, 180], [85, -180]];
    L.polygon([world, ...rings], {
      pane: "california-mask",
      className: "california-scope-mask",
      stroke: false,
      fillColor: CALIFORNIA_MASK_COLOR,
      fillOpacity: 1,
      fillRule: "evenodd",
      interactive: false,
    }).addTo(map);
  }

  function restrictBasemap(base) {
    const rings = window.californiaBoundary ?? [];
    if (rings.length === 0) return;
    const outlines = rings.map(ring => ring.map(([lat, lng]) => [lng, lat]));
    const california = {
      type: "MultiPolygon",
      coordinates: outlines.map(ring => [ring]),
    };

    const symbols = (base.getStyle()?.layers ?? []).filter(layer => layer.type === "symbol");
    const world = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
    base.addSource(CALIFORNIA_MASK_LAYER, {
      type: "geojson",
      data: {
        type: "Feature",
        properties: {},
        geometry: { type: "Polygon", coordinates: [world, ...outlines.map(ring => ring.slice().reverse())] },
      },
    });
    base.addLayer({
      id: CALIFORNIA_MASK_LAYER,
      type: "fill",
      source: CALIFORNIA_MASK_LAYER,
      paint: { "fill-color": CALIFORNIA_MASK_COLOR, "fill-opacity": 1 },
    }, symbols[0]?.id);

    // State membership controls which labels are drawn; their glyphs may overhang the shore.
    for (const layer of symbols) {
      base.setFilter(layer.id, ["all", layer.filter ?? true, ["within", california]]);
    }
  }

  window.createTravelMap = ({ element, onSelect, onStatus }) => {
    const L = window.L;
    const map = L.map(element, {
      zoomControl: false,
      minZoom: CALIFORNIA_MIN_ZOOM,
      maxZoom: 19,
      maxBounds: CALIFORNIA_LIMITS,
      maxBoundsViscosity: 1,
      zoomSnap: 0.5,
      keyboard: true,
      touchZoom: true,
      fadeAnimation: false
    });
    element.setAttribute("role", "region");
    if (!element.hasAttribute("aria-label")) element.setAttribute("aria-label", "加州路线互动地图");
    map.attributionControl.setPrefix(false);
    map.attributionControl.addAttribution(ATTRIBUTION);

    addCaliforniaMask(L, map);
    const stateOutline = (window.californiaBoundary ?? []).flat();
    const stateBounds = L.latLngBounds(stateOutline.length ? stateOutline : CALIFORNIA_LIMITS);
    const stateSpan = map.project(stateBounds.getSouthEast(), 0).subtract(map.project(stateBounds.getNorthWest(), 0));
    const routes = L.layerGroup().addTo(map);
    const markers = L.layerGroup().addTo(map);
    let trip = null;
    let dayId = null;
    let eventId = null;
    let selectedPlaceId = null;
    let data = null;
    let mapReady = false;
    let showingLocal = false;
    let shownMarkers = [];
    let needsFit = true;
    let overviewFit = null;
    let pendingFocus = null;
    let base = null;
    let baseStatus = "";
    let baseTimer = 0;

    function reportStatus(status) {
      if (baseStatus === status) return;
      baseStatus = status;
      element.classList.toggle("has-scoped-basemap", status === "ready" && Boolean(base?.getLayer(CALIFORNIA_MASK_LAYER)));
      onStatus?.(status);
    }

    function visible() {
      return element.clientWidth > 0 && element.clientHeight > 0;
    }

    function startBasemap() {
      if (!mapReady || !visible()) return;

      reportStatus("loading");
      clearTimeout(baseTimer);
      baseTimer = setTimeout(() => reportStatus("error"), 9500);
      if (base) {
        base.setStyle(BASEMAP_STYLE, { diff: false });
        return;
      }
      if (!window.maplibregl || !window.MaplibreGLLeaflet || !window.WebGLRenderingContext) {
        clearTimeout(baseTimer);
        reportStatus("error");
        return;
      }

      try {
        const layer = window.MaplibreGLLeaflet.maplibreGL({
          style: BASEMAP_STYLE,
          attributionControl: false,
          interactive: false
        });
        try {
          layer.addTo(map);
        } catch (error) {
          // The bridge appends its container before requesting a WebGL context.
          if (!layer.getMaplibreMap()) {
            layer.getContainer()?.remove();
            layer.onRemove = () => {};
          }
          map.removeLayer(layer);
          throw error;
        }
        base = layer.getMaplibreMap();

        base.on("style.load", () => restrictBasemap(base));
        base.on("idle", () => {
          if (!base.isStyleLoaded() || !base.areTilesLoaded()) return;
          if (baseStatus === "error") return;
          clearTimeout(baseTimer);
          reportStatus("ready");
        });
        base.on("error", () => {
          clearTimeout(baseTimer);
          reportStatus("error");
        });
        base.on("webglcontextlost", () => reportStatus("error"));
      } catch (_) {
        clearTimeout(baseTimer);
        reportStatus("error");
      }
    }

    function updateAttractionLabels() {
      const labels = shownMarkers.filter(item => item.label);
      for (const item of labels) item.label.hidden = true;
      if (labels.length === 0 || map.getZoom() < ATTRACTION_ZOOM || !visible()) return;

      const frame = element.getBoundingClientRect();
      const occupied = shownMarkers.map(item => item.marker.getElement().getBoundingClientRect());
      labels.sort((first, second) => Number(second.active) - Number(first.active));
      for (const item of labels) {
        const pin = item.marker.getElement();
        if (!overlaps(pin.getBoundingClientRect(), frame, 0)) continue;
        item.label.hidden = false;
        for (const side of ["right", "left"]) {
          item.label.dataset.side = side;
          const box = item.label.getBoundingClientRect();
          const inside = box.left >= frame.left + 6 && box.right <= frame.right - 6 &&
            box.top >= frame.top + 6 && box.bottom <= frame.bottom - 6;
          if (inside && !occupied.some(other => overlaps(box, other))) {
            occupied.push(box);
            break;
          }
          if (side === "left") item.label.hidden = true;
        }
      }
    }

    function updateSelection() {
      const activeKey = pointKey(trip?.places[selectedPlaceId]);
      for (const item of shownMarkers) {
        item.active = activeKey ? item.keys.includes(activeKey) : item.eventIds.includes(eventId);
        setActiveMarker(item.marker, item.active);
      }
      updateAttractionLabels();
    }

    function addPointMarker(point, group) {
      const { place, placeId } = point;
      const title = place.area ? `${place.name}（候选区域）` : place.name;
      const airport = point.events.some(item => item.event.type === "flight");
      const label = dayId ? String(point.number) : airport ? "✈" : "";
      const size = dayId || airport ? [34, 34] : place.attraction ? [24, 24] : [18, 18];
      const classes = ["trip-pin", place.area && "is-area", airport && "is-airport", place.attraction && "is-attraction"];
      const attractionLabel = place.attraction && (place.attraction.label || place.name);
      const icon = pinIcon(L, label, classes.filter(Boolean).join(" "), size, attractionLabel);
      const marker = L.marker(coordinates(place), { icon, title, keyboard: true }).addTo(group);

      marker.on("click", () => {
        const items = point.events.filter(item => item.placeId === placeId);
        const selected = items.find(item => item.event.id === eventId);
        const stop = items.find(item => item.event.place === placeId);
        const flight = items.find(item => item.event.type === "flight");
        const item = selected ?? stop ?? flight ?? items[0];
        onSelect?.(item?.event.id ?? null, item?.dayId ?? dayId, placeId);
      });
      pinTitle(marker, point.number && dayId ? `${point.number}. ${title}` : title);
      const pin = marker.getElement();
      pin.dataset.placeId = placeId;
      shownMarkers.push({
        marker,
        keys: [point.key],
        eventIds: point.events.map(item => item.event.id),
        label: pin.querySelector(".trip-attraction-label")
      });
    }

    function addCityMarker(city, points) {
      const bounds = L.latLngBounds(points.map(point => coordinates(point.place)));
      const width = Math.max(68, [...city].reduce((width, character) => width + (/^[\x00-\x7f]$/.test(character) ? 8 : 15), 24));
      const marker = L.marker(bounds.getCenter(), {
        icon: pinIcon(L, city, "trip-city", [width, 34]),
        title: city,
        keyboard: true
      }).addTo(markers);

      marker.on("click", () => {
        map.fitBounds(bounds, { padding: [44, 48], maxZoom: 13, animate: false });
        if (map.getZoom() < REGIONAL_ZOOM) map.setZoom(REGIONAL_ZOOM, { animate: false });
      });
      pinTitle(marker, `放大查看${city}`);
      shownMarkers.push({
        marker,
        keys: points.map(point => point.key),
        eventIds: points.flatMap(point => point.events.map(item => item.event.id))
      });
    }

    function drawMarkers() {
      if (!data || !mapReady) return;
      markers.clearLayers();
      shownMarkers = [];

      showingLocal = Boolean(dayId) || map.getZoom() >= REGIONAL_ZOOM;
      if (showingLocal) {
        for (const point of data.points.values()) addPointMarker(point, markers);
      } else {
        for (const [city, points] of data.cities) addCityMarker(city, points);
      }
      updateSelection();
    }

    function drawRoutes() {
      routes.clearLayers();
      const showLocal = Boolean(dayId) || map.getZoom() >= REGIONAL_ZOOM;

      for (const route of data.routes) {
        if (!showLocal && route.local) continue;

        const weight = route.exact ? 3.5 : 2.5;
        const path = { interactive: false, opacity: 0.8 };
        L.polyline(route.positions, { ...path, color: "#fff", weight: weight + 3 }).addTo(routes);
        L.polyline(route.positions, {
          ...path,
          color: route.exact ? "#155a91" : "#4b759a",
          weight,
          dashArray: route.exact ? null : "6 7"
        }).addTo(routes);
      }

    }

    function fitPadding(size, overview) {
      const x = Math.min(42, Math.round(size.x * 0.11));
      return {
        paddingTopLeft: [x, Math.min(48, Math.round(size.y * (overview ? 0.1 : 0.17)))],
        paddingBottomRight: [x, Math.min(55, Math.round(size.y * (overview ? 0.1 : 0.2)) + (overview ? 8 : 0))],
      };
    }

    function updateMinZoom(size) {
      const { paddingTopLeft: top, paddingBottomRight: bottom } = fitPadding(size, true);
      const factor = Math.min((size.x - top[0] - bottom[0]) / stateSpan.x,
        (size.y - top[1] - bottom[1]) / stateSpan.y);
      const zoom = Math.max(CALIFORNIA_MIN_ZOOM, Math.floor(Math.log2(factor) * 2) / 2);
      if (zoom !== map.getMinZoom()) map.setMinZoom(zoom);
    }

    function reset() {
      needsFit = true;
      if (!data || !visible()) return;

      const size = L.point(element.clientWidth, element.clientHeight);
      updateMinZoom(size);
      let bounds = stateBounds;
      if (dayId) {
        const positions = [...data.points.values()].map(point => coordinates(point.place));
        for (const route of data.routes) {
          if (route.exact) positions.push(...route.positions);
        }
        if (positions.length) bounds = L.latLngBounds(positions);
      }
      map.fitBounds(bounds, {
        ...fitPadding(size, bounds === stateBounds),
        maxZoom: dayId ? 14 : 10,
        animate: false,
      });
      overviewFit = dayId ? null : { size, zoom: map.getZoom(), center: map.getCenter() };
      needsFit = false;
      if (!baseStatus) startBasemap();
    }

    function focus(nextEventId) {
      const event = data?.events.get(nextEventId);
      if (!event) return;
      if (!visible()) {
        pendingFocus = nextEventId;
        return;
      }
      if (needsFit) reset();

      const point = primaryPoint(trip, data.points, event);
      if (!point) return;
      const position = coordinates(point.place);
      if (event.type === "flight") {
        map.setView(position, Math.max(12, Math.min(map.getZoom(), 14)), { animate: false });
      } else if (!dayId && map.getZoom() < REGIONAL_ZOOM) {
        map.setView(position, REGIONAL_ZOOM, { animate: false });
      } else {
        map.panInside(position, { padding: [48, 50], animate: false });
      }
    }

    function resize() {
      if (!visible()) return;
      const size = L.point(element.clientWidth, element.clientHeight);
      const refitOverview = overviewFit && !dayId && !overviewFit.size.equals(size) &&
        overviewFit.zoom === map.getZoom() &&
        map.project(map.getCenter()).distanceTo(map.project(overviewFit.center)) <= 3;
      map.invalidateSize({ animate: false });
      if (needsFit || refitOverview) reset();
      else updateMinZoom(size);
      if (pendingFocus) {
        const id = pendingFocus;
        pendingFocus = null;
        focus(id);
      }
    }

    function render(nextTrip, nextDayId, nextEventId, fit, nextPlaceId = null) {
      const scopeChanged = trip !== nextTrip || dayId !== nextDayId;
      const keepPinViewport = trip === nextTrip && nextPlaceId && shownMarkers.some(item =>
        item.marker.getElement()?.dataset.placeId === nextPlaceId);
      trip = nextTrip;
      dayId = nextDayId;
      eventId = nextEventId;
      selectedPlaceId = nextPlaceId;

      if (scopeChanged || !data) {
        data = buildMapData(trip, dayId);
        pendingFocus = null;
      }
      if ((scopeChanged || fit) && !keepPinViewport) reset();
      if (scopeChanged || fit) {
        drawRoutes();
        drawMarkers();
      } else {
        updateSelection();
      }
    }

    map.whenReady(() => {
      mapReady = true;
      drawRoutes();
      drawMarkers();
    });
    map.on("zoomend", () => {
      if (!data || dayId || showingLocal === (map.getZoom() >= REGIONAL_ZOOM)) return;
      drawRoutes();
      drawMarkers();
    });
    map.on("moveend", updateAttractionLabels);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(element);

    return {
      render, focus, reset, resize,
      zoomIn: () => { if (mapReady) map.zoomIn(); },
      zoomOut: () => { if (mapReady) map.zoomOut(); },
      retry: startBasemap
    };
  };
})();
