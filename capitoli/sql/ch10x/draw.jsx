// Tessere e posti vuoti dalla teoria del 10; tabelle, bici e negozi dagli esercizi dell'8. Di nuovo: le tre tessere dei gruppi e la griglia dei negozi
import { C } from "base";
import { Blank, DEFS as Theory, Duo } from "../ch10/draw.jsx";
import * as E from "../ch8x/draw.jsx";
export { Blank, Duo };
export const Store = E.Store, Bike = E.Bike, Receipt = E.Receipt, Table = E.Table, tableW = E.tableW;
export const DEFS = () => <><Theory /><E.DEFS /></>;

// ---- le tessere dei gruppi: 168 per 92, senza testo ----------------------------------------------------------------------------------------------
const Bar = ({ x, y, tone, off }) => <g opacity={off ? 0.28 : 1}><rect x={x + 2} y={y + 3} width={54} height={18} rx={3} fill="#000" opacity={0.4} /><rect x={x} y={y} width={54} height={18} rx={3} fill="#f8f5ec" stroke={off ? C.bad : "none"} strokeDasharray="4 3" /><rect x={x + 6} y={y + 5} width={42} height={8} rx={2} fill={tone} /></g>;
const Gap = ({ x, y }) => <rect x={x} y={y} width={54} height={18} rx={3} fill="#10161d" stroke={C.cache} strokeWidth={1.8} strokeDasharray="4 3" />;
const wire = (d, k) => <path key={k} d={d} stroke="#aab4c1" strokeWidth={2} fill="none" />;
const Y = [8, 37, 66];
export const PairsOnly = () => <g>{[0, 2].map((i) => wire(`M66 ${Y[i] + 9}h36`, i))}{Y.map((y, i) => <Bar key={i} x={12} y={y} tone={C.client} off={i === 1} />)}{[0, 2].map((i) => <Bar key={i} x={102} y={Y[i]} tone={C.cache} />)}</g>;
export const OneWhole = () => <g>{Y.map((y, i) => wire(`M66 ${y + 9}h36`, i))}{Y.map((y, i) => <Bar key={i} x={12} y={y} tone={C.client} />)}{[0, 2].map((i) => <Bar key={i} x={102} y={Y[i]} tone={C.cache} />)}<Gap x={102} y={Y[1]} /></g>;
export const AllAll = () => <g>{Y.flatMap((a, i) => Y.map((b, j) => wire(`M66 ${a + 9}L102 ${b + 9}`, `${i}${j}`)))}{Y.map((y, i) => <g key={i}><Bar x={12} y={y} tone={C.client} /><Bar x={102} y={y} tone={C.cache} /></g>)}</g>;

export const GALLERY = {
  ...Object.fromEntries([["PairsOnly", <PairsOnly />], ["OneWhole", <OneWhole />], ["AllAll", <AllAll />]].map(([n, el]) => [n, [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}>{el}</g>]])),
};
