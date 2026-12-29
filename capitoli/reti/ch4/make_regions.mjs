// Aggiunge a maps.js le zone dei cinque registri regionali (RIR), unendo i Paesi di Natural Earth.
// Uso, dopo make_map.mjs: node ch4/make_regions.mjs ch4/maps.json ch4/maps.js
// Le zone seguono gli elenchi dei registri; territori minori e isole piccole a questa scala non si vedono.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoCentroid, geoEqualEarth, geoPath } from "d3-geo";
import { feature, merge } from "topojson-client";
const need = createRequire(import.meta.url), world = JSON.parse(readFileSync(need.resolve("world-atlas/countries-110m.json"))), all = world.objects.countries.geometries;
const RIR = {
  arin: ["United States of America", "Canada", "Bahamas", "Jamaica", "Puerto Rico"],
  lacnic: ["Mexico", "Guatemala", "Belize", "Honduras", "El Salvador", "Nicaragua", "Costa Rica", "Panama", "Cuba", "Haiti", "Dominican Rep.", "Trinidad and Tobago", "Colombia", "Venezuela", "Guyana", "Suriname", "Ecuador", "Peru", "Bolivia", "Brazil", "Paraguay", "Uruguay", "Argentina", "Chile", "Falkland Is."],
  afrinic: ["Algeria", "Angola", "Benin", "Botswana", "Burkina Faso", "Burundi", "Cameroon", "Central African Rep.", "Chad", "Congo", "Côte d'Ivoire", "Dem. Rep. Congo", "Djibouti", "Egypt", "Eq. Guinea", "Eritrea", "eSwatini", "Ethiopia", "Gabon", "Gambia", "Ghana", "Guinea", "Guinea-Bissau", "Kenya", "Lesotho", "Liberia", "Libya", "Madagascar", "Malawi", "Mali", "Mauritania", "Morocco", "Mozambique", "Namibia", "Niger", "Nigeria", "Rwanda", "S. Sudan", "Senegal", "Sierra Leone", "Somalia", "Somaliland", "South Africa", "Sudan", "Tanzania", "Togo", "Tunisia", "Uganda", "W. Sahara", "Zambia", "Zimbabwe"],
  apnic: ["Afghanistan", "Pakistan", "India", "Nepal", "Bhutan", "Bangladesh", "Sri Lanka", "Myanmar", "Thailand", "Laos", "Cambodia", "Vietnam", "Malaysia", "Indonesia", "Timor-Leste", "Philippines", "China", "Mongolia", "North Korea", "South Korea", "Japan", "Taiwan", "Brunei", "Papua New Guinea", "Australia", "New Zealand", "Fiji", "Solomon Is.", "Vanuatu", "New Caledonia", "Fr. S. Antarctic Lands"],
};
const named = new Set(Object.values(RIR).flat()), names = all.map((g) => g.properties.name), unknown = [...named].filter((x) => !names.includes(x));
if (unknown.length) throw new Error("nomi che non ci sono: " + unknown.join(", "));
RIR.ripe = names.filter((x) => !named.has(x) && x !== "Antarctica");
console.log("RIPE NCC:", RIR.ripe.join(", "));
const [config, out] = process.argv.slice(2), m = JSON.parse(readFileSync(config)).mondo, [w, h] = m.size;
const p = geoEqualEarth().rotate([-m.center[0], 0]).precision(0.2).fitExtent([[0, 0], [w, h]], { type: "MultiPoint", coordinates: m.show }), path = geoPath(p).digits(1);
const src = readFileSync(out, "utf8"), i = src.indexOf("{", src.indexOf("MAPS")), maps = JSON.parse(src.slice(i).replace(/;\s*$/, ""));
// Natural Earth disegna la Guyana francese insieme alla Francia, ma i suoi indirizzi li dà LACNIC
const guiana = (poly) => { const [x, y] = geoCentroid({ type: "Polygon", coordinates: poly }); return x > -60 && x < -45 && y > 0 && y < 8; }, only = (list) => merge(world, all.filter((x) => list.includes(x.properties.name)));
const moved = only(RIR.ripe).coordinates.filter(guiana);
for (const [id, list] of Object.entries(RIR)) {
  const g = only(list);
  g.coordinates = id === "ripe" ? g.coordinates.filter((poly) => !guiana(poly)) : id === "lacnic" ? [...g.coordinates, ...moved] : g.coordinates;
  g.coordinates = g.coordinates.filter((poly) => path.area({ type: "Polygon", coordinates: poly }) > 3).map((poly) => [poly[0]]);
  maps.mondo.areas[id] = path(g);
}
writeFileSync(out, src.slice(0, i) + JSON.stringify(maps) + ";\n");
console.log(Object.entries(maps.mondo.areas).map(([k, v]) => `${k} ${v.length}`).join(", "));
