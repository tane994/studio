#!/usr/bin/env node
// Real maps for a chapter: coastlines from Natural Earth, projected once here, so the page carries only light SVG paths.
//
//   npm i world-atlas@2 us-atlas@3 topojson-client@3 d3-geo@3
//   node make_map.mjs maps.json maps.js
//
// maps.json: { "name": {
//   "projection": "orthographic" | "equalEarth" | "naturalEarth" | "mercator" | "conic",
//   "center": [lon, lat],            the point in the middle (orthographic, conic)
//   "size": [960, 480],              drawing size; the page scales it to the space it has
//   "show": [[lon, lat], ...],       points that must be inside the picture
//   "detail": "110m" | "50m" | "10m",
//   "areas": ["Italy", "Virginia"],  countries or US states to draw apart, so they can be lit
//   "places": { "milano": [9.19, 45.46] },
//   "sites": { "kroot": [[lon, lat], ...] },
//   "routes": { "cable": ["ashburn", [-40, 43], "bilbao"] } } }
//
// maps.js exports MAPS. In a scene: <MapView map={MAPS.name}>, at("milano"), along("cable", 0.5). See references/drawing.md
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const [config, out = "maps.js"] = process.argv.slice(2);
if (!config) { console.error("usage: node make_map.mjs maps.json maps.js"); process.exit(2); }
const need = createRequire(join(process.cwd(), "x.js"));
const load = async (name) => { try { return await import(pathToFileURL(need.resolve(name)).href); } catch { console.error(`${name} not found. Run: npm i world-atlas@2 us-atlas@3 topojson-client@3 d3-geo@3`); process.exit(2); } };
const geo = await load("d3-geo"), { feature, mesh } = await load("topojson-client");
const atlas = (file) => JSON.parse(readFileSync(need.resolve(file)));

const KINDS = { orthographic: geo.geoOrthographic, equalEarth: geo.geoEqualEarth, naturalEarth: geo.geoNaturalEarth1, mercator: geo.geoMercator, conic: geo.geoConicConformal, azimuthal: geo.geoAzimuthalEquidistant };
const round = (x) => Math.round(x * 10) / 10;

// ---- geometry in pixels ---------------------------------------------------------
// Collects what d3 draws as lists of points, then drops the ones nobody can see at this size.
function rings(path, object) {
  const all = [];
  let r;
  path.context({ moveTo: (x, y) => all.push((r = [[x, y]])), lineTo: (x, y) => r.push([x, y]), closePath: () => { r.closed = true; }, arc: () => {} })(object);
  path.context(null);
  return all;
}
// Cut to the picture, with a margin so that the cut never shows. (d3's own clipExtent sometimes swaps sea and land on detailed coasts.)
function crop(list, w, h, m = 8) {
  const sides = [[0, -m, 1], [0, w + m, -1], [1, -m, 1], [1, h + m, -1]];
  return list.flatMap((r) => {
    if (r.closed) {
      let ring = r;
      for (const [i, at, s] of sides) {
        const next = [];
        ring.forEach((q, k) => {
          const o = ring[(k + ring.length - 1) % ring.length], a = s * (o[i] - at) >= 0, b = s * (q[i] - at) >= 0;
          if (a !== b) { const f = (at - o[i]) / (q[i] - o[i]); next.push([o[0] + f * (q[0] - o[0]), o[1] + f * (q[1] - o[1])]); }
          if (b) next.push(q);
        });
        ring = next;
      }
      return ring.length > 2 ? [Object.assign(ring, { closed: true })] : [];
    }
    const parts = [[]];
    for (const q of r) (q[0] > -m && q[1] > -m && q[0] < w + m && q[1] < h + m) ? parts.at(-1).push(q) : parts.at(-1).length && parts.push([]);
    return parts.filter((x) => x.length > 1);
  });
}
function simplify(points, tolerance) {                 // Douglas-Peucker
  const keep = new Uint8Array(points.length), stack = [[0, points.length - 1]];
  keep[0] = keep[points.length - 1] = 1;
  while (stack.length) {
    const [a, b] = stack.pop(), [ax, ay] = points[a], [bx, by] = points[b], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    let far = 0, at = 0;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = points[i], d = len < 1e-6 ? Math.hypot(x - ax, y - ay) : Math.abs(dy * (x - ax) - dx * (y - ay)) / len;
      if (d > far) { far = d; at = i; }
    }
    if (far > tolerance) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return points.filter((_, i) => keep[i]);
}
const area = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * y; }, 0)) / 2;
const n = (x) => String(round(x)).replace(/^(-?)0\./, "$1.");
const write = (list, tolerance, smallest, close) => list.map((r) => {
  const isRing = r.closed ?? close;
  if (isRing && area(r) < smallest) return "";
  const half = Math.floor(r.length / 2);
  const p = isRing && r.length > 8 ? [...simplify(r.slice(0, half + 1), tolerance), ...simplify(r.slice(half), tolerance).slice(1)] : simplify(r, tolerance);
  let [x, y] = p[0].map(round), d = `M${n(x)} ${n(y)}l`;
  for (const q of p.slice(1)) { const [u, v] = q.map(round), dx = n(u - x), dy = n(v - y); if (dx === "0" && dy === "0") continue; d += `${/[\d.]$/.test(d) && !dx.startsWith("-") ? " " : ""}${dx}${dy.startsWith("-") ? "" : " "}${dy}`; x = u; y = v; }
  return d.endsWith("l") ? "" : d + (isRing ? "z" : "");
}).join("");

