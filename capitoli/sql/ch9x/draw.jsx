// Modulo, foglietto, cavalletti e bambole vengono dalla teoria del 9; tabelle, bici, negozi e scontrini dagli esercizi dell'8. Di nuovo: le tessere di «una risposta per tutti» e «una per riga»
import { C } from "base";
import { DEFS as Theory, Note, Trestle } from "../ch9/draw.jsx";
import * as E from "../ch8x/draw.jsx";
export { Note, Trestle };
export const Store = E.Store, Bike = E.Bike, Receipt = E.Receipt, Table = E.Table, tableW = E.tableW;
export const DEFS = () => <><Theory /><E.DEFS /></>;

// ---- le tessere dei gruppi: 168 per 92, senza testo ----------------------------------------------------------------------------------------------
const Rows = ({ x, y, n = 4, tone = () => C.client }) => <g><rect x={x + 2} y={y + 3} width={58} height={n * 19 + 8} rx={3} fill="#000" opacity={0.4} /><rect x={x} y={y} width={58} height={n * 19 + 8} rx={3} fill="#f8f5ec" />{Array.from({ length: n }, (_, i) => <rect key={i} x={x + 6} y={y + 7 + i * 19} width={46} height={11} rx={2} fill={tone(i)} opacity={0.85} />)}</g>;
const Slip = ({ x, y, w = 36, h = 26 }) => <g><rect x={x + 2} y={y + 3} width={w} height={h} fill="#000" opacity={0.4} /><path d={`M${x} ${y}h${w}v${h - 7}l-7 7h${7 - w}z`} fill="url(#q-note)" stroke="#a88512" /><rect x={x + 7} y={y + h / 2 - 3} width={w - 16} height={4.5} rx={2} fill="#7a5f0c" opacity={0.7} /></g>;
const wire = (d) => <path d={d} stroke="#aab4c1" strokeWidth={2} fill="none" />;
export const OneForAll = () => <g>{[0, 1, 2, 3].map((i) => <g key={i}>{wire(`M58 46C76 46 76 ${17 + i * 19} 92 ${17 + i * 19}`)}</g>)}<Slip x={14} y={31} w={46} h={31} /><Rows x={92} y={4} /></g>;
export const OnePerRow = () => <g>{[0, 1, 2, 3].map((i) => <g key={i}>{wire(`M58 ${17 + i * 19}h34`)}<Slip x={24} y={8 + i * 19} w={34} h={16} /></g>)}<Rows x={92} y={4} tone={(i) => [C.client, C.cache, C.ok, C.server][i]} /></g>;
export const NoneAtAll = () => <Rows x={55} y={4} tone={(i) => (i % 2 ? "#aab4c1" : C.client)} />;

export const GALLERY = {
  ...Object.fromEntries([["OneForAll", <OneForAll />], ["OnePerRow", <OnePerRow />], ["NoneAtAll", <NoneAtAll />]].map(([n, el]) => [n, [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}>{el}</g>]])),
};
