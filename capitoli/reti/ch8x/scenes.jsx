// La figura della prima pagina, e i conti citati nei testi
import { C } from "base";
import { Building, Cable, Glow, Label, Laptop, Letter, Router, Scene } from "kit";
import { differ, cbc, check, ecb, firstBad, gcd, hours, inverse, open, passed, pow, reach, rows, wheel } from "./models.js";
import { DH, DH2, MSG, MSG2, REC, REC2, RSA, RSA2, SEAL, WHEEL } from "./c.jsx";

function Studio() {
  return (
    <Scene h={(w) => (w < 620 ? 250 : 270)} label="La scrivania di un notaio con un portatile e una busta sigillata, un cavo che passa da un router, e il palazzo dell'archivio">
      {(w, n, H) => {
        const G = H - 60, k = n ? 0.68 : 1, dx = w * (n ? 0.27 : 0.25), D = 250 * k, ax = w * (n ? 0.82 : 0.83), rx = w * (n ? 0.6 : 0.57);
        return (
          <>
            <rect x={-10} y={G} width={w + 20} height={80} fill="url(#k-floor)" />
            <Glow x={dx} y={G - 90 * k} r={130 * k} color={C.cache} opacity={0.3} />
            <rect x={dx - D / 2} y={G - 62 * k} width={D} height={12 * k} rx={2} fill="#8a5a34" /><rect x={dx - D / 2 + 8 * k} y={G - 50 * k} width={62 * k} height={50 * k} fill="#6b4427" /><rect x={dx + D / 2 - 70 * k} y={G - 50 * k} width={62 * k} height={50 * k} fill="#6b4427" />{[0, 1].map((j) => <g key={j}>{[-1, 1].map((s) => <circle key={s} cx={dx + s * (D / 2 - 39 * k)} cy={G - (36 - j * 24) * k} r={3 * k} fill="#d6a75c" />)}</g>)}
            <Laptop x={dx - 34 * k} y={G - 62 * k} w={104 * k} color={C.client}>{(a, b) => <g><rect width={a} height={b} fill="#f4f1e6" />{[0, 1, 2, 3].map((j) => <rect key={j} x={a * 0.14} y={b * (0.16 + j * 0.18)} width={a * (j === 3 ? 0.36 : 0.72)} height={b * 0.07} fill="#8b98a8" />)}</g>}</Laptop>
            <g transform={`translate(${dx + 66 * k} ${G - 62 * k}) scale(${k})`}><path d="M-34 0l8 -38h56l-6 38z" fill="#efe3c6" stroke="#8a7850" /><path d="M-26 -38l24 20 32 -20" fill="none" stroke="#8a7850" strokeWidth={1.6} /><circle cx={0} cy={-16} r={9} fill="#b91c1c" stroke="#7f1d1d" strokeWidth={2} /></g>
            <Router x={rx} y={G} h={n ? 44 : 58} seed={4} /><Glow x={rx} y={G - 28} r={40} color={C.bad} opacity={0.5} /><Label x={rx} y={G - (n ? 56 : 72)} color="#fca5a5" bold>Trudy</Label>
            <Building x={ax} y={G} w={n ? 72 : 112} h={n ? 110 : 150} floors={5} cols={4} seed={5} />
            <Cable points={[[dx, G + 20], [ax, G + 20]]} w={4} lit /><path d={`M${dx} ${G}v20M${rx} ${G}v20M${ax} ${G}v20`} stroke="#39434f" strokeWidth={4} /><Letter x={(dx + rx) / 2 + (n ? 14 : 40)} y={G + 20} w={n ? 24 : 30} color={C.server} />
            <Label x={dx} y={H - 8}>lo studio Ferri</Label><Label x={ax} y={H - 8}>l'archivio</Label>
          </>
        );
      }}
    </Scene>
  );
}
export const SCENES = { studio: Studio };
const S1 = open(cbc(MSG.m, MSG.iv).map((x, i) => (i === MSG.flip.at ? x ^ MSG.flip.bit : x)), MSG.iv), S2 = open(cbc(MSG2.m, MSG2.iv), MSG2.iv ^ MSG2.flip.bit);
export const CHECKS = [
  { name: "i dischi", got: () => [26 ** 3, 26 * 3, 26 ** 5, 26 * 5, 23 % 5, wheel(wheel(WHEEL.text, WHEEL.keys), WHEEL.keys, -1) === WHEEL.text].join(), want: "17576,78,11881376,130,3,true" },
  { name: "la forza bruta", got: () => [hours(44, 40), hours(50, 40), hours(50, 40, 1024), hours(45, 40), hours(43, 40, 8)].join(), want: "16,1024,1,32,1" },
  { name: "un bit che si allarga", got: () => [reach(16, 4, 1), reach(16, 4, 2), rows(16, 4), 2 ** 16, reach(36, 6, 1), reach(36, 6, 2), rows(36, 6), reach(16, 4, 2, false)].join(), want: "4,16,64,65536,6,36,384,4" },
  { name: "la catena", got: () => [ecb(MSG.m).join(""), cbc(MSG.m, MSG.iv).join(""), S1.join(""), differ(S1, MSG.m), new Set(ecb(MSG.m)).size, new Set(cbc(MSG2.m, MSG2.iv)).size, differ(S2, MSG2.m), S2[0] ^ MSG2.m[0]].join(), want: "4434,7365,6236,2,2,4,1,4" },
  { name: "RSA", got: () => [inverse(3, 40), pow(7, 3, 55), pow(13, 27, 55), gcd(3, 40), inverse(3, 20), pow(4, 3, 33), pow(31, 7, 33), pow(8, 27, 55), pow(2, 3, 55), (3 * 13) % 40, (3 * 33) % 40].join(), want: "27,13,7,1,7,31,4,2,8,39,19" },
  { name: "Diffie-Hellman", got: () => [...DH, ...DH2].map((p) => pow(p.base, p.exp, p.n)).join(), want: "6,3,3,8,2,2" },
  { name: "i record", got: () => [passed(REC, false), firstBad(REC), passed(REC, true), passed(REC2, false), firstBad(REC2), passed(REC2, true)].join(), want: "7,5,4,4,3,2" },
];
void [RSA, RSA2, SEAL, check];
