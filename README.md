<h1 align="center">California Trip Handbook</h1>
<p align="center">Explore a seven-night Highway 1 road trip and two six-day California itineraries and see how a change of plan affects the rest of the day.</p>

**English** · [简体中文](README.zh-CN.md) | [Open the handbook](https://www.ccao2679.com/california-trip-handbook/) · [Chao Cao’s projects](https://www.ccao2679.com/projects/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/figures/overview-dark.svg">
  <img src="docs/figures/overview.png" alt="San Diego example: leave Balboa Park at 2:15 p.m., return the car and ride the shuttle. Estimated terminal arrival is 3:05–3:40 p.m. against a 3:55 p.m. target.">
</picture>

## Highlights

- **Choose a trip.** The Highway 1 itinerary spends three nights in San Francisco, one in Cambria and three in Los Angeles. The three-city road trip runs from San Francisco through Los Angeles and the San Gabriel Valley to San Diego. The Los Angeles itinerary flies round-trip between Dallas–Fort Worth (DFW) and Los Angeles (LAX), with public transit around the city. Each day shows its stops, local times and overnight stay.
- **See where you’re going.** Select a stop on the timeline or zoom the map and select its pin. Open Google Maps for directions to the entrance or for a sequence of ground stops. Attraction cards also let you search Xiaohongshu and save a post link for your next visit. Saved links stay in that browser on that site.
- **Read the budget in context.** The Los Angeles plan includes lodging, transit, meals and tickets. The three-city plan has a known airfare subtotal and flags expenses still to price. Amounts and travel times are planning estimates.

## How it works

For a concrete example, open the three-city trip, select its final day and expand the day simulator. Leaving Balboa Park at **2:15 p.m.**, allow **15–30 minutes** to drive, **20 minutes** to return the rental and **15–35 minutes** for the airport shuttle and walk. That puts terminal arrival at **3:05–3:40 p.m.**, ahead of the **3:55 p.m.** target. Change the departure or the handoff time to see the margin change. Other days also support timed reservations and scheduled transfers; when applicable, the simulator tests an earlier start, a shorter visit or a direct route around an optional stop.

## Architecture

```mermaid
flowchart TD
  trips["Trip stops, times and expenses"] --> app["app.js · selected trip and day"]
  app --> timeline["Timeline and budget"]
  app --> map["map.js · Leaflet and MapLibre"]
  tiles["OpenFreeMap basemap"] --> map
  app --> cards["Attraction details"]
  cards --> bookmarks["xiaohongshu.js · browser storage"]
  app --> controls["Day simulator controls"]
  legs["Leg estimates, time targets and visit durations"] --> controls
  controls --> engine["Day simulator"]
  controls --> advice["Adjustment search"]
  advice --> engine
```

## Quick start

The browser app runs as static files. From the repository root, run the following command with Python 3.

```sh
python3 -m http.server 8000
```

Open [the local handbook](http://localhost:8000/). The entry point is [index.html](index.html). The handbook requires no account, API key or build step. The basemap and external destination links use the network. Xiaohongshu may ask you to sign in when you open it.

## Repository layout

| Files | Purpose |
| --- | --- |
| `coast.js`, `california.js`, `los-angeles.js` | Daily itineraries, places, sources and budget items |
| `*-travel-times.js`, `*-timing.js`, `*-simulation.js` | Travel estimates, arrival targets and defaults for each trip |
| `route-timing.js`, `day-simulator*.js` | Departure calculations, arrival ranges and tested adjustments |
| `app.js`, `map.js`, `xiaohongshu.js` | Browser interface, route map and saved attraction links |
| `california-boundary.js`, `vendor/` | State outline and bundled mapping libraries with their notices |

The map credits OpenFreeMap, OpenMapTiles and OpenStreetMap. The California outline comes from the U.S. Census Bureau’s 2025 cartographic boundary files. Trip data includes route and transit sources alongside the estimates. [Map provider](https://openfreemap.org/) · [OpenStreetMap attribution](https://www.openstreetmap.org/copyright) · [Census boundary data](https://www.census.gov/geographies/mapping-files/2025/geo/carto-boundary-file.html) · [Bundled library notices](vendor/)
