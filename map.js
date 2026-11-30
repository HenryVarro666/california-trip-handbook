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

  function splitLegGeometry(trip, event, paths) {
    const ids = [event.from, ...(event.via ?? []), event.to];
    const geometry = event.geometry;
    if (geometry.length < ids.length || ids.some(id => !californiaPlace(trip.places[id]))) return;

    const local = trip.places[event.from].city === trip.places[event.to].city;
    let start = 0;
    for (let i = 1; i < ids.length; i++) {
      const last = geometry.length - (ids.length - i);
      let split = last;
      if (i < ids.length - 1) {
        const [lat, lng] = coordinates(trip.places[ids[i]]);
        const longitudeScale = Math.cos(lat * Math.PI / 180);
        let nearest = Infinity;
        for (let j = start + 1; j <= last; j++) {
          const point = geometry[j];
          const distance = (point[0] - lat) ** 2 + ((point[1] - lng) * longitudeScale) ** 2;
          if (distance < nearest) {
            nearest = distance;
            split = j;
          }
        }
      }
      paths.set(ids[i - 1] + ">" + ids[i], {
        positions: geometry.slice(start, split + 1), exact: true, local,
      });
      start = split;
    }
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
    const legPathsByDay = new Map();

    for (const day of days) {
      const legPaths = new Map();
      legPathsByDay.set(day.id, legPaths);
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
          splitLegGeometry(trip, event, legPaths);
        } else if (GROUND_TRAVEL.has(event.type) && coordinates(from) && coordinates(to) && pointKey(from) !== pointKey(to)) {
          const route = { positions: [coordinates(from), coordinates(to)], exact: false, local: from.city === to.city };
          routes.push(route);
          legPaths.set(event.from + ">" + event.to, route);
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

    return { points, cities, routes, events, legPathsByDay };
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
      if (event.key !== " " && event.key !== "Enter") return;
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
      wheelDebounceTime: 24,
      wheelPxPerZoomLevel: 18,
      // Leaflet's zoom transition drops wheel updates that arrive while it runs.
      zoomAnimation: false,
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
    map.createPane("trip-route-arrows").setAttribute("aria-hidden", "true");
    map.createPane("trip-leg-labels");
    const legLabels = L.layerGroup().addTo(map);
    const fallbackLabel = document.createElement("button");
    fallbackLabel.className = "trip-leg-fallback";
    fallbackLabel.type = "button";
    fallbackLabel.hidden = true;
    element.append(fallbackLabel);
    L.DomEvent.disableClickPropagation(fallbackLabel);
    let trip = null;
    let dayId = null;
    let eventId = null;
    let selectedPlaceId = null;
    let data = null;
    let mapReady = false;
    let showingLocal = false;
    let shownMarkers = [];
    let plannedLegs = null;
    let legSignature = "";
    let shownLegs = [];
    let shownRoutes = [];
    let fallbackLeg = null;
    let legPopup = null;
    let legPopupTrigger = null;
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
      arrangeLegLabels();
      arrangeRouteArrows();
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
      arrangeLegLabels();
      arrangeRouteArrows();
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

    function visibleLegPath(positions, viewport) {
      const projected = positions.map(position => map.latLngToContainerPoint(position));
      const visible = [];
      let total = 0;
      for (let i = 1; i < projected.length; i++) {
        const clipped = L.LineUtil.clipSegment(projected[i - 1], projected[i], viewport);
        if (!clipped) continue;
        const [start, end] = clipped;
        const length = start.distanceTo(end);
        if (!length) continue;
        visible.push({ start, end, length });
        total += length;
      }
      return { segments: visible, length: total };
    }

    function sampleLeg({ segments, length }, fraction) {
      let remaining = length * fraction;
      let index = 0;
      while (remaining > segments[index].length && index < segments.length - 1) {
        remaining -= segments[index++].length;
      }
      const segment = segments[index];
      const axis = segment.end.subtract(segment.start).divideBy(segment.length);
      return { point: segment.start.add(axis.multiplyBy(remaining)), axis };
    }

    function arrangeRouteArrows() {
      if (!shownRoutes.length || !visible()) return;
      const frame = element.getBoundingClientRect();
      const viewport = L.bounds(L.point(12, 12), map.getSize().subtract([12, 12]));
      const statewide = !dayId && map.getZoom() < REGIONAL_ZOOM;
      const occupied = shownMarkers.flatMap(item => [item.marker.getElement(), item.label])
        .concat(shownLegs.map(item => item.marker.getElement().hidden ? null : item.label))
        .concat(fallbackLabel, [...element.parentElement.querySelectorAll(".zoom-controls, .map-status, .leaflet-control-attribution")])
        .filter(node => node && !node.hidden).map(node => node.getBoundingClientRect());
      for (const route of shownRoutes) {
        const visiblePath = visibleLegPath(route.positions, viewport);
        route.hit?.setAttribute("tabindex", visiblePath.length ? "0" : "-1");
        const lineGroups = route.arrows.map(() => []);
        const paired = route.arrows.length === 2;
        if (visiblePath.length >= (paired ? 24 : 14)) {
          const scale = !paired && (statewide || visiblePath.length < 34) ? 0.7 : 1;
          const count = Math.min(5, Math.max(1, Math.round(visiblePath.length / 120)));
          for (let index = 0; index < count; index++) {
            const center = (index + 0.5) / count;
            const candidates = [0, -0.18, 0.18, -0.32, 0.32, -0.38, 0.38]
              .map(offset => center + offset / count);
            for (const fraction of candidates) {
              const { point, axis } = sampleLeg(visiblePath, fraction);
              const radius = paired ? 15 : Math.ceil(9 * scale);
              const x = frame.left + point.x;
              const y = frame.top + point.y;
              const bounds = { left: x - radius, right: x + radius, top: y - radius, bottom: y + radius };
              if (occupied.some(other => overlaps(bounds, other, scale < 1 ? 1 : 2))) continue;
              const normal = L.point(-axis.y, axis.x);
              for (let i = 0; i < route.arrows.length; i++) {
                const sign = i === 0 ? 1 : -1;
                const offset = paired
                  ? point.add(axis.multiplyBy(5 * sign)).add(normal.multiplyBy(4 * sign))
                  : point;
                const tip = offset.add(axis.multiplyBy(5 * sign * scale));
                const tail = offset.subtract(axis.multiplyBy(4 * sign * scale));
                const wings = normal.multiplyBy(4 * scale);
                lineGroups[i].push([tail.add(wings), tip, tail.subtract(wings)].map(pixel => map.containerPointToLatLng(pixel)));
              }
              occupied.push(bounds);
              break;
            }
          }
        }
        route.arrows.forEach((arrow, index) => arrow.line.setLatLngs(lineGroups[index]));
        route.halo.setLatLngs(lineGroups.flat());
      }
    }

    function arrangeLegLabels() {
      fallbackLabel.hidden = true;
      fallbackLeg = null;
      if (!shownLegs.length || !visible()) return;
      const frame = element.getBoundingClientRect();
      const viewport = L.bounds(L.point(4, 4), map.getSize().subtract([4, 4]));
      const occupied = shownMarkers.flatMap(item => {
        const pin = item.marker.getElement();
        return [pin, item.label].filter(node => node && !node.hidden).map(node => node.getBoundingClientRect());
      });
      for (const control of element.parentElement.querySelectorAll(".zoom-controls, .leaflet-control-attribution, .map-status")) {
        if (!control.hidden) occupied.push(control.getBoundingClientRect());
      }
      const offsets = [["center", 0]];
      for (const gap of [10, 24, 38, 50]) {
        for (const side of ["left", "right", "above", "below"]) offsets.push([side, gap]);
      }
      const selected = data.events.get(eventId);
      const activePlaceId = selectedPlaceId ?? (selected && primaryPlaceId(trip, selected));
      let placedCount = 0;
      let fallbackScore = -1;
      for (const item of shownLegs) {
        const icon = item.marker.getElement();
        icon.hidden = false;
        const { width, height } = item.label.getBoundingClientRect();
        const path = visibleLegPath(item.positions, viewport);
        const candidates = path.length ? [0.5, 0.38, 0.62, 0.26, 0.74, 0.14, 0.86, 0.08, 0.92]
          .map(fraction => sampleLeg(path, fraction).point) : [];
        const relevant = item.legs.some(leg => leg.fromId === activePlaceId || leg.toId === activePlaceId);
        const estimated = item.legs.some(leg => /\d/.test(leg.compactDistance + leg.compactDuration));
        const score = Number(relevant) + 2 * Number(estimated) + 4 * Number(candidates.length > 0);
        if (score > fallbackScore) {
          fallbackLeg = item;
          fallbackScore = score;
        }
        let placement;
        for (const [side, gap] of offsets) {
          const horizontal = { left: -width - gap, right: gap };
          const vertical = { above: -height - gap, below: gap };
          for (const point of candidates) {
            const left = frame.left + point.x + (horizontal[side] ?? -width / 2);
            const top = frame.top + point.y + (vertical[side] ?? -height / 2);
            const box = { left, top, right: left + width, bottom: top + height };
            const inside = box.left >= frame.left + 6 && box.right <= frame.right - 6 &&
              box.top >= frame.top + 6 && box.bottom <= frame.bottom - 6;
            if (inside && !occupied.some(other => overlaps(box, other, 5))) {
              occupied.push(box);
              placement = { point, side, gap };
              break;
            }
          }
          if (placement) break;
        }
        if (placement) {
          placedCount++;
          item.marker.setLatLng(map.containerPointToLatLng(placement.point));
          icon.dataset.side = placement.side;
          icon.style.setProperty("--leg-offset", placement.gap + "px");
        }
        icon.hidden = !placement;
      }
      if (placedCount || !fallbackLeg) return;
      const [leg] = fallbackLeg.legs;
      const from = data.points.get(pointKey(trip.places[leg.fromId]))?.number;
      const to = data.points.get(pointKey(trip.places[leg.toId]))?.number;
      const prefix = from && to ? from + " → " + to : "第 " + leg.order + " 段";
      fallbackLabel.textContent = prefix + " · " + fallbackLeg.label.textContent;
      fallbackLabel.setAttribute("aria-label", fallbackLeg.marker.getElement().getAttribute("aria-label"));
      fallbackLabel.dataset.legKeys = fallbackLeg.legs.map(leg => leg.key).join(" ");
      fallbackLabel.hidden = false;
    }

    function describeLeg(leg, grouped) {
      const content = document.createElement("section");
      content.className = "trip-leg-popup-entry";
      content.dataset.legKey = leg.key;
      if (!dayId && leg.dayId) {
        const [, month, day] = leg.dayId.split("-");
        const date = document.createElement("time");
        date.className = "trip-leg-popup-order";
        date.dateTime = leg.dayId;
        date.textContent = Number(month) + "月" + Number(day) + "日 · 第 " + leg.order + " 段";
        content.append(date);
      }
      const heading = document.createElement("strong");
      heading.className = "trip-leg-popup-title";
      heading.textContent = (grouped && dayId ? "第 " + leg.order + " 段 · " : "") + leg.fromName + " → " + leg.toName;
      content.append(heading);

      const details = document.createElement("dl");
      for (const [label, value] of [["交通方式", leg.modeLabel], ["距离", leg.distance], ["预计用时", leg.duration]]) {
        const term = document.createElement("dt");
        const description = document.createElement("dd");
        term.textContent = label;
        description.textContent = value;
        details.append(term, description);
      }
      content.append(details);
      if (leg.detail) {
        const note = document.createElement("p");
        note.textContent = leg.detail;
        content.append(note);
      }
      if (leg.sourceUrl && /^https?:\/\//i.test(leg.sourceUrl)) {
        const link = document.createElement("a");
        link.href = leg.sourceUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "查看估算参考";
        content.append(link);
      }
      return content;
    }

    function openLegDetails(legs, trigger) {
      closeLegDetails();
      legPopupTrigger = trigger ?? null;
      const card = document.createElement("div");
      card.className = "trip-leg-popup";
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-label", "路段详情");
      const close = document.createElement("button");
      close.className = "trip-leg-popup-close";
      close.type = "button";
      close.setAttribute("aria-label", "关闭路段详情");
      close.textContent = "×";
      close.addEventListener("click", () => closeLegDetails(true));
      card.addEventListener("keydown", event => {
        if (event.key === "Escape") {
          event.stopPropagation();
          closeLegDetails(true);
        }
      });
      const content = document.createElement("div");
      content.className = "trip-leg-popup-content";
      for (const leg of legs) content.append(describeLeg(leg, legs.length > 1));
      card.append(close, content);
      L.DomEvent.disableClickPropagation(card);
      L.DomEvent.disableScrollPropagation(card);
      element.append(card);
      legPopup = card;
      close.focus({ preventScroll: true });
    }

    function closeLegDetails(restoreFocus = false) {
      legPopup?.remove();
      legPopup = null;
      if (restoreFocus && legPopupTrigger?.isConnected) legPopupTrigger.focus({ preventScroll: true });
      legPopupTrigger = null;
    }

    function drawLegLabel(legs, positions) {
      const [leg] = legs;
      const label = document.createElement("span");
      label.className = "trip-leg-label";
      const summary = leg.compactDistance + " · " + leg.compactDuration;
      label.textContent = legs.length === 1 ? summary : summary + " +" + (legs.length - 1) + " 段";
      const descriptions = [leg.fromName + " 到 " + leg.toName, leg.modeLabel, leg.distance, leg.duration];
      if (legs.length > 1) descriptions.push("另有 " + (legs.length - 1) + " 段相同路线");
      const marker = L.marker(positions[0], {
        pane: "trip-leg-labels",
        icon: L.divIcon({ className: "trip-leg-anchor", html: label, iconSize: [0, 0], iconAnchor: [0, 0] }),
        keyboard: true,
        autoPanOnFocus: false,
      }).addTo(legLabels);
      marker.on("click", () => openLegDetails(legs, marker.getElement()));
      pinTitle(marker, descriptions.join("，"));
      marker.getElement().dataset.legKey = leg.key;
      marker.getElement().dataset.legKeys = legs.map(item => item.key).join(" ");
      shownLegs.push({ marker, label, legs, positions });
    }

    function drawRouteStroke({ positions, exact, legs = [], bidirectional }) {
      const weight = exact ? 3.5 : 2.5;
      const path = { interactive: false, opacity: 0.8 };
      L.polyline(positions, { ...path, color: "#fff", weight: weight + 3 }).addTo(routes);
      L.polyline(positions, {
        ...path,
        color: exact ? "#155a91" : "#4b759a",
        weight,
        dashArray: exact ? null : "6 7",
      }).addTo(routes);
      const arrowOptions = { pane: "trip-route-arrows", interactive: false, smoothFactor: 0 };
      const halo = L.polyline([], {
        ...arrowOptions, color: "#fff", weight: 5,
      }).addTo(routes);
      const keys = legs.map(leg => leg.key).join(" ");
      const arrows = (bidirectional ? ["forward", "reverse"] : ["forward"]).map(direction => {
        const line = L.polyline([], {
          ...arrowOptions, color: "#174c78", weight: 2.5, className: "trip-route-arrow",
        }).addTo(routes);
        line.getElement()?.setAttribute("data-route-direction", direction);
        line.getElement()?.setAttribute("data-leg-keys", keys);
        return { line };
      });
      let hit;
      if (legs.length) {
        const hitArea = L.polyline(positions, {
          className: "trip-leg-hit", opacity: 0, weight: 19, interactive: true, bubblingMouseEvents: false,
        }).addTo(routes);
        hit = hitArea.getElement();
        if (hit) {
          hit.dataset.legKey = legs[0].key;
          hit.dataset.legKeys = keys;
          hit.setAttribute("role", "button");
          hit.setAttribute("aria-label", legs[0].fromName + " 到 " + legs[0].toName + "，查看路段距离与预计用时");
          hit.addEventListener("keydown", event => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.stopPropagation();
            openLegDetails(legs, hit);
          });
        }
        hitArea.on("click", () => openLegDetails(legs, hit));
        if (dayId) drawLegLabel(legs, positions);
      }
      shownRoutes.push({ positions, arrows, halo, hit });
    }

    function mappedLegGroups() {
      const groups = new Map();
      for (const leg of plannedLegs) {
        const from = californiaPlace(trip.places[leg.fromId]);
        const to = californiaPlace(trip.places[leg.toId]);
        if (!from || !to || pointKey(from) === pointKey(to)) continue;

        const path = data.legPathsByDay.get(leg.dayId ?? dayId)?.get(leg.fromId + ">" + leg.toId);
        const { positions, exact, local } = path ?? {
          positions: [coordinates(from), coordinates(to)], exact: false, local: true,
        };
        const points = positions.map(point => point.map(value => value.toFixed(5)).join(","));
        const forward = points.join(";");
        const reverse = points.reverse().join(";");
        const key = forward < reverse ? forward : reverse;
        if (!groups.has(key)) groups.set(key, { positions, exact, local, forward, bidirectional: false, legs: [] });
        const group = groups.get(key);
        group.exact ||= exact;
        group.local &&= local;
        group.bidirectional ||= forward !== group.forward;
        group.legs.push(leg);
      }
      return groups.values();
    }

    function drawRoutes() {
      if (!data || !mapReady) return;
      closeLegDetails();
      routes.clearLayers();
      legLabels.clearLayers();
      shownLegs = [];
      shownRoutes = [];
      const showLocal = Boolean(dayId) || map.getZoom() >= REGIONAL_ZOOM;
      for (const route of plannedLegs?.length ? mappedLegGroups() : data.routes) {
        if (showLocal || !route.local) drawRouteStroke(route);
      }
      arrangeLegLabels();
      arrangeRouteArrows();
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
      arrangeLegLabels();
      arrangeRouteArrows();
    }

    function render(nextTrip, nextDayId, nextEventId, fit, nextPlaceId = null, legs = null) {
      const scopeChanged = trip !== nextTrip || dayId !== nextDayId;
      if (eventId !== nextEventId || selectedPlaceId !== nextPlaceId) closeLegDetails();
      const signature = legs ? JSON.stringify(legs) : "";
      const legsChanged = legSignature !== signature;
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
      if (scopeChanged || legsChanged) {
        plannedLegs = legs?.map((leg, index) => ({ ...leg, order: leg.order ?? index + 1 })) ?? null;
        plannedLegs?.sort((a, b) => (a.dayId ?? "").localeCompare(b.dayId ?? "") || a.order - b.order);
        legSignature = signature;
      }
      if ((scopeChanged || fit) && !keepPinViewport) reset();
      if (scopeChanged || fit) {
        drawRoutes();
        drawMarkers();
      } else {
        if (legsChanged) drawRoutes();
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
    map.on("click", () => closeLegDetails());
    fallbackLabel.addEventListener("click", () => {
      if (fallbackLeg) openLegDetails(fallbackLeg.legs, fallbackLabel);
    });
    map.on("moveend", () => {
      updateAttractionLabels();
      arrangeLegLabels();
      arrangeRouteArrows();
    });
    if (window.ResizeObserver) new ResizeObserver(resize).observe(element);

    return {
      render, focus, reset, resize,
      zoomIn: () => { if (mapReady) map.zoomIn(); },
      zoomOut: () => { if (mapReady) map.zoomOut(); },
      retry: startBasemap
    };
  };
})();
