// Da una città all'altra come fanno i cavi: fra Asia o Oceania e America si passa dalla California
import { legs } from "kit";
import { MAPS } from "./maps.js";
const PACIFIC = ["tokyo", "seul", "sydney", "auckland"], AMERICA = ["newyork", "ashburn", "chicago", "dallas", "miami", "seattle"];
export function arcs(at, from, to) {
  const crosses = (PACIFIC.includes(from) && AMERICA.includes(to)) || (AMERICA.includes(from) && PACIFIC.includes(to));
  return legs(MAPS.world, at, crosses ? [from, "losangeles", to] : [from, to]);
}
