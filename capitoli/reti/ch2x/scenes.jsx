// Le figure della prima pagina, e i conti citati nei testi
import { C } from "base";
import { Glow, Label, Laptop, Phone, Rack, Scene, WebPage } from "kit";
import { Person } from "objects";
import { APP, HOME, asksFor, hitFor, mean, stopsAt, total } from "./models.js";

function Palco() {
  return (
    <Scene h={(w) => (w < 620 ? 250 : 272)} label="Un palco con le luci accese, il pubblico davanti, e di fianco il server che vende i biglietti">
      {(w, n, H) => { const G = H - 34, px = n ? w * 0.36 : w * 0.34, pw = n ? w * 0.6 : 360, top = G - 178; return (
        <>
          <rect x={-10} y={G} width={w + 20} height={44} fill="url(#k-floor)" />
          {[[-0.32, C.client], [0, C.server], [0.32, C.cache]].map(([f, hue], i) => <g key={i}><path d={`M${px + pw * f - 7} ${top + 14}L${px + pw * f * 0.6 - 46} ${G - 26}H${px + pw * f * 0.6 + 46}L${px + pw * f + 7} ${top + 14}z`} fill={hue} opacity={0.17} /><Glow x={px + pw * f} y={top + 14} r={26} color={hue} /></g>)}
          <rect x={px - pw / 2} y={top} width={pw} height={9} rx={2} fill="url(#k-alu)" stroke="#59636f" />{[-1, 1].map((s) => <rect key={s} x={px + (s * pw) / 2 - 4} y={top} width={8} height={G - top} rx={2} fill="url(#k-alu)" stroke="#59636f" />)}{[-0.32, 0, 0.32].map((f) => <rect key={f} x={px + pw * f - 8} y={top + 7} width={16} height={11} rx={3} fill="#2b323c" stroke="#8b949e" />)}
          <Person x={px} y={G - 26} h={92} shirt="#7a4a9e" armL={26} armR={62} /><rect x={px + 27} y={G - 96} width={3} height={70} fill="#8b949e" /><circle cx={px + 28} cy={G - 98} r={5} fill="#2b323c" stroke="#c9d1d9" />
          <rect x={px - pw / 2 + 6} y={G - 27} width={pw - 12} height={27} rx={2} fill="url(#o-woodSide)" stroke="#3b2410" /><rect x={px - pw / 2 + 6} y={G - 27} width={pw - 12} height={5} fill="url(#o-wood)" />
          {Array.from({ length: n ? 6 : 9 }, (_, i) => { const x = px - pw / 2 + 24 + (i * (pw - 48)) / (n ? 5 : 8); return <g key={i} fill="#0a0e14" stroke="#2b3440"><path d={`M${x - 14} ${H}q0 -24 14 -24t14 24z`} /><circle cx={x} cy={H - 31} r={8} /></g>; })}
          {!n && <><Laptop x={w * 0.69} y={G} w={128} color={C.client}>{(a, b) => <WebPage w={a} h={b} />}</Laptop><Label x={w * 0.69} y={G + 24}>chi compra</Label></>}
          <Rack x={n ? w * 0.85 : w * 0.89} y={G} h={n ? 116 : 146} color={C.server} /><Label x={n ? w * 0.85 : w * 0.89} y={G + 24}>palco.example</Label>
        </>); }}
    </Scene>
  );
}
export const SCENES = { palco: Palco };
export const CHECKS = [
  { name: "cascata", got: () => [total(HOME, "uno", 100), total(HOME, "h2", 100), total(HOME, "h2", 50), total(APP, "h2", 60)].join(), want: "2000,400,200,300" },
  { name: "scorta a 4 Mbps", got: () => Math.round(stopsAt({ stock: 30, band: 0.5 }, 4)), want: 34 },
  { name: "metro", got: () => [5, 3, 1.4].map((r) => Math.round(stopsAt({ stock: 12, band: 1 }, r))).join(), want: "15,18,42" },
  { name: "cache", got: () => [Math.round(hitFor({ asks: 25, mbit: 1, link: 20, goal: 0.7 })), mean(0.44).toFixed(1), Math.round(asksFor({ mbit: 1, link: 20, goal: 0.7 }, 0.5))].join(), want: "44,1.1,28" },
];
