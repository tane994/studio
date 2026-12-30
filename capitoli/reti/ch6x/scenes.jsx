// La figura della prima pagina, e i conti citati nei testi
import { C } from "base";
import { Cable, Glow, Label, Rack, Scene } from "kit";
import { burst, carried, copies, copyTime, learn, share, sum, waves } from "./models.js";
import { FEED, HASH, HASH2, HOME, OLD, TALK, TALK2, VISIT } from "./c.jsx";

function Teatro() {
  return (
    <Scene h={(w) => (w < 620 ? 250 : 280)} label="La facciata di un teatro illuminato, e una fila di armadi di server in un data center">
      {(w, n, H) => {
        const G = H - 46, k = n ? 0.66 : 1, tx = w * (n ? 0.29 : 0.27), W = 230 * k, h = 118 * k, dx = w * (n ? 0.78 : 0.77), D = 210 * (n ? 0.62 : 1);
        return (
          <>
            <rect x={-10} y={G} width={w + 20} height={60} fill="url(#k-floor)" />
            <Glow x={tx} y={G - 40} r={150 * k} color={C.cache} opacity={0.35} /><rect x={tx - W / 2} y={G - h} width={W} height={h} fill="#cdbb97" /><rect x={tx - W / 2} y={G - h} width={W} height={h} fill="#1a120844" />
            <path d={`M${tx - W / 2 - 10 * k} ${G - h}L${tx} ${G - h - 46 * k}L${tx + W / 2 + 10 * k} ${G - h}z`} fill="#e2d3b0" stroke="#7a6a48" strokeWidth={2} /><circle cx={tx} cy={G - h - 17 * k} r={10 * k} fill="#b91c1c" stroke="#7a6a48" />
            <rect x={tx - W / 2 - 6 * k} y={G - h} width={W + 12 * k} height={24 * k} fill="#7f1d1d" /><text x={tx} y={G - h + 17 * k} textAnchor="middle" fontSize={n ? 13 : 17} fontWeight={700} fill="#fde68a">AURORA</text>
            {[-0.4, -0.2, 0.2, 0.4].map((f) => <g key={f}><rect x={tx + W * f - 8 * k} y={G - h + 28 * k} width={16 * k} height={h - 28 * k} fill="#efe3c6" stroke="#8a7850" /><rect x={tx + W * f - 11 * k} y={G - 7 * k} width={22 * k} height={7 * k} fill="#d9c9a3" /></g>)}
            {[-0.3, 0, 0.3].map((f, i) => <g key={f}><rect x={tx + W * f - (i === 1 ? 26 : 12) * k} y={G - 62 * k} width={(i === 1 ? 52 : 24) * k} height={62 * k} fill="#fde68a" /><path d={`M${tx + W * f - (i === 1 ? 26 : 12) * k} ${G - 62 * k}h${(i === 1 ? 20 : 9) * k}q${-3 * k} ${34 * k} ${-(i === 1 ? 20 : 9) * k} ${50 * k}zM${tx + W * f + (i === 1 ? 26 : 12) * k} ${G - 62 * k}h${-(i === 1 ? 20 : 9) * k}q${3 * k} ${34 * k} ${(i === 1 ? 20 : 9) * k} ${50 * k}z`} fill="#b91c1c" /></g>)}
            <rect x={dx - D / 2} y={G - 142 * k} width={D} height={142 * k} fill="#141c27" stroke="#33415566" strokeWidth={2} /><rect x={dx - D / 2} y={G - 142 * k} width={D} height={8 * k} fill="#33475c" />
            {(n ? [-0.28, 0.02, 0.32] : [-0.34, -0.11, 0.12, 0.35]).map((f, i) => <Rack key={f} x={dx + D * f} y={G} h={n ? 72 : 108} color={C.server} seed={i + 2} />)}
            <Cable points={[[tx, G + 18], [dx, G + 18]]} w={4} lit /><path d={`M${tx} ${G}v18M${dx} ${G}v18`} stroke="#39434f" strokeWidth={4} /><Label x={tx} y={H - 6}>le casse, in piazza</Label><Label x={dx} y={H - 6}>il sito, nel data center</Label>
          </>
        );
      }}
    </Scene>
  );
}
export const SCENES = { teatro: Teatro };
export const CHECKS = [
  { name: "lo switch", got: () => [learn(5, TALK).map((f) => f.outs.length), copies(5, TALK), learn(4, TALK2).map((f) => f.outs.length), copies(4, TALK2)].join("|"), want: "4,1,1,4,1|11|3,1,1,3,1|9" },
  { name: "il cavo diviso", got: () => [share(100, 25, 10), copyTime(100, 4), share(100, 25, 25), share(100, 7, 10), copyTime(100, 10), share(40, 16, 10), share(40, 8, 10)].join(), want: "4,200,4,10,80,2.5,5" },
  { name: "le strade", got: () => [Math.round(share(100, 3, 40)), carried(HASH, 40), share(25, 4, 10), carried(HASH2, 10)].join(), want: "33,180,6.25,45" },
  { name: "trenta pezzi", got: () => [burst(HOME).fit, burst(HOME).lost, burst(HOME).all.toFixed(1), waves(HOME, 2).toFixed(2), burst(FEED).lost].join(), want: "20,10,200.3,0.68,24" },
  { name: "il clic", got: () => [sum(VISIT), sum({ ...VISIT, warm: true }), sum({ ...VISIT, rtt: 10 }), sum(OLD), sum({ ...OLD, server: 50 }), sum({ ...OLD, rtt: 4 }), sum({ ...OLD, server: 50, warm: true }), sum({ ...OLD, rtt: 4, warm: true })].join(), want: "280,110,70,190,140,118,90,104" },
];
