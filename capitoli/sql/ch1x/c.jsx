// Progetta: da un foglio solo a tabelle che reggono
import { design } from "design";
import { GARAGE, INK, REGISTER } from "./data.js";

export const exercises = [
  {
    id: "registro", part: "Progetta", title: "Il registro della reception", minutes: 12, trains: ["ripetere", "chiave", "esterna"],
    fresh: "La teoria mostra tabelle già divise e che cosa succede quando un cognome è ripetuto. Qui si parte da un foglio solo, e la divisione la decide chi risponde.",
    open: `Prima del database l'hotel teneva tutto in un registro: una riga per prenotazione, con dentro ospite, camera e prezzo. Per un po' funziona. Poi un ospite cambia email, e qualcuno deve cercarla e correggerla **su ogni riga**. Ti chiedono di trasformarlo in tabelle. I nomi delle tabelle li hanno già scelti.`,
    ask: `Metti ogni informazione nella sua tabella, scegli le chiavi primarie, collega le tabelle. Poi premi «Prova il progetto»: succedono cose, e vedi se le tue tabelle reggono.`,
    work: { type: "design", tones: INK, sheet: REGISTER, tables: ["guest", "room", "booking"], want: design(["guest"], "guest: guest_id*, fname, lname, email", "room: room_id*, room_no, type, price", "booking: booking_id*, >guest, >room, arrival, nights, paid") },
    path: [
      { from: "ripetere", quote: "ogni informazione indipendente sta in un posto solo", text: "Ogni informazione deve stare in un posto solo. Di ognuna chiediti **di chi parla**: dell'ospite, della camera, o di quella prenotazione?" },
      { from: "case", text: "Sofia Bianchi compare in tre righe, sempre con la stessa email. La 204 in due, sempre allo stesso prezzo. Invece `nights` e `paid` cambiano a ogni riga." },
      { from: "ripetere", quote: "una colonna non deve contenere più informazioni insieme", text: "E una colonna non ne deve contenere due. Nel registro ce n'è una che lo fa." },
      { from: "chiave", quote: "non deve cambiare mai", text: "Il valore di una chiave primaria non deve cambiare mai. Un'email cambia, e anche il numero sulla porta di una camera, il giorno che le rinumerano." },
      { from: "so", text: "Un ospite ha tante prenotazioni, una prenotazione ha un ospite solo. Quindi il numero dell'altra tabella può stare da una parte sola: quale?" },
    ],
    solution: {
      text: `La domanda che risolve quasi tutto è «di chi parla?». L'email parla dell'ospite: cambia quando cambia lui, non quando prenota. Il prezzo parla della camera. \`arrival\`, \`nights\` e \`paid\` parlano di quella prenotazione e di nessun'altra.

I collegamenti partono tutti e due da \`booking\`. Al contrario non si può: Sofia ha tre prenotazioni, e nella sua riga ci sarebbe posto per un numero solo.

Resta \`paid\`, che sembra un doppione del prezzo. Non lo è: ad aprile Sofia ha pagato 72 per una camera da 80. Quello che si è pagato è successo quel giorno, e non deve muoversi quando cambia il listino.`,
    },
    traps: [
      { try: design(["guest"], "guest: guest_id*, fname, lname", "room: room_id*, room_no, type, price", "booking: booking_id*, >guest, >room, email, arrival, nights, paid"), shown: "booking: …, email, arrival, nights, paid", say: "«L'email serve per scrivere a chi ha prenotato, quindi sta con la prenotazione.» Serve lì, ma parla dell'ospite: in `booking` finisce scritta tre volte." },
      { try: design(["guest"], "guest: guest_id*, >booking, fname, lname, email", "room: room_id*, room_no, type, price", "booking: booking_id*, >room, arrival, nights, paid"), shown: "guest: guest_id, booking_id, …", say: "«Ogni ospite ha la sua prenotazione.» Finché non torna una seconda volta." },
      { try: design(["guest"], "guest: email*, fname, lname", "room: room_id*, room_no, type, price", "booking: booking_id*, >guest, >room, arrival, nights, paid"), shown: "guest: email (chiave primaria), …", say: "L'email è unica, ed è la prima prova che una chiave deve superare. La seconda è restare uguale per sempre." },
    ],
  },
  {
    id: "officina", part: "Progetta", title: "L'officina, da zero", minutes: 15, trains: ["parole", "ripetere", "chiave", "esterna"],
    fresh: "Un mondo mai visto, e nessuno dice quante tabelle servono né come si chiamano.",
    open: `Un'officina tiene i lavori su un foglio. Ogni riga dice chi ha portato quale macchina, che cosa le hanno fatto e quanto ha pagato. \`list_price\` è il prezzo di listino di quel lavoro, uguale per tutti. \`paid\` è quello che il cliente ha pagato davvero, qualche volta con uno sconto.`,
    scene: { id: "officina" },
    ask: `Stavolta decidi tutto tu: quante tabelle, come si chiamano, che cosa contengono, come sono collegate. Quando pensi che regga, provalo.`,
    work: { type: "design", sheet: GARAGE, want: design(["owner"], "owner: owner_id*, fname, lname, phone", "car: car_id*, >owner, plate, model", "job: job_id*, job, list_price", "repair: repair_id*, >car, >job, date, paid") },
    path: [
      { from: "parole", quote: "Di solito diventa una tabella", text: "Un'**entità** è una cosa di cui si parla, e di solito diventa una tabella. Di che cosa parla questo foglio? Guarda il disegno: le cose sono lì." },
      { from: "parole", quote: "un movimento non è un conto, è quello che è capitato a un conto", text: "Una riga può descrivere una cosa, oppure un fatto successo a quella cosa. Il movimento non è il conto: è quello che gli è capitato." },
      { from: "case", text: "Cerca che cosa si ripete uguale. Marta e il suo telefono, tre volte. La targa della Panda, due. E «olio, 60» compare per tre macchine diverse." },
      { from: "so", text: "Ogni gruppo di colonne che si ripete insieme è una tabella che chiede di uscire dal foglio. Quelli che trovi sono tre, più il fatto che li lega." },
      { from: "so", text: "I collegamenti: una macchina ha un proprietario, un proprietario può averne due. Un lavoro fatto riguarda una macchina, e una macchina torna. Chi si ripete tiene la chiave dell'altro." },
    ],
    solution: {
      text: `Le tabelle sono quattro, e la forma è quella della banca: un proprietario ha più macchine come un cliente ha più conti, e una macchina ha più lavori come un conto ha più movimenti. Il listino fa da \`product\`.

La tabella che si dimentica più spesso è proprio il listino. «Olio, 60» sembra parlare della riparazione, ma è uguale per tutti: il giorno che l'olio passa a 65, senza quella tabella vai a correggere ogni riga. \`paid\` invece resta con il lavoro fatto, per lo stesso motivo di prima.

La targa sembra la chiave perfetta, e il meccanico la usa già. Ma una macchina si può reimmatricolare, e quel giorno la targa cambia. Tienila in una colonna normale.`,
    },
    traps: [
      { try: design(["owner"], "owner: owner_id*, fname, lname, phone", "car: car_id*, >owner, plate, model", "repair: repair_id*, >car, date, job, list_price, paid"), shown: "owner, car, repair", say: "Tre tabelle, e regge quasi tutto. Il prezzo di listino però è scritto una volta per ogni lavoro fatto, invece che una volta per tipo di lavoro." },
      { try: design(["owner"], "owner: owner_id*, fname, lname, phone, plate, model", "job: job_id*, job, list_price", "repair: repair_id*, >owner, >job, date, paid"), shown: "owner: …, plate, model", say: "«La macchina è del proprietario, quindi sta con lui.» Marta ne ha due: o la scrivi due volte, o ne perdi una." },
      { try: design(["owner"], "owner: owner_id*, fname, lname, phone", "car: plate*, >owner, model", "job: job_id*, job, list_price", "repair: repair_id*, >car, >job, date, paid"), shown: "car: plate (chiave primaria), …", say: "Oggi funziona. Il giorno che la targa cambia, vanno corretti anche tutti i lavori di quella macchina." },
    ],
  },
];
