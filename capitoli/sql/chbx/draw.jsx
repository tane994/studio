// Le cose dalla teoria dell'appendice; la tabella dagli esercizi dell'8. Di nuovo: le tre tessere dei gruppi
import { C } from "base";
import { Ranking, Register, Rope, Stack, DEFS as Theory, boardH, regH } from "../chb/draw.jsx";
import * as E from "../ch8x/draw.jsx";
export { Ranking, Register, Rope, Stack, boardH, regH };
export const Table = E.Table, tableW = E.tableW;
export const DEFS = () => <><Theory /><E.DEFS /></>;
// ---- le tessere dei gruppi: 168 per 92, senza testo ----------------------------------------------------------------------------------------------
const Bar = ({ x, y, w = 54, tone, off }) => <g opacity={off ? 0.26 : 1}><rect x={x + 2} y={y + 3} width={w} height={16} rx={3} fill="#000" opacity={0.4} /><rect x={x} y={y} width={w} height={16} rx={3} fill="#f8f5ec" /><rect x={x + 5} y={y + 4} width={w - 10} height={8} rx={2} fill={tone} /></g>;
export const Best = () => <g>{[72, 54, 36, 20].map((w, i) => <Bar key={w} x={36} y={6 + i * 22} w={w} tone={C.cache} off={i > 1} />)}<path d="M26 47h108" stroke={C.cache} strokeWidth={2.4} strokeDasharray="6 4" /></g>;
export const Pick = () => <g>{[0, 1, 2, 3].map((i) => <Bar key={i} x={52} y={6 + i * 22} w={64} tone={C.client} off={i === 0 || i === 2} />)}</g>;
export const Merge = () => <g>{[0, 1, 2].map((i) => <Bar key={i} x={88} y={12 + i * 24} w={64} tone={i === 1 ? C.cache : C.server} />)}<Bar x={8} y={36} w={48} tone={C.ok} /><path d="M60 44h18m-6 -6l6 6l-6 6" stroke="#aab4c1" strokeWidth={3} fill="none" /></g>;
export const GALLERY = Object.fromEntries([["Best", <Best />], ["Pick", <Pick />], ["Merge", <Merge />]].map(([n, el]) => [n, [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}>{el}</g>]]));
