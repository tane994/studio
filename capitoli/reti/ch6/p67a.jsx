// Sezione 6.7: ventiquattro passi, con i numeri del libro. Qui la scuola, e i passi da 1 a 13
import { C, clamp, ease, lerp } from "base";
import { Label, Laptop, Letter, Router, Scene, along } from "kit";
import { Cross, Defs3, Desk, Person, Printer, Screen, SwitchBox, mono } from "./draw.jsx";
import { BOB, DNS, GW, NET, WEB, inside } from "./addr.js";
import { cast } from "./p67b.jsx";
import { BobScreen, MSG, Parcel, TONE, Walk, known, nextHop, style as walkStyle } from "./walk.jsx";

// ---- la scuola: un'aula, un ripostiglio con lo switch e il router, il cavo che esce ------------------------------------------
const spots = (w, small) => {
  if (small) {
    const X = [0.12, 0.36, 0.6, 0.84].map((f) => w * f), top = 150, sw = Math.min(300, w - 30), sy = 278, sh = 38, px = (k) => w / 2 - sw * 0.38 + k * sw * 0.18, wire = (k) => [[X[k], top + 2], [X[k], top + 42], [px(k), sy - sh - 30], [px(k), sy - sh + 3]];
    return { X, top, sw, sy, sh, px, H: 306, bob: wire(0), ada: wire(1), stampa: wire(2), router: wire(3), desk: [X[0] + 26, 52], park: [X[0] - 16, 52], door: [X[3] - 8, 40], hub: [w / 2, sy - 20] };
  }
  const k = w / 878, F = 246, q = (p) => p.map(([x, y]) => [x * k, y]);
  return { k, F, H: 278, bob: q([[166, F - 34], [186, F - 34], [186, 40], [646, 40], [646, 96]]), ada: q([[340, F - 34], [356, F - 34], [356, 47], [624, 47], [624, 96]]), stampa: q([[502, F - 38], [520, F - 38], [520, 54], [602, 54], [602, 96]]), router: q([[646, F - 74], [646, 152], [692, 152], [692, 126]]), desk: [140 * k, 122], park: [62 * k, 122], door: [738 * k, 184], hub: [668 * k, 112] };
};
function School({ t, i, st, n }) {
  return (
    <Scene h={(w) => spots(w, w < 700).H} label={st.told.replace(/[*`]/g, "")}>
      {(w, _, H) => {
        const small = w < 700, p = spots(w, small), k = p.k, f = i ? clamp(t - i + 1) : 0, g = ease(f), m = MSG[st.msg], tone = m ? TONE[m.tone] : C.client, size = small ? 32 : 42, act = st.act || "", at = (id) => (id === "bob" ? p.desk : p.door), back = (id) => [...p[id]].reverse(), mode = n >= 8 || (i === 0 && n === 7) ? "browser" : n >= 7 ? "online" : "cerca";
        const box = (q, key, more) => <Parcel key={key} x={q[0]} y={q[1]} s={size} color={tone} {...more} />, others = st.go === "bob>all" ? ["ada", "stampa", "router"] : st.go === "bob>router" ? ["router"] : ["bob"], from = st.go?.split(">")[0], lit = (id) => st.go && (f < 0.5 ? id === from : id === from || others.includes(id));
        const cable = (id) => { const d = "M" + p[id].map((a) => a.join(" ")).join("L"), on = lit(id); return <g key={id} fill="none" strokeLinejoin="round"><path d={d} stroke="#05080c" strokeWidth={small ? 7 : 6.5} /><path d={d} stroke={on ? tone : "#46566b"} strokeWidth={3.2} /></g>; };
        const table = [[3, "68:8A", 1], [6, "1F:1B", 4]].filter(([a]) => n > a || (n === a && f > 0.55)), F = p.F;
        const devices = small ? <>
          <line x1={0} x2={w} y1={p.top} y2={p.top} stroke="#2b3644" strokeWidth={3} /><rect x={w / 2 - p.sw / 2 - 10} y={p.sy} width={p.sw + 20} height={6} rx={2} fill="#3a4350" />
          {["bob", "ada", "stampa", "router"].map(cable)}
          <Laptop x={p.X[0]} y={p.top} w={64} color={C.client}>{(a, b) => <BobScreen a={a} b={b} mode={mode} t={t} />}</Laptop><Screen x={p.X[1]} y={p.top} w={54} /><Printer x={p.X[2]} y={p.top} w={48} /><Router x={p.X[3]} y={p.top} h={50} />
          {["Bob", "Ada", "stampante", "router"].map((x, a) => <Label key={x} x={p.X[a] + 7} y={p.top + 18} anchor="start" color="#c9d1d9">{x}</Label>)}
          <SwitchBox x={w / 2} y={p.sy} w={p.sw} h={p.sh} cols={8} glow={st.go && f > 0.4 && f < 0.6 ? tone : undefined} />{[0, 1, 2, 3].map((a) => <g key={a}><rect x={p.px(a) - 11} y={p.sy - p.sh + 5} width={22} height={15} rx={2} fill="#07090d" stroke="#8b98a8" strokeWidth={1.3} /><text x={p.px(a)} y={p.sy - p.sh + 17} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">{a + 1}</text></g>)}
          <Label x={w / 2} y={H - 7} color="#fcd34d">{table.length ? `lo switch ricorda: ${table.map(([, a, b]) => `${a} porta ${b}`).join(", ")}` : "lo switch non ricorda ancora nessuno"}</Label>
        </> : <>
          <rect x={0} y={0} width={w} height={H} fill="#0c1420" /><rect x={792 * k} y={12} width={w} height={F - 12} fill="url(#k-sea)" /><path d={`M${792 * k} ${F}v-40q${40 * k} -26 ${90 * k} -8v48z`} fill="url(#t-hill)" />
          <rect x={6 * k} y={18} width={552 * k} height={F - 18} fill="#1b2431" /><rect x={564 * k} y={18} width={222 * k} height={F - 18} fill="#141b25" />
          <rect x={6 * k} y={F - 16} width={552 * k} height={16} fill="#2a3546" /><rect x={0} y={8} width={792 * k} height={11} fill="#4b5665" /><rect x={0} y={F} width={w} height={H - F} fill="#141a22" /><line x1={0} x2={w} y1={F} y2={F} stroke="#59636f" />
          {[[0, 7], [557, 8], [785, 8]].map(([a, b]) => <rect key={a} x={a * k} y={18} width={b} height={F - 18} fill="#59636f" />)}
          <rect x={210 * k} y={68} width={128 * k} height={74} rx={2} fill="#1d3a2f" stroke="#8d6a3b" strokeWidth={3} /><path d={`M${226 * k} 90h${50 * k}M${226 * k} 104h${74 * k}M${226 * k} 118h${36 * k}`} stroke="#dfe7ef" strokeWidth={1.6} opacity={0.5} strokeLinecap="round" /><circle cx={312 * k} cy={112} r={13} fill="none" stroke="#dfe7ef" strokeWidth={1.4} opacity={0.45} />
          {["stampa", "ada", "bob", "router"].map(cable)}
          <path d={`M${686 * k} ${F - 22}H${w}`} stroke="#05080c" strokeWidth={7} /><path d={`M${686 * k} ${F - 22}H${w}`} stroke="#46566b" strokeWidth={3.4} />
          <Person x={56 * k} y={F} h={84} shirt={C.client} armR={62} /><Desk x={118 * k} y={F - 30} w={104 * k} h={30} /><Laptop x={118 * k} y={F - 30} w={86 * k} color={C.client}>{(a, b) => <BobScreen a={a} b={b} mode={mode} t={t} />}</Laptop>
          <Desk x={304 * k} y={F - 30} w={100 * k} h={30} /><Screen x={302 * k} y={F - 30} w={74 * k} /><Person x={394 * k} y={F} h={80} long shirt="#a78bfa" hair="#7a3b1d" flip={-1} armR={58} /><Desk x={474 * k} y={F - 30} w={80 * k} h={30} /><Printer x={474 * k} y={F - 30} w={58 * k} />
          <rect x={574 * k} y={128} width={190 * k} height={5} fill="#3a4350" /><SwitchBox x={668 * k} y={128} w={170 * k} h={34} glow={st.go && f > 0.4 && f < 0.62 ? tone : undefined} /><Router x={640 * k} y={F} h={82} />
          {table.length > 0 && <g><rect x={686 * k} y={40} width={92 * k} height={18 * table.length + 6} rx={3} fill="#2a1f0b" stroke={C.cache} />{table.map(([, a, b], q) => <text key={a} x={693 * k} y={56 + q * 18} fontSize={13} fill="#fde68a" style={mono}>{a} → {b}</text>)}</g>}
          <Label x={104 * k} y={F + 20} color="#c9d1d9">Bob</Label><Label x={330 * k} y={F + 20} color="#8b949e">Ada</Label><Label x={474 * k} y={F + 20} color="#8b949e">la stampante</Label><Label x={646 * k} y={F + 20} color="#c9d1d9">il router, con dentro il server DHCP</Label><Label x={584 * k} y={150} anchor="start" color="#8b949e">switch</Label><Label x={838 * k} y={F - 34} color="#8b949e">Comcast</Label>
        </>;
        return (
          <>
            {devices}
            {st.park && box(p.park, "park", { mark: "?", color: TONE.dns })}
            {act === "busta" && <Letter x={p.desk[0]} y={p.desk[1]} w={size * lerp(0.3, 1, g)} color={tone} opacity={g} />}
            {act === "chiudi" && box(p.desk, "c", { lid: 1 - g, letter: 1 - g, mark: st.mark })}
            {act.startsWith("apri") && box(at(act.slice(5)), "o", { lid: g, letter: g })}
            {act.startsWith("scrivi") && box(at(act.slice(7)), "w", { lid: 1 - clamp(g * 1.4), letter: clamp(1.6 - g * 1.6) })}
            {st.go && (f < 0.5 ? box(along([...(from === "bob" ? [p.desk] : [p.door]), ...p[from]], ease(f * 2)), "in") : others.map((id) => (f < 1 ? box(along([...back(id), ...(id === "bob" ? [p.desk] : id === "router" ? [p.door] : [])], ease(f * 2 - 1)), id) : id === "bob" ? box(p.desk, id) : id === "router" ? box(p.door, id) : <Cross key={id} x={id === "ada" ? (small ? p.X[1] : 302 * k) : small ? p.X[2] : 474 * k} y={small ? 84 : 142} r={9} color="#8b98a8" />)))}
            {!small && (act.endsWith("router") || (st.go && f >= 1 && others.includes("router"))) && st.tag && <Label x={p.door[0]} y={p.door[1] + 32} color="#fcd34d">{st.tag}</Label>}
          </>
        );
      }}
    </Scene>
  );
}

// ---- i passi da 1 a 13, con i numeri del libro ---------------------------------------------------------------------------------
export const DHCP = [
  { cap: "Sul cavo", empty: "Ancora niente. Il primo messaggio lo scriverà il portatile.", told: "Bob accende il portatile e lo attacca con un cavo allo switch della scuola. Il portatile conosce una cosa sola: il proprio MAC, che è scritto nella scheda di rete." },
  { msg: "dhcpReq", act: "busta", none: "eth", open: "ip seg app", fresh: "ip seg app", cap: "Il portatile scrive", told: "Il sistema operativo prepara una **DHCP request**. La mette in un **segmento UDP**, dalla porta 68 alla 67, e il segmento in un **datagramma IP**. Destinatario `255.255.255.255`, cioè tutti. Mittente `0.0.0.0`, perché un indirizzo non ce l'ha." },
  { msg: "dhcpReq", act: "chiudi", open: "eth ip seg app", fresh: "eth", cap: "Il portatile scrive", told: "Il datagramma va dentro una **trama Ethernet**. Anche la trama è per tutti, `FF:FF:FF:FF:FF:FF`: fra quei tutti, si spera, c'è un server DHCP. Il mittente è il MAC di Bob." },
  { msg: "dhcpReq", go: "bob>all", tag: "", open: "eth", cap: "Lo switch legge", told: "È la prima trama che il portatile spedisce. Lo switch legge solo la trama, vede che è in **broadcast**, e la ripete su tutte le altre porte. Una porta al router." },
  { msg: "dhcpReq", act: "apri router", tag: "server DHCP", open: "eth ip seg app", cap: "Il router legge", told: "Il router apre la trama. L'IP di destinazione dice «tutti», quindi riguarda anche lui: il contenuto sale a UDP, e UDP guarda la porta e lo consegna al programma giusto (**demultiplexing**). Sulla 67 c'è il server DHCP." },
  { msg: "dhcpAck", act: "scrivi router", tag: "server DHCP", open: "eth ip seg app", fresh: "eth ip seg app", cap: "Il server DHCP scrive", told: "Il server può dare gli indirizzi del blocco **CIDR** `68.85.2.0/24`. Sceglie `68.85.2.101` e prepara un **DHCP ACK**, con dentro anche subnet, gateway e server DNS. La trama stavolta è per un MAC preciso, quello di Bob." },
  { msg: "dhcpAck", go: "router>bob", open: "eth", cap: "Lo switch legge", told: "Lo switch **impara** da solo. Al passo 3 aveva visto arrivare quel MAC dalla porta 1, e se l'era segnato. Quindi manda la trama solo lì, e non disturba nessuno." },
  { msg: "dhcpAck", act: "apri bob", open: "eth ip seg app", cap: "Il portatile legge", told: "Il portatile apre un involucro alla volta, e copia tutto sul taccuino. L'indirizzo del gateway va anche nella sua **tabella di inoltro**: quello che è fuori da `68.85.2.0/24` si manda a lui. La rete è pronta." },
];
export const NAME = [
  { cap: "Sul cavo", empty: "Niente. Il browser aspetta un indirizzo.", told: "Bob scrive `www.google.com` e preme Invio. Per mandare la **richiesta HTTP** il browser deve creare un **socket TCP** verso quel server. Gli serve un indirizzo IP, e ha solo un nome." },
  { msg: "dnsAsk", act: "busta", none: "eth", open: "ip seg app", fresh: "ip seg app", cap: "Il portatile scrive", told: "A trovare l'indirizzo ci pensa il **DNS**. Il sistema operativo prepara una **domanda DNS** con il nome dentro. Segmento UDP per la porta 53, datagramma per `68.87.71.226`: il server DNS che il DHCP ACK aveva indicato." },
  { msg: "dnsAsk", act: "chiudi", mark: "?", eth: ["?", BOB.mac], open: "eth ip seg app", fresh: "eth", cap: "Il portatile scrive", told: "Il server DNS è fuori dalla subnet, quindi la trama va data al gateway. Il suo IP è sul taccuino, dal passo 5. Il suo **MAC** no. E senza un MAC la trama non può partire." },
  { msg: "arpAsk", go: "bob>all", park: true, open: "eth app", fresh: "eth app", cap: "Il portatile scrive", told: "La domanda DNS aspetta. Il portatile manda a tutti una **ARP query**: «chi ha `68.85.2.1`?». Nota che dentro la trama non c'è nessun datagramma: ARP serve proprio a preparare il terreno a IP." },
  { msg: "arpSay", go: "router>bob", park: true, open: "eth app", fresh: "eth app", cap: "Il router scrive", told: "Il router riconosce il proprio indirizzo e risponde con una **ARP reply**, indirizzata solo a Bob: «`68.85.2.1` sono io, e il mio MAC è questo». Lo switch la consegna a lui." },
  { msg: "arpSay", act: "apri bob", park: true, open: "eth app", cap: "Il portatile legge", told: "Il portatile apre la risposta e copia sul taccuino il MAC del gateway. È quello che mancava." },
  { msg: "dnsAsk", go: "bob>router", open: "eth ip seg app", fresh: "eth", cap: "Il portatile scrive", told: "Adesso la domanda DNS può partire, finalmente. Guarda i due destinatari: sulla trama c'è **il router**, sul datagramma c'è **il server DNS**. Lo switch la porta al router." },
];
const WalkSchool = ({ first, steps }) => <Walk first={first} steps={steps}>{(t, i, st, n) => <School t={t} i={i} st={st} n={i ? n : first - 1} />}</Walk>;

export const scenes = { mappa632: () => cast(), "passi-dhcp": () => <><Defs3 /><WalkSchool first={1} steps={DHCP} /></>, "passi-dns": () => <><Defs3 /><WalkSchool first={8} steps={NAME} /></> };
export const checks = [
  { name: "sette passi nella 6.7.1 e sei nella 6.7.2, come nel libro", got: () => [DHCP.length - 1, NAME.length - 1], want: [7, 6] },
  { name: "dopo il passo 7 il taccuino ha cinque righe, dopo il 12 sei", got: () => [6, 7, 12].map((n) => Object.keys(known(n)).length), want: [1, 5, 6] },
  { name: "l'indirizzo dato a Bob sta nel blocco della scuola, che sta in quello di Comcast", got: () => [inside(BOB.ip, NET.scuola), inside(BOB.ip, NET.comcast), inside(GW.ip, NET.scuola)], want: [true, true, true] },
  { name: "il server DNS sta in Comcast ma fuori dalla scuola", got: () => [inside(DNS, NET.comcast), inside(DNS, NET.scuola)], want: [true, false] },
  { name: "il server web sta nel blocco di Google", got: () => inside(WEB, NET.google), want: true },
  { name: "per il server DNS il portatile passa dal gateway, per la stampante no", got: () => [nextHop(DNS), nextHop("68.85.2.40")], want: [GW.ip, "68.85.2.40"] },
  { name: "al passo 13 la trama è per il router e il datagramma per il server DNS", got: () => [MSG.dnsAsk.eth[0], MSG.dnsAsk.ip[0]], want: [GW.mac, DNS] },
  { name: "una query ARP non contiene un datagramma IP", got: () => "ip" in MSG.arpAsk, want: false },
];
export const style = walkStyle;
const P7 = "6.7 Una giornata sul Web", CH2 = "https://claude.ai/artifact/Q45pr5xF7bYTveo47J61YB", CH3 = "https://claude.ai/artifact/RoxMy7N95vJvWJXAYA4iSH", CH4 = "https://claude.ai/artifact/8782f6rVu1igAeG1fqMwvH";
export const lessons = [
  {
    id: "6.7", n: "6.7", part: P7, title: "Tutto insieme, una volta sola", subtitle: "Che cosa succede quando scrivi un indirizzo e premi Invio", pages: "8–9",
    open: `«Che cosa succede quando scrivi un indirizzo nel browser e premi Invio?» È una domanda classica dei colloqui per sviluppatori, perché non ha fondo: si può rispondere in dieci secondi o in un'ora. Il libro risponde con **ventiquattro passi**. Di idee nuove non ce ne sono. Ci sono tutte quelle incontrate finora, che per la prima volta lavorano insieme.`,
    blocks: [
      { type: "text", ref: "6.7", title: "La scena", body: `Bob, uno studente, attacca il portatile allo switch della scuola e apre la pagina di www.google.com. Sembra la richiesta più semplice che esista. Eppure ci lavorano almeno otto protocolli: DHCP, UDP, IP, Ethernet, ARP, DNS, TCP e HTTP. Più quelli che tengono aggiornate le tabelle dei router.

I luoghi della storia sono tre:

• la **rete della scuola**: uno switch, e un router che la collega al mondo. Il server DHCP gira dentro quel router, come capita spesso;
• la **rete di Comcast**, il provider. È lui a offrire alla scuola il servizio DNS, quindi il server DNS sta **fuori** dalla scuola;
• la **rete di Google**, con il server web.` },
      { type: "scene", id: "mappa632", fig: "6.32", title: "Chi c'è nella storia", intro: "Scegli un gruppo di passi, e guarda fin dove si arriva.", caption: "Gli indirizzi sono quelli della figura 6.32. I luoghi li abbiamo scelti noi, perché il libro non li dice: la scuola è ad Amherst, in Massachusetts, dove insegna uno degli autori. Nella figura del libro la rete della scuola è 68.80.2.0/24, ma nel testo è 68.85.2.0/24: è giusta la seconda." },
      { type: "text", title: "Come leggere i passi", body: `Nelle prossime pagine ogni passo ha il **numero del libro**, da 1 a 24. Sotto ogni figura trovi due cose.

A sinistra c'è il messaggio **aperto**: la trama, che contiene il datagramma, che contiene il segmento, che contiene quello che si vuole dire. Se un involucro è chiuso, vuol dire che chi lo ha in mano in quel momento non ci guarda dentro.

A destra c'è il **taccuino del portatile**: tutto quello che deve sapere prima di poter chiedere la pagina. All'inizio è quasi vuoto. Ogni gruppo di passi serve a riempirne qualche riga.` },
      { type: "check", id: "c-dentro", q: "Bob ha l'indirizzo 68.85.2.101, in una subnet /24. La stampante è 68.85.2.40, il server DNS 68.87.71.226. Per parlare con quale dei due deve passare dal router?", answer: 1, options: [
        ["Con tutti e due: il router sta al centro della rete", "Al centro c'è lo switch. Chi è nella stessa subnet si raggiunge direttamente, senza il router."],
        ["Solo con il server DNS", "I primi 24 bit di Bob sono 68.85.2, e quelli del DNS sono diversi. È fuori dalla subnet, quindi ci pensa il gateway."],
        ["Con nessuno dei due: basta lo switch", "Lo switch collega i dispositivi della scuola. Per uscire serve un router."]] },
    ],
    recap: ["Una pagina web mette al lavoro DHCP, UDP, IP, Ethernet, ARP, DNS, TCP e HTTP.", "Il server DHCP sta nel router della scuola, il server DNS nella rete del provider, il server web in quella di Google.", "Prima di chiedere la pagina, il portatile deve scoprire una mezza dozzina di cose."],
    words: [["Gateway", "Il router da cui passa tutto quello che esce dalla subnet."], ["Provider (ISP)", "L'azienda che collega una rete a Internet. Qui è Comcast."]],
  },
  {
    id: "6.7.1", n: "6.7.1", part: P7, title: "Un cavo, e nessun indirizzo", subtitle: "DHCP, UDP, IP ed Ethernet lavorano insieme", pages: "8–10",
    open: `Bob infila il cavo, e la lucina della scheda di rete si accende. Per la rete, però, il suo portatile non esiste ancora: non ha un indirizzo, non sa com'è fatta la scuola, non sa chi porta fuori i messaggi. Per chiederlo dovrebbe spedire un messaggio, e senza un indirizzo non saprebbe come firmarlo né a chi mandarlo. Il trucco per uscirne è **gridare a tutti**.`,
    blocks: [
      { type: "text", ref: "6.7.1", title: "Prima di tutto, un posto nella rete", body: `Finché non ha un indirizzo IP, Bob non può fare niente, tanto meno aprire una pagina. Quindi la prima cosa che il portatile fa, da solo, è usare **DHCP**, il protocollo che distribuisce gli indirizzi. Lo hai visto nel [capitolo 4](${CH4}). Qui lo segui fino al cavo, un involucro dopo l'altro.` },
      { type: "scene", id: "passi-dhcp", title: "Passi da 1 a 7", caption: "Dei quattro messaggi di DHCP il libro ne racconta due, request e ACK: sono gli unici indispensabili." },
      { type: "text", title: "In sette righe", body: `| Passo | Chi | Che cosa fa |
| 1 | portatile | scrive la DHCP request: dentro un segmento UDP, dentro un datagramma IP per tutti |
| 2 | portatile | chiude il datagramma in una trama Ethernet, anche quella per tutti |
| 3 | switch | ripete la trama su tutte le altre porte |
| 4 | router | apre tutto, e consegna la richiesta al server DHCP |
| 5 | server DHCP | sceglie un indirizzo dal blocco CIDR della scuola, e scrive il DHCP ACK |
| 6 | switch | lo manda solo a Bob, perché ha imparato dov'è |
| 7 | portatile | copia tutto, e scrive il gateway nella propria tabella di inoltro |` },
      { type: "text", title: "Tre cose da notare", body: `• **Ognuno apre solo il suo involucro.** Lo switch legge i MAC, IP legge l'indirizzo del datagramma, UDP la porta. Nessuno ha bisogno di capire il resto.
• **«Tutti» va scritto due volte.** \`FF:FF:FF:FF:FF:FF\` sulla trama serve allo switch, che deve ripeterla su ogni porta. \`255.255.255.255\` sul datagramma serve a chi la apre, per capire che riguarda anche lui.
• **Gli indirizzi della scuola sono di Comcast.** \`68.85.2.0/24\` è un pezzetto del blocco \`68.80.0.0/13\`, che è del provider.` },
      { type: "check", id: "c-unicast", q: "Al passo 3 lo switch ripete la trama su tutte le porte. Al passo 6 la manda solo a Bob. Perché?", answer: 2, options: [
        ["Perché adesso Bob ha un indirizzo IP", "Lo switch gli IP non li guarda. Per lui il datagramma è chiuso."],
        ["Perché la trama arriva dal router, che conosce la rete", "Allo switch non importa chi spedisce. Tratta tutti allo stesso modo."],
        ["Perché il destinatario è un MAC preciso, e lo switch sa dov'è", "L'ha imparato al passo 3, guardando il mittente della prima trama."]] },
      { type: "work", body: "Se il tuo computer ha un indirizzo che comincia per `169.254`, si è fermato qui: nessun server DHCP ha risposto, e l'indirizzo se l'è inventato da solo. Il problema è fra il passo 1 e il passo 7, quindi un cavo, lo switch, la VLAN o il server DHCP. È inutile guardare il DNS." },
    ],
    recap: ["Senza indirizzo si può solo gridare: la DHCP request va a tutti, sia nella trama sia nel datagramma.", "Il DHCP ACK porta quattro cose: indirizzo, subnet, gateway e server DNS.", "Lo switch impara dal mittente della prima trama, e la risposta la consegna solo a Bob."],
    words: [["DHCP request", "Il messaggio con cui un host chiede un indirizzo."], ["DHCP ACK", "La risposta che assegna l'indirizzo, insieme a subnet, gateway e server DNS."], ["Demultiplexing", "Dare il contenuto di un segmento al programma giusto, guardando il numero di porta."], ["Unicast", "Verso un destinatario solo. Il contrario di broadcast."]],
  },
  {
    id: "6.7.2", n: "6.7.2", part: P7, title: "Un nome, e un MAC che manca", subtitle: "DNS e ARP, prima ancora di parlare con Google", pages: "10–11",
    open: `Adesso la rete c'è, e Bob scrive \`www.google.com\`. Ti aspetteresti che il primo messaggio vada a Google. Non andrà così. Al browser manca un indirizzo, e per poterlo chiedere al portatile manca **un altro indirizzo ancora**. È il pezzo più istruttivo dei ventiquattro passi: alla fine sullo stesso messaggio ci saranno due destinatari diversi, e tutti e due giusti.`,
    blocks: [
      { type: "text", ref: "6.7.2", title: "Una domanda dentro l'altra", body: `Il browser vuole mandare una richiesta HTTP. Per farlo deve aprire un **socket TCP** verso il server, e per aprirlo gli serve un indirizzo IP. A trasformare i nomi in indirizzi ci pensa il **DNS**, che hai visto nel [capitolo 2](${CH2}).

Anche la domanda al DNS, però, è un messaggio da spedire. Il server DNS è fuori dalla scuola, quindi bisogna passare dal router. Per consegnare una trama al router serve il suo MAC, e a trovarlo ci pensa **ARP**.` },
      { type: "scene", id: "passi-dns", title: "Passi da 8 a 13", intro: "Il pacco verde con il punto interrogativo è la domanda DNS, ferma ad aspettare." },
      { type: "text", title: "In sei righe", body: `| Passo | Chi | Che cosa fa |
| 8 | portatile | scrive la domanda DNS: segmento per la porta 53, datagramma per il server DNS |
| 9 | portatile | deve darla al gateway, ma non ne conosce il MAC |
| 10 | portatile | lo chiede a tutti, con una ARP query |
| 11 | router | risponde solo a Bob, con una ARP reply |
| 12 | portatile | copia il MAC del gateway |
| 13 | portatile | spedisce la domanda DNS, che lo switch porta al router |` },
      { type: "text", title: "Due destinatari, tutti e due giusti", body: `Fermati sul passo 13, perché è il punto dove si capisce a che cosa servono i livelli.

| Dove | Destinatario | Che cosa vuol dire |
| sulla trama | \`00:22:6B:45:1F:1B\`, il router | chi la prende in mano adesso |
| sul datagramma | \`68.87.71.226\`, il server DNS | dove deve arrivare |

La trama vive per un tratto solo, da un vicino all'altro. Il datagramma arriva fino in fondo. Per questo ARP si usa sempre per il **prossimo vicino**, e mai per la meta lontana.` },
      { type: "check", id: "c-arp", q: "Più tardi Bob stampa un foglio. La stampante è 68.85.2.40, nella sua stessa subnet. Di chi chiede il MAC, con ARP?", answer: 0, options: [
        ["Della stampante", "È nella stessa subnet, quindi il prossimo vicino è lei. Il router non viene coinvolto."],
        ["Del router, come sempre", "Il router serve per uscire. Qui il destinatario si raggiunge attraverso lo switch, senza di lui."],
        ["Di nessuno: ha già il suo indirizzo IP", "L'IP dice dove deve arrivare il datagramma. Per scrivere la trama serve comunque un MAC."]] },
      { type: "work", body: "I messaggi di errore dicono a che passo ti sei fermato. *Could not resolve host* vuol dire che dal DNS non è arrivato nessun indirizzo: siamo fra l'8 e il 17. *No route to host* o *Host is unreachable* verso una macchina della tua stessa rete, spesso, vuol dire che ARP non ha trovato nessuno. Per vedere i MAC che il tuo computer conosce: `arp -a`, oppure `ip neigh` su Linux." },
    ],
    recap: ["Prima di parlare con Google servono due indirizzi: l'IP del server, dal DNS, e il MAC del gateway, da ARP.", "Una query ARP è una trama in broadcast, senza nessun datagramma dentro. La risposta è solo per chi ha chiesto.", "Sulla trama c'è il prossimo vicino, sul datagramma la meta."],
    words: [["Domanda DNS", "Il messaggio che chiede l'indirizzo IP di un nome."], ["ARP query", "La domanda in broadcast «chi ha questo IP?»."], ["ARP reply", "La risposta, solo per chi ha chiesto, con il MAC."]],
  },
];
