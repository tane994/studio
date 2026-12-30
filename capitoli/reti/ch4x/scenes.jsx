// La figura della prima pagina, e i conti citati nei testi
import { C } from "base";
import { Cable, Glow, HomeRouter, Label, Rack, Scene } from "kit";
import { faces, inside, isles, pick, ring, road } from "./models.js";
import { CLOUD, FARM, HILL, LAKE, NET, ROWS } from "./c.jsx";
import { CLINIC, FAIR, lent } from "./ready.jsx";

const Tent = ({ x, y, k, tone, lit }) => <g>{lit && <Glow x={x} y={y - 12 * k} r={38 * k} color={C.cache} opacity={0.5} />}<path d={`M${x - 34 * k} ${y}L${x} ${y - 44 * k}L${x + 34 * k} ${y}z`} fill={tone} stroke="#00000066" /><path d={`M${x} ${y - 44 * k}L${x + 34 * k} ${y}H${x + 9 * k}z`} fill="#00000033" /><path d={`M${x - 9 * k} ${y}L${x} ${y - 26 * k}L${x + 9 * k} ${y}z`} fill={lit ? "#fde68a" : "#0b0f16"} /></g>;
const Pine = ({ x, y, k }) => <g><rect x={x - 3 * k} y={y - 12 * k} width={6 * k} height={12 * k} fill="#4a2d14" />{[0, 1, 2].map((i) => <path key={i} d={`M${x - (22 - i * 5) * k} ${y - (10 + i * 19) * k}L${x} ${y - (44 + i * 17) * k}L${x + (22 - i * 5) * k} ${y - (10 + i * 19) * k}z`} fill={["#17402f", "#1b4d38", "#215c43"][i]} />)}</g>;
function Camp() {
  return (
    <Scene h={(w) => (w < 620 ? 260 : 290)} label="Un campeggio sul lago: la reception con un router, le tende, e il lago con la sede lontana">
      {(w, n, H) => {
        const G = H - 44, k = n ? 0.72 : 1, rx = w * (n ? 0.2 : 0.17), W = 118 * k, h = 58 * k, L = w * (n ? 0.68 : 0.66), sx = w * (n ? 0.88 : 0.9);
        return (
          <>
            <path d={`M-10 ${G}V${G - 96}L${w * 0.16} ${G - 150}L${w * 0.34} ${G - 92}L${w * 0.52} ${G - 166}L${w * 0.74} ${G - 84}L${w * 0.9} ${G - 128}L${w + 10} ${G - 90}V${G}z`} fill="#182434" /><circle cx={w * 0.76} cy={42} r={15} fill="#f4e9c8" opacity={0.9} />
            <rect x={L} y={G - 34} width={w - L + 10} height={40} fill="#123a52" /><path d={`M${L + 14} ${G - 22}h34M${L + 60} ${G - 12}h46M${L + 24} ${G - 4}h28`} stroke="#5fb3d4" strokeWidth={2} opacity={0.6} />
            <path d={`M-10 ${G - 4}H${L - 18}Q${L + 4} ${G - 4} ${L + 12} ${G + 6}H${w + 10}V${H + 10}H-10z`} fill="#20331f" />
            <Pine x={rx - W * 0.86} y={G} k={k} /><Pine x={w * (n ? 0.4 : 0.33)} y={G - 2} k={k * 1.05} /><Pine x={w * 0.62} y={G} k={k * 0.85} />
            <Glow x={rx} y={G - 26} r={64} color={C.cache} opacity={0.45} /><rect x={rx - W / 2} y={G - h} width={W} height={h} fill="url(#o-woodSide)" stroke="#3b2410" /><path d={`M${rx - W / 2 - 9} ${G - h + 2}L${rx - W / 2 + 14} ${G - h - 26 * k}H${rx + W / 2 - 14}L${rx + W / 2 + 9} ${G - h + 2}z`} fill="#34506b" stroke="#1d2f42" />
            <rect x={rx - W * 0.36} y={G - h * 0.72} width={W * 0.34} height={h * 0.38} fill="#fde68a" stroke="#3b2410" strokeWidth={2} /><rect x={rx + W * 0.12} y={G - h * 0.72} width={W * 0.2} height={h * 0.72} fill="#4a2d14" /><HomeRouter x={rx} y={G - h - 25 * k} w={46 * k} />
            {[[0.43, "#b45309", 1], [0.52, "#1d6b8f", 0], [0.58, "#8f3b2f", 1]].map(([f, tone, lit], i) => <Tent key={f} x={w * (n ? f + 0.06 : f)} y={G + 6 + (i % 2) * 8} k={k * (n ? 0.8 : 1)} tone={tone} lit={!!lit} />)}
            <Cable points={[[rx, G + 24], [sx, G + 24]]} w={4} lit /><path d={`M${rx} ${G}V${G + 24}M${sx} ${G + 24}V${G - 2}`} stroke="#39434f" strokeWidth={4} /><rect x={sx - 34 * k} y={G - 6} width={68 * k} height={12} fill="#2b3440" /><Rack x={sx} y={G - 5} h={78 * k} color={C.server} />
            <Label x={rx} y={H - 4}>la reception</Label><Label x={w * 0.52} y={H - 4}>le tende</Label><Label x={sx} y={H - 4} anchor={n ? "end" : "middle"} dx={n ? 30 : 0}>la sede</Label>
          </>
        );
      }}
    </Scene>
  );
}
export const SCENES = { campeggio: Camp };
export const CHECKS = [
  { name: "le isole", got: () => [isles(NET), faces(NET, 0), faces(NET, 1), faces(NET, 2), isles(FARM), faces(FARM, 2)].join(), want: "7,3,3,3,6,2" },
  { name: "la riga che vince", got: () => [pick(ROWS, "10.20.70.5"), pick(ROWS, "10.20.130.9"), pick(ROWS.slice(0, 3), "10.20.70.5"), pick(CLOUD, "172.31.112.4"), pick(CLOUD, "172.24.0.9"), pick(CLOUD, "172.31.111.4")].join(), want: "3,2,2,2,1,3" },
  { name: "i blocchi privati", got: () => ["172.20.0.1", "172.32.10.4", "172.31.255.1", "172.15.0.9"].map((x) => inside(x, "172.16.0.0/12")).join(), want: "true,false,true,false" },
  { name: "l'anello", got: () => [ring(3, 20).dies, ring(3, 20).first, ring(4, 64).dies, ring(4, 64).first, ring(3, 64).first].join(), want: "1,7,3,16,21" },
  { name: "la strada stretta", got: () => [road(LAKE).map((x) => x.size), road(HILL).map((x) => x.size)].join("|"), want: "1500,1480,1400|1500,1300,1280" },
  { name: "i checksum: un punto di TTL in meno, 0x0100 in più", got: () => (0xb1e6 + 0x0100).toString(16), want: "b2e6" },
  { name: "i prestiti", got: () => [lent(FAIR, 240, 480).first, lent(CLINIC, 30, 240).first].join(), want: "120," },
];
