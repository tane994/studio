// Le cose dalla teoria dell'11 (pallottoliere); tabelle, bici e negozi dagli esercizi dell'8. Di nuovo: le tre tessere dei gruppi e il cartellino del prezzo
import { C } from "base";
import { Abacus, Blank, DEFS as Theory } from "../ch11/draw.jsx";
import * as E from "../ch8x/draw.jsx";
export { Abacus, Blank };
export const Store = E.Store, Bike = E.Bike, Table = E.Table, tableW = E.tableW;
export const DEFS = () => <><Theory /><E.DEFS /></>;
// Il cartellino appeso alla bici. (x, y) è il centro in alto
export const PriceTag = ({ x, y, w = 92, text, tone = C.client }) => <g><path d={`M${x} ${y - 12}v14`} stroke="#c3ccd6" strokeWidth={1.6} /><path d={`M${x - w / 2 + 2} ${y + 12}l9 -10h${w - 18}l9 10v20h${-w}z`} fill="#000" opacity={0.4} transform="translate(0 3)" /><path d={`M${x - w / 2} ${y + 10}l9 -10h${w - 18}l9 10v20h${-w}z`} fill="#fffaf0" stroke={tone} strokeWidth={2} /><circle cx={x} cy={y + 5} r={2.4} fill="#131a22" /><text x={x} y={y + 24} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1b2028">{text}</text></g>;

// ---- le tessere dei gruppi: 168 per 92, senza testo ----------------------------------------------------------------------------------------------
const Bar = ({ x, y, w = 54, tone, off }) => <g opacity={off ? 0.26 : 1}><rect x={x + 2} y={y + 3} width={w} height={18} rx={3} fill="#000" opacity={0.4} /><rect x={x} y={y} width={w} height={18} rx={3} fill="#f8f5ec" stroke={off ? C.bad : "none"} strokeDasharray="4 3" /><rect x={x + 6} y={y + 5} width={w - 12} height={8} rx={2} fill={tone} /></g>;
const Go = () => <path d="M76 46h16m-6 -6l6 6l-6 6" stroke="#aab4c1" strokeWidth={3} fill="none" />;
const Y = [8, 37, 66];
export const Drop = () => <g>{Y.map((y, i) => <Bar key={i} x={12} y={y} tone={C.client} off={i === 1} />)}<Go />{[0, 2].map((i) => <Bar key={i} x={102} y={Y[i]} tone={C.client} />)}</g>;
export const Label3 = () => <g>{Y.map((y, i) => <Bar key={i} x={8} y={y} tone={C.client} />)}<path d="M70 46h12m-5 -5l5 5l-5 5" stroke="#aab4c1" strokeWidth={3} fill="none" />{Y.map((y, i) => <g key={i}><Bar x={90} y={y} w={40} tone={C.client} /><Bar x={132} y={y} w={30} tone={[C.ok, C.cache, C.ok][i]} /></g>)}</g>;
export const Squeeze = () => <g>{Y.map((y, i) => <Bar key={i} x={8} y={y} tone={C.client} />)}<path d="M70 46h12m-5 -5l5 5l-5 5" stroke="#aab4c1" strokeWidth={3} fill="none" />{[C.ok, C.cache, C.server].map((t, i) => <Bar key={t} x={88 + i * 26} y={37} w={24} tone={t} />)}</g>;

export const GALLERY = {
  PriceTag: [140, 70, (x) => <PriceTag x={x} y={20} text="35.00" />],
  ...Object.fromEntries([["Drop", <Drop />], ["Label3", <Label3 />], ["Squeeze", <Squeeze />]].map(([n, el]) => [n, [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}>{el}</g>]])),
};
