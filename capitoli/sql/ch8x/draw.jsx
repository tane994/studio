// Bici e negozi vengono dagli esercizi dei capitoli 3 e 5, scontrini dal 6, caselle e tavola dalla teoria dell'8. Di nuovo: la tabella con le righe colorate per gruppo, e le tessere delle tre clausole
import { memo } from "react";
import { C } from "base";
import { Shadow } from "kit";
import { mono } from "objects";
import { DEFS as Theory, Heap, Slot, Strainer } from "../ch8/draw.jsx";
import * as S from "../ch5x/draw.jsx";
import * as R from "../ch6x/draw.jsx";
export const Store = S.Store, Bike = S.Bike, Receipt = R.Receipt;
export const DEFS = () => <><Theory /><R.DEFS /></>;

// Una tabella di carta. tint(i): il colore della riga, o niente. (x, y) in alto a sinistra
export const tableW = (cols) => cols.reduce((s, c) => s + c[1] * 7.9 + 17, 0) + 8;
export const Table = memo(function Table({ x, y, title, tone, cols, rows, tint = () => null }) {
  const w = tableW(cols), rh = 24, h = 54 + rows.length * rh, X = cols.map((_, i) => x + 4 + cols.slice(0, i).reduce((s, c) => s + c[1] * 7.9 + 17, 0));
  return (
    <g>
      <Shadow x={x + w / 2} y={y + h + 3} w={w} /><rect x={x} y={y} width={w} height={h} rx={4} fill="#f8f5ec" stroke="#8f8873" /><path d={`M${x} ${y + 4}a4 4 0 0 1 4 -4h${w - 8}a4 4 0 0 1 4 4v20h${-w}z`} fill={tone} /><text x={x + w / 2} y={y + 17} textAnchor="middle" fontSize={13.5} fontWeight={700} fill="#10151c">{title}</text>
      {cols.map(([n], i) => <text key={n} x={X[i] + 8} y={y + 42} fontSize={13} fontWeight={700} fill="#47515d" style={mono}>{n}</text>)}
      {rows.map((r, i) => { const c = tint(i), Y = y + 50 + i * rh; return <g key={i}>{c && <><rect x={x + 3} y={Y + 1} width={w - 6} height={rh - 2} rx={3} fill={c} fillOpacity={0.34} /><rect x={x + 3} y={Y + 1} width={4} height={rh - 2} fill={c} /></>}{r.map((v, j) => <text key={j} x={X[j] + 8} y={Y + 16.6} fontSize={13} fill={v === null ? "#8b6b1c" : "#1b2028"} fontStyle={v === null ? "italic" : undefined} style={mono}>{v === null ? "null" : v}</text>)}<path d={`M${x + 8} ${Y + rh}h${w - 16}`} stroke="#ddd6c3" /></g>; })}
    </g>
  );
});

// ---- le tessere dei gruppi: 168 per 92, senza testo ----------------------------------------------------------------------------------------------
const Paper = ({ x, y, n = 5, off = () => false }) => <g><rect x={x + 2} y={y + 3} width={54} height={n * 12 + 10} rx={3} fill="#000" opacity={0.4} /><rect x={x} y={y} width={54} height={n * 12 + 10} rx={3} fill="#f8f5ec" />{Array.from({ length: n }, (_, i) => <rect key={i} x={x + 6} y={y + 7 + i * 12} width={42} height={7} rx={2} fill={off(i) ? C.bad : C.client} opacity={off(i) ? 0.35 : 0.85} />)}</g>;
const Arrow = ({ x, y }) => <path d={`M${x} ${y}h16m-6 -6l6 6l-6 6`} stroke="#aab4c1" strokeWidth={3} fill="none" />;
const Boxes = ({ x, y, off }) => <g>{[C.client, C.cache].map((t, i) => <g key={i} transform={`translate(${x} ${y + i * 42}) scale(.62)`} opacity={off === i ? 0.4 : 1}><Slot x={0} y={8} w={94} h={42} name={i ? "B" : "A"} tone={t}><Heap x={18} y={26} n={i ? 2 : 4} per={4} s={15} color={t} /></Slot></g>)}</g>;
export const AtWhere = () => <g><Paper x={8} y={11} off={(i) => i % 2} /><Strainer x={88} y={46} s={0.95} /><Paper x={112} y={23} n={3} /></g>;
export const AtGroup = () => <g><Paper x={14} y={11} /><Arrow x={76} y={46} /><Boxes x={100} y={6} /></g>;
export const AtHaving = () => <g><Boxes x={8} y={6} off={1} /><Strainer x={92} y={46} s={0.95} /><g transform="translate(112 27) scale(.56)"><Slot x={0} y={8} w={94} h={42} name="A" tone={C.client}><Heap x={18} y={26} n={4} per={4} s={15} color={C.client} /></Slot></g></g>;

export const GALLERY = {
  Table: [330, 170, (x) => <Table x={x - 120} y={12} title="rental" tone="#f59e0b" cols={[["rental_id", 9], ["shop_id", 7], ["paid", 6]]} rows={[["1", "1", "70.00"], ["2", "1", null], ["3", "2", "20.00"]]} tint={(i) => (i < 2 ? C.client : C.cache)} />],
  Receipt: [200, 100, (x) => <Receipt x={x - 29} y={16} day="4 lug" text="25" tone={C.ok} />],
  Store: [220, 150, (x, y) => <Store x={x} y={y} name="Lecco" />],
  Bike: [200, 120, (x, y) => <Bike x={x} y={y} kind="ebike" />],
  ...Object.fromEntries([["AtWhere", <AtWhere />], ["AtGroup", <AtGroup />], ["AtHaving", <AtHaving />]].map(([n, el]) => [n, [190, 120, (x) => <g transform={`translate(${x - 84} 10)`}>{el}</g>]])),
};