// Points at equal distance along a route, so that something moving on it keeps its speed
function even(points, count) {
  const at = [0];
  for (let i = 1; i < points.length; i++) at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return Array.from({ length: count + 1 }, (_, k) => {
    const d = (at.at(-1) * k) / count, i = Math.max(1, at.findIndex((x) => x >= d - 1e-9)), f = (d - at[i - 1]) / (at[i] - at[i - 1] || 1);
    return [round(points[i - 1][0] + f * (points[i][0] - points[i - 1][0])), round(points[i - 1][1] + f * (points[i][1] - points[i - 1][1]))];
  });
}
// A rounded line through the points (Catmull-Rom)
const curve = (p, k = 14) => p.length < 3 ? p : p.slice(0, -1).flatMap((b, i) => {
  const a = p[i - 1] || b, c = p[i + 1], d = p[i + 2] || c;
  return Array.from({ length: k }, (_, j) => { const t = j / k; return [0, 1].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t)); });
}).concat([p.at(-1)]);

// ---- maps -----------------------------------------------------------------------
const maps = {}, wanted = JSON.parse(readFileSync(config, "utf8"));
for (const [name, m] of Object.entries(wanted)) {
  if (!KINDS[m.projection]) { console.error(`${name}: projection must be one of ${Object.keys(KINDS).join(", ")}`); process.exit(1); }
  const [w, h] = m.size || [960, 480], [lon, lat] = m.center || [0, 0], p = KINDS[m.projection]();
  if (m.projection === "conic") p.rotate([-lon, 0]).center([0, lat]).parallels([lat - 6, lat + 6]).clipAngle(80);
  else if (m.projection === "orthographic") p.rotate([-lon, -lat]).clipAngle(90);
  else if (m.projection === "azimuthal") p.rotate([-lon, -lat]);
  else p.rotate([-lon, 0]);
  p.precision(0.2).fitExtent([[0, 0], [w, h]], m.whole ? { type: "Sphere" } : { type: "MultiPoint", coordinates: m.show || Object.values(m.places) });
  const inside = ([x, y]) => x >= -40 && y >= -40 && x <= w + 40 && y <= h + 40;

  const path = geo.geoPath(p), draw = (object) => crop(rings(path, object), w, h), world = atlas(`world-atlas/countries-${m.detail || "110m"}.json`), countries = feature(world, world.objects.countries).features;
  const tol = m.tolerance || 0.45, areas = {};
  let states;
  for (const a of m.areas || []) {
    let f = countries.find((x) => x.properties.name === a);
    if (!f) { states ??= feature(atlas("us-atlas/states-10m.json"), "states").features; f = states.find((x) => x.properties.name === a); }
    if (!f) { console.error(`${name}: no country or US state called "${a}". Names are in English, e.g. "Germany"`); process.exit(1); }
    areas[a] = write(draw(f), tol * 0.7, 0.5, true);
  }
  const place = (id) => {
    const at = Array.isArray(id) ? id : m.places?.[id];
    if (!at) { console.error(`${name}: unknown place "${id}"`); process.exit(1); }
    return at;
  };
  const routes = {};
  for (const [id, stops] of Object.entries(m.routes || {})) {
    const pts = stops.map(place), px = [];
    for (let i = 0; i + 1 < pts.length; i++) { const f = geo.geoInterpolate(pts[i], pts[i + 1]), k = m.straight ? 1 : 3; for (let j = 0; j < k; j++) px.push(p(f(j / k))); }
    px.push(p(pts.at(-1)));
    routes[id] = { km: Math.round(pts.slice(1).reduce((s, q, i) => s + geo.geoDistance(pts[i], q) * 6371, 0)), points: even(curve(px), 80) };
  }
  // Detailed coasts can come out inverted, with a rectangle around everything. Places are on land: they tell which side is which.
  let land = draw(feature(world, world.objects.land));
  const isIn = ([x, y], list) => list.reduce((c, r) => c + r.filter(([ax, ay], i) => { const [bx, by] = r[(i + 1) % r.length]; return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax; }).length, 0) % 2 === 1;
  const towns = Object.values(m.places || {}).map((q) => p(q)).filter(inside);
  if (towns.length > 1 && towns.filter((q) => isIn(q, land)).length < towns.length / 2) land = land.filter((r) => area(r) < 0.97 * (w + 16) * (h + 16));
  const sphere = m.projection === "orthographic" ? { r: round(p.scale()), x: round(p.translate()[0]), y: round(p.translate()[1]) } : null;
  maps[name] = {
    w, h, sphere,
    land: write(land, tol, 1.5, true),
    borders: m.borders === false ? "" : write(draw(mesh(world, world.objects.countries, (a, b) => a !== b)), tol, 0, false),
    grid: write(draw(geo.geoGraticule().step(m.grid || [10, 10])()), 0.5, 0, false),
    areas,
    at: Object.fromEntries(Object.entries(m.places || {}).map(([id, q]) => [id, p(q).map(round)])),
    lonlat: m.places || {},
    sites: Object.fromEntries(Object.entries(m.sites || {}).map(([id, list]) => [id, list.map((q) => [...p(q).map(round), ...q]).filter(inside)])),          // x, y, lon, lat
    routes,
  };
  const size = JSON.stringify(maps[name]).length;
  console.log(`${name}: ${w}x${h}, ${Math.round(size / 1024)} KB, ${Object.keys(maps[name].at).length} places, ${Object.keys(routes).length} routes`);
}
writeFileSync(out, `// Built by make_map.mjs from ${config.split("/").pop()}: change that file and build again.\n// Coastlines and borders: Natural Earth (public domain), through world-atlas and us-atlas.\nexport const MAPS = ${JSON.stringify(maps)};\n`);
