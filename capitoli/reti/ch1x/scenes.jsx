// La figura della prima pagina, e i conti citati nei testi
import { C } from "base";
import { Glow, Label, Rack, Router, Scene, Cable } from "kit";
import { Person } from "objects";
import { arrive, copy, empty, fewest, longest, mouth, peak, wait } from "./models.js";

function Molo() {
  return (
    <Scene h={(w) => (w < 620 ? 250 : 270)} label="Un faro sul mare con un microfono, un router a metà strada, e lo studio di una radio">
      {(w, n, H) => { const G = H - 40, lx = n ? w * 0.17 : w * 0.15, sx = n ? w * 0.78 : w * 0.74; return (
        <>
          <rect x={-10} y={G} width={w + 20} height={50} fill="url(#k-floor)" /><path d={`M-10 ${G - 6}q30 -10 60 0t60 0t60 0V${H + 6}H-10z`} fill="#123a5c" opacity={n ? 0.75 : 0.9} />
          <Glow x={lx} y={G - 158} r={54} color={C.cache} /><path d={`M${lx + 9} ${G - 162}L${w * 0.52} ${G - 206}V${G - 126}z`} fill="#fde68a" opacity={0.09} />
          <path d={`M${lx - 34} ${G}q34 -26 68 0z`} fill="#4b5563" stroke="#1f2937" /><path d={`M${lx - 18} ${G - 11}L${lx - 11} ${G - 146}H${lx + 11}L${lx + 18} ${G - 11}z`} fill="#e7e2d8" stroke="#7d8590" />
          {[[0.2, 0.36], [0.56, 0.72]].map(([a, b]) => { const y = (f) => G - 11 - 135 * f, r = (f) => 18 - 7 * f; return <path key={a} d={`M${lx - r(a)} ${y(a)}L${lx - r(b)} ${y(b)}H${lx + r(b)}L${lx + r(a)} ${y(a)}z`} fill="#b3372f" />; })}
          <rect x={lx - 15} y={G - 151} width={30} height={5} fill="#2b323c" /><rect x={lx - 9} y={G - 169} width={18} height={18} fill="#fde68a" stroke="#59636f" /><path d={`M${lx - 13} ${G - 169}L${lx} ${G - 183}L${lx + 13} ${G - 169}z`} fill="#b3372f" stroke="#59636f" />
          <Cable points={[[lx + 26, G + 14], [sx + (n ? 40 : 110), G + 14]]} w={5} lit />{(n ? [0.45] : [0.34, 0.5]).map((f, i) => <Router key={f} x={w * f} y={G} h={n ? 52 : 62} seed={i + 2} />)}
          {!n && <><rect x={sx - 62} y={G - 70} width={124} height={70} rx={3} fill="url(#o-woodSide)" stroke="#3b2410" /><rect x={sx - 70} y={G - 76} width={140} height={9} rx={2} fill="url(#o-wood)" /><Person x={sx} y={G - 72} h={96} half shirt="#2f6f8f" /><path d={`M${sx + 52} ${G - 76}V${G - 116}L${sx + 26} ${G - 128}`} stroke="#8b949e" strokeWidth={3} fill="none" /><rect x={sx + 12} y={G - 136} width={20} height={11} rx={5} fill="#2b323c" stroke="#c9d1d9" /></>}
          <Rack x={n ? sx : w * 0.93} y={G} h={n ? 110 : 130} color={C.server} /><Label x={n ? sx : w * 0.84} y={G + 33}>lo studio</Label><Label x={lx} y={G + 33}>il faro</Label>
        </>); }}
    </Scene>
  );
}
export const SCENES = { molo: Molo };
const ROAD = [{ mbps: 10, km: 40 }, { mbps: 1000, km: 800 }, { mbps: 20, km: 20 }], RUSH = { rush: 400, until: 240, calm: 250, out: 300 }, NIGHT = { mbit: 180000, server: 1000, shared: 200, far: 500, parts: [{ s: 600, n: 1 }, { n: 4 }] };
export const CHECKS = [
  { name: "dal faro", got: () => arrive(ROAD).toFixed(2), want: "6.11" },
  { name: "la fila delle nove", got: () => [peak(RUSH), longest(RUSH), empty(RUSH) / 60].join(), want: "24000,80,8" },
  { name: "la fila con 350 al secondo", got: () => { const c = { ...RUSH, out: 350 }; return [peak(c), empty(c) / 60].join(); }, want: "12000,2" },
  { name: "le macchine", got: () => [wait(0.9).toFixed(1), fewest(3.6, 2), fewest(6.4, 1), wait(0.8).toFixed(1)].join(), want: "4.5,5,10,2.0" },
  { name: "Buenos Aires", got: () => mouth({ km: 11000, speed: 200, queue: 20 }, 20), want: 95 },
  { name: "la copia", got: () => [copy(NIGHT).total / 60, copy(NIGHT).mean, copy({ ...NIGHT, shared: 400 }).total / 60].join(), want: "30,100,7.5" },
];
