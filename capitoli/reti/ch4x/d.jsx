// Difendi: due campeggi con gli stessi numeri
export const exercises = [
  {
    id: "due-campeggi", part: "Difendi", title: "«Basta un cavo fra i due»", minutes: 9, trains: ["4.3.2", "4.3.2b", "4.3.2e", "4.3.3"],
    fresh: "La teoria dice in mezza riga che due reti con gli stessi indirizzi non si collegano. Qui bisogna spiegare dove si ferma il datagramma, a chi non ci crede.",
    open: `Il titolare compra un secondo campeggio e vuole che i computer dei due si parlino, con una VPN fra i router. Tutti e due usano **192.168.1.0/24**, come usciti dalla scatola. Dalla reception del primo, 192.168.1.10, bisogna stampare sulla stampante del secondo, **192.168.1.30**. «La VPN è accesa e funziona», dice il titolare. «Allora perché non stampa?»`,
    ask: `Spiegagli che fine fa il datagramma, e che cosa va cambiato.`,
    work: {
      type: "why",
      model: "Il computer della reception vede che 192.168.1.30 ha i suoi stessi primi 24 bit. Per lui è una macchina della sua subnet, quindi la cerca lì, senza passare dal router. Il router non riceve niente, e la VPN non c'entra: è accesa, ma nessuno le consegna il datagramma. Potrebbe anche andare peggio, se nel primo campeggio c'è un altro 192.168.1.30: stampa quello. Una riga in più nella tabella del router non basta, perché il datagramma al router non arriva. Bisogna cambiare i numeri di uno dei due, per esempio 192.168.2.0/24, che è sempre privato. Con DHCP è poco lavoro: si cambia il blocco sul server, e gli apparecchi prendono gli indirizzi nuovi al prossimo prestito.",
      points: [
        { say: "Per il computer 192.168.1.30 sta nella sua stessa subnet: i primi 24 bit sono uguali.", from: "4.3.2" },
        { say: "Quindi non lo consegna al router, e la VPN non lo vede mai.", from: "4.3.2e" },
        { say: "Gli indirizzi privati si ripetono: da soli vanno bene, collegati devono essere tutti diversi.", from: "4.3.3" },
        { say: "Uno dei due campeggi deve passare a un altro blocco privato, che non si sovrapponga.", from: "4.3.2b" },
        { say: "Con DHCP il cambio si fa sul server, e arriva agli apparecchi con il prossimo prestito.", from: "4.3.2e", bonus: true },
      ],
    },
    path: [
      { from: "4.3.2", quote: "si raggiungono **senza passare da un router**", text: "Le interfacce di una stessa subnet si raggiungono senza passare da un router." },
      { from: "4.3.3", quote: "Di case che usano 10.0.0.0/24 ce ne sono milioni", text: "Gli stessi indirizzi privati si usano in milioni di reti, e va bene finché restano separate." },
      { from: "case", text: "Mettiti nei panni del computer 192.168.1.10. Come fa a decidere se consegnare da solo o passare dal router? Che cosa confronta?" },
      { from: "so", text: "Se il datagramma non arriva nemmeno al router, può aiutare qualcosa che si cambia sul router? E allora, che cosa va cambiato?" },
    ],
  },
];
