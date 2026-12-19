import React, { useState, useEffect, useRef, useCallback } from "react";

/* ─────────────────────────────────────────────────────────
   ROAMIN' — Trattoria Bold (2a)
   Muted tomato shell · butter display type · cream cards
   Voice: record & compare only (no speech recognition)
   Roleplay: AI-powered via Anthropic API
   ───────────────────────────────────────────────────────── */

const C = {
  shell: "#A2493C",      // muted tomato
  shellDeep: "#8F3E32",
  butter: "#F2D478",     // butter yellow (display type, accents)
  butterSoft: "#F6E3A8",
  cream: "#FAF3E4",      // cards
  white: "#FFFDF7",
  brown: "#3B2015",      // dark brown (buttons, ink on cream)
  brownSoft: "#5A3A2A",
  tomatoInk: "#7E3529",
  green: "#4E7A4E",      // ✅
  amber: "#B07C24",      // 🔄
  red: "#A33B2B",        // ❌
};

const FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Passion+One:wght@700;900&family=Poppins:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap');
.rmn * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
.rmn { font-family: 'Poppins', -apple-system, sans-serif; }
.rmn .display { font-family: 'Passion One', 'Poppins', sans-serif; letter-spacing: 0.5px; }
.rmn ::-webkit-scrollbar { width: 0; height: 0; }
.rmn button { font-family: inherit; cursor: pointer; }
.rmn input, .rmn textarea { font-family: inherit; }
@keyframes rmnPulse { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.15); opacity: .75; } }
@keyframes rmnIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
.rmn .fadein { animation: rmnIn .25s ease both; }
@media (prefers-reduced-motion: reduce) { .rmn * { animation: none !important; transition: none !important; } }
`;

/* ───────────────────────── LESSON DATA (from the 14-day plan) ───────────────────────── */

// Phrase: [italian, english, pronunciation, note]
const LESSONS = [
  {
    day: 1, week: 1, title: "Core Greetings", mins: 15,
    intro: "Your five essentials. Say all of them without hesitation by the end of today.",
    phrases: [
      ["Buongiorno", "Good morning / Good day", "bwon-JOR-no", "Morning until ~1pm"],
      ["Buonasera", "Good evening", "bwo-na-SEH-ra", "After ~5pm"],
      ["Ciao", "Hi / Bye (informal)", "CHOW", "Friends, younger people"],
      ["Grazie", "Thank you", "GRAH-tsyeh", "Always!"],
      ["Prego", "You're welcome", "PREH-go", "After being thanked"],
    ],
    tip: "Romans may drop the final vowel in fast speech — \u201cbuongiorno\u201d sounds like \u201cbuongior'\u201d. Don't copy this yet — speaking clearly is better for beginners.",
    drills: [
      { q: "A shopkeeper says \u201cGrazie!\u201d — what do you reply?", a: ["prego"], close: [], why: "\u201cPrego\u201d is the standard reply to thanks — it literally means \u201cI pray (you)\u201d but functions as \u201cyou're welcome\u201d.", bonus: "You'll also hear \u201cprego\u201d meaning \u201cafter you\u201d or \u201ccome in\u201d — it's a wonderfully flexible word." },
      { q: "It's 10am and you walk into a bakery. Greet the baker.", a: ["buongiorno"], close: ["buon giorno"], closeWhy: "Written as one word: buongiorno. Your greeting was right — just join the words.", why: "Before ~1pm, buongiorno is the correct formal greeting for strangers.", bonus: "Ciao would sound overly familiar with a shopkeeper you've never met." },
      { q: "It's 8pm and you enter a trattoria. Greet the waiter.", a: ["buonasera"], close: ["buona sera"], closeWhy: "One word in modern usage: buonasera.", why: "After ~5pm, buonasera replaces buongiorno." },
      { q: "How do you say \u201cthank you\u201d?", a: ["grazie"], close: ["grazi", "gratzie"], closeWhy: "Spelling is g-r-a-z-i-e — the final -e is pronounced: GRAH-tsyeh.", why: "Grazie — pronounced GRAH-tsyeh, with the final vowel sounded." },
    ],
  },
  {
    day: 2, week: 1, title: "Polite Phrases", mins: 15,
    intro: "String two phrases together naturally — get attention, then ask for help.",
    phrases: [
      ["Per favore", "Please", "pehr fa-VOH-reh", "Any request"],
      ["Mi scusi", "Excuse me", "mee SKOO-zee", "Getting attention politely"],
      ["Non capisco", "I don't understand", "non ka-PEE-sko", "When lost in conversation"],
      ["Può ripetere?", "Can you repeat that?", "pwoh ree-PEH-teh-reh", "Asking someone to repeat"],
    ],
    tip: "\u201cMi scusi\u201d is the polite (formal) form — perfect for shopkeepers and waiters. Among friends you'd hear \u201cscusa\u201d.",
    drills: [
      { q: "You need to get a shopkeeper's attention politely. What do you say?", a: ["mi scusi"], close: ["scusi", "scusa"], closeWhy: "\u201cScusi\u201d works, but \u201cmi scusi\u201d is the fuller, most polite form for strangers. \u201cScusa\u201d is informal — save it for friends.", why: "Mi scusi is the formal form — right for anyone serving you in Rome." },
      { q: "The waiter speaks too fast and you're lost. Say \u201cI don't understand\u201d.", a: ["non capisco"], close: ["no capisco"], closeWhy: "Negation in Italian is \u201cnon\u201d, not \u201cno\u201d: non capisco.", why: "Non + capisco — \u201cnon\u201d negates the verb directly." },
      { q: "Ask them to repeat it.", a: ["puo ripetere", "può ripetere"], close: ["ripetere", "puoi ripetere"], closeWhy: "\u201cPuò ripetere?\u201d uses the formal \u201cpuò\u201d — \u201cpuoi\u201d is informal, fine with friends but use the formal version with staff.", why: "Può ripetere? — formal \u201cyou can\u201d + infinitive. Add \u201cper favore\u201d for extra politeness.", bonus: "Combine what you know: \u201cMi scusi, non capisco. Può ripetere, per favore?\u201d — a complete rescue kit in one breath." },
    ],
  },
  {
    day: 3, week: 1, title: "Week 1 Review", mins: 20,
    intro: "Everything from Days 1–2, mixed. Tutor says English — you produce the Italian.",
    phrases: [
      ["Buongiorno", "Good morning", "bwon-JOR-no", "Until ~1pm"],
      ["Buonasera", "Good evening", "bwo-na-SEH-ra", "After ~5pm"],
      ["Grazie", "Thank you", "GRAH-tsyeh", ""],
      ["Prego", "You're welcome", "PREH-go", ""],
      ["Per favore", "Please", "pehr fa-VOH-reh", ""],
      ["Mi scusi", "Excuse me", "mee SKOO-zee", ""],
      ["Non capisco", "I don't understand", "non ka-PEE-sko", ""],
      ["Può ripetere?", "Can you repeat that?", "pwoh ree-PEH-teh-reh", ""],
    ],
    tip: "Focus your voice practice today on buongiorno (bwon-JOR-no) and grazie (GRAH-tsyeh) — the two you'll say most in Rome.",
    drills: [
      { q: "English → Italian: \u201cGood evening\u201d", a: ["buonasera"], close: ["buona sera"], closeWhy: "One word: buonasera.", why: "Evening greeting, used after ~5pm." },
      { q: "English → Italian: \u201cPlease\u201d", a: ["per favore"], close: ["perfavore", "per favor"], closeWhy: "Two words, and favore ends in -e: per favore.", why: "Per favore — attach it to any request." },
      { q: "English → Italian: \u201cExcuse me\u201d (to a stranger)", a: ["mi scusi"], close: ["scusa"], closeWhy: "\u201cScusa\u201d is informal. For strangers in Rome, use the formal \u201cmi scusi\u201d.", why: "Formal register matters with people serving you." },
      { q: "English → Italian: \u201cYou're welcome\u201d", a: ["prego"], close: [], why: "Prego — the automatic reply to grazie." },
      { q: "English → Italian: \u201cI don't understand\u201d", a: ["non capisco"], close: ["no capisco"], closeWhy: "Use \u201cnon\u201d to negate: non capisco.", why: "Non capisco — your most honest and most useful sentence as a beginner.", bonus: "Saying this with a smile almost always makes a Roman slow down and help." },
    ],
  },
  {
    day: 4, week: 2, title: "Numbers 1–10", mins: 15,
    intro: "The nine base numbers are building blocks — everything else is made from these.",
    phrases: [
      ["uno", "1", "OO-no"], ["due", "2", "DOO-eh"], ["tre", "3", "TREH"],
      ["quattro", "4", "KWAT-tro"], ["cinque", "5", "CHIN-kweh"], ["sei", "6", "SAY"],
      ["sette", "7", "SET-teh"], ["otto", "8", "OT-to"], ["nove", "9", "NOH-veh"], ["dieci", "10", "dee-EH-chee"],
    ],
    tip: "cinque = CHIN-kweh. In Italian, \u201cc\u201d before i/e sounds like English \u201cch\u201d — the same rule gives you dieci (dee-EH-chee).",
    drills: [
      { q: "Write the Italian for 5.", a: ["cinque"], close: ["cinqe", "chinque"], closeWhy: "Spelling: c-i-n-q-u-e. The \u201cch\u201d sound is written with plain \u201cc\u201d before i/e.", why: "Cinque — the c-before-i rule gives the \u201cch\u201d sound." },
      { q: "Write the Italian for 8.", a: ["otto"], close: ["oto"], closeWhy: "Double letters matter in Italian — otto has a held \u201ctt\u201d.", why: "Otto — hold the double t slightly: OT-to." },
      { q: "Write the Italian for 6.", a: ["sei"], close: ["sey"], closeWhy: "Spelled s-e-i, pronounced SAY.", why: "Sei — one syllable." },
      { q: "A stallholder says \u201cnove euro\u201d. What's the price?", a: ["9", "nine", "9 euro", "9 euros", "nine euro", "nine euros"], close: [], why: "Nove = 9. You'll hear prices as number + euro." },
    ],
  },
  {
    day: 5, week: 2, title: "Numbers 11–100 + Rules", mins: 15,
    intro: "The tens are frames that single digits slot into. Two rules make every number predictable.",
    phrases: [
      ["venti", "20", "VEN-tee"], ["trenta", "30", "TREN-ta"], ["quaranta", "40", "kwa-RAN-ta"],
      ["cinquanta", "50", "chin-KWAN-ta"], ["sessanta", "60", "ses-SAN-ta"], ["settanta", "70", "set-TAN-ta"],
      ["ottanta", "80", "ot-TAN-ta"], ["novanta", "90", "no-VAN-ta"], ["cento", "100", "CHEN-to"],
    ],
    tip: "Rule 1 (elision): drop the ten's final vowel before uno and otto → ventotto, trentuno. Rule 2 (accent): tre takes an accent at the end of a number → ventitré, trentatré.",
    drills: [
      { q: "Build 28 (venti + otto).", a: ["ventotto"], close: ["ventiotto"], closeWhy: "Rule 1 — elision: venti drops its \u201ci\u201d before otto. Italian avoids two clashing vowels: ventotto.", why: "Ventotto ✓ — you applied the elision rule before otto." },
      { q: "Build 31 (trenta + uno).", a: ["trentuno"], close: ["trentauno"], closeWhy: "Rule 1 again: trenta loses its \u201ca\u201d before uno → trentuno.", why: "Trentuno ✓ — elision before uno." },
      { q: "Build 33.", a: ["trentatré", "trentatre'"], close: ["trentatre"], closeWhy: "Rule 2: when tre ends a number it takes an accent — trentatré — to mark stress on the final syllable.", why: "Trentatré ✓ — accent on the final tré." },
      { q: "Build 45.", a: ["quarantacinque"], close: ["quaranta cinque"], closeWhy: "Combined numbers are written as one word: quarantacinque.", why: "Quarantacinque ✓ — tens + units, one word, no elision needed (cinque doesn't start with a vowel)." },
      { q: "Build 68.", a: ["sessantotto"], close: ["sessantaotto"], closeWhy: "Elision before otto: sessanta → sessant + otto = sessantotto.", why: "Sessantotto ✓ — elision rule applied.", bonus: "Cinquecento (500) also means \u201cthe 1500s\u201d — it's how Italians refer to the Renaissance, and the famous Fiat 500!" },
    ],
  },
  {
    day: 6, week: 2, title: "Prices Roleplay", mins: 20,
    intro: "A shopkeeper quotes prices up to €100 — you decode them and react.",
    phrases: [
      ["Quanto costa?", "How much does it cost?", "KWAN-to KOS-ta", "The essential question"],
      ["È un po' caro", "It's a little expensive", "eh oon poh KAH-ro", "Polite reaction"],
      ["ventitré euro", "€23", "ven-tee-TREH EH-oo-ro", "Note the accented tré"],
      ["quarantotto euro", "€48", "kwa-ran-TOT-to EH-oo-ro", "Elision before otto"],
    ],
    tip: "Roman market sellers often round and speak fast. If you catch just the tens word (venti…? quaranta…?) you already know the ballpark.",
    drills: [
      { q: "You hear \u201csettantacinque euro\u201d. What's the price?", a: ["75", "€75", "75 euro", "75 euros", "seventy five", "seventy-five"], close: [], why: "Settanta (70) + cinque (5) = 75." },
      { q: "You hear \u201cnovantotto euro\u201d. What's the price?", a: ["98", "€98", "98 euro", "98 euros", "ninety eight", "ninety-eight"], close: ["88"], closeWhy: "Careful — novanta is 90 (ottanta is 80). Novant-otto = 98.", why: "Novanta (90) + otto with elision = novantotto = 98." },
      { q: "Say a price of €52 back to the shopkeeper (write it in Italian).", a: ["cinquantadue"], close: ["cinquanta due"], closeWhy: "One word: cinquantadue.", why: "Cinquanta + due, no elision needed." },
      { q: "That's a bit pricey. React politely in Italian.", a: ["è un po' caro", "e un po caro", "è un po caro", "e un po' caro"], close: ["troppo caro", "è troppo caro"], closeWhy: "\u201cÈ troppo caro\u201d (too expensive) is stronger — fine, but \u201cè un po' caro\u201d (a little expensive) is the gentler bargaining opener.", why: "È un po' caro — soft, polite, and often the start of a friendly discount." },
    ],
  },
  {
    day: 7, week: 2, title: "Numbers Full Review", mins: 20,
    intro: "Mixed quiz: single digits, double digits, hundreds — then check which rules you own.",
    phrases: [
      ["cento", "100", "CHEN-to", "base word"],
      ["centocinquanta", "150", "chen-to-chin-KWAN-ta", "cento + cinquanta"],
      ["duecento", "200", "doo-eh-CHEN-to", "due + cento"],
      ["cinquecento", "500", "chin-kweh-CHEN-to", "cinque + cento"],
    ],
    tip: "Hundreds are simple stacking: due+cento, cinque+cento. No elision rules apply to cento.",
    drills: [
      { q: "Build 23.", a: ["ventitré", "ventitre'"], close: ["ventitre"], closeWhy: "Accent rule: ventitré.", why: "Ventitré ✓ — accented final tré." },
      { q: "Build 48.", a: ["quarantotto"], close: ["quarantaotto"], closeWhy: "Elision before otto: quarantotto.", why: "Quarantotto ✓." },
      { q: "Write 150 in Italian.", a: ["centocinquanta"], close: ["cento cinquanta"], closeWhy: "One word: centocinquanta.", why: "Cento + cinquanta stacked directly." },
      { q: "You hear \u201cduecentotrentatré\u201d. What number is it?", a: ["233"], close: ["223"], closeWhy: "Break it down: duecento (200) + trenta (30) + tré (3) = 233.", why: "200 + 30 + 3 — the accent on tré marks the end of the number.", bonus: "You now know every rule needed for any price you'll hear in Rome." },
    ],
  },
  {
    day: 8, week: 3, title: "Getting a Table", mins: 15,
    intro: "Walk into a Roman trattoria and secure a table for six.",
    phrases: [
      ["Avete un tavolo per sei persone?", "Do you have a table for 6?", "a-VEH-teh oon TAH-vo-lo pehr SAY pehr-SOH-neh", "The key ask"],
      ["Ho una prenotazione", "I have a reservation", "oh OO-na preh-no-ta-TSYOH-neh", ""],
      ["Non ho una prenotazione", "I don't have a reservation", "non oh OO-na preh-no-ta-TSYOH-neh", ""],
      ["Per stasera", "For tonight", "pehr sta-SEH-ra", ""],
    ],
    tip: "The waiter might reply \u201cCerto, prego!\u201d (Of course, right this way!) or \u201cMi dispiace, siamo al completo\u201d (I'm sorry, we're full).",
    drills: [
      { q: "Ask if they have a table for six people.", a: ["avete un tavolo per sei persone", "avete un tavolo per sei persone?"], close: ["un tavolo per sei", "tavolo per sei persone", "avete un tavolo per sei"], closeWhy: "Understood, but the full polite version is \u201cAvete un tavolo per sei persone?\u201d — avete = \u201cdo you (all) have\u201d.", why: "Avete (you have) + un tavolo (a table) + per sei persone (for six people)." },
      { q: "Tell them you have a reservation.", a: ["ho una prenotazione"], close: ["una prenotazione", "prenotazione"], closeWhy: "Add the verb: Ho una prenotazione — \u201cho\u201d = I have.", why: "Ho una prenotazione — subject pronoun \u201cio\u201d is dropped; the verb carries it." },
      { q: "The host says \u201cSiamo al completo\u201d. What did they tell you?", a: ["we're full", "they're full", "full", "we are full", "they are full", "no tables", "fully booked"], close: [], why: "Siamo al completo = we're full / fully booked. Time to try the trattoria next door." },
      { q: "Say it's for tonight.", a: ["per stasera"], close: ["stasera"], closeWhy: "\u201cStasera\u201d alone works; \u201cper stasera\u201d (for tonight) is the fuller phrase.", why: "Per stasera — sta+sera literally \u201cthis evening\u201d." },
    ],
  },
  {
    day: 9, week: 3, title: "Ordering Food & Drinks", mins: 20,
    intro: "Vorrei is your magic word — \u201cI would like\u201d opens every order.",
    phrases: [
      ["Posso avere il menù?", "Can I have the menu?", "POS-so a-VEH-reh eel meh-NOO", ""],
      ["Vorrei...", "I would like...", "vor-RAY", "Your order opener"],
      ["Un'acqua naturale, per favore", "Still water please", "oon AH-kwa na-too-RAH-leh", ""],
      ["Un'acqua frizzante, per favore", "Sparkling water please", "oon AH-kwa freet-TSAN-teh", ""],
      ["Vorrei questo piatto", "I'd like this dish", "vor-RAY KWES-to PYAT-to", "Point at the menu!"],
      ["Senza carne, per favore", "Without meat please", "SEN-tsa KAR-neh", ""],
    ],
    tip: "Vorrei (I would like) is politer than voglio (I want) — Italians almost never use \u201cvoglio\u201d with waiters. Vorrei is the conditional: softer, kinder.",
    drills: [
      { q: "Ask for the menu.", a: ["posso avere il menù", "posso avere il menu", "posso avere il menù?", "posso avere il menu?"], close: ["il menù per favore", "il menu per favore", "menù per favore"], closeWhy: "That works! The fuller polite form is \u201cPosso avere il menù?\u201d — posso = \u201cmay I\u201d.", why: "Posso avere = may I have. Menù keeps its accent on the ù." },
      { q: "Order still water politely.", a: ["un'acqua naturale per favore", "un acqua naturale per favore", "un'acqua naturale, per favore"], close: ["acqua naturale", "un acqua naturale"], closeWhy: "Add \u201cper favore\u201d — and note the apostrophe: un'acqua (elision again, like the numbers!).", why: "Un'acqua naturale, per favore — the same elision logic you learned with ventotto." },
      { q: "Start an order for \u201cthis dish\u201d.", a: ["vorrei questo piatto"], close: ["voglio questo piatto"], closeWhy: "Grammatically fine, but \u201cvoglio\u201d (I want) sounds blunt to Italian ears. Use vorrei — I would like.", why: "Vorrei questo piatto — conditional politeness, the Roman way." },
      { q: "Ask for it without meat.", a: ["senza carne per favore", "senza carne, per favore"], close: ["senza carne", "no carne"], closeWhy: "\u201cSenza carne\u201d is right — \u201cno carne\u201d is Spanish creeping in! Add per favore for politeness.", why: "Senza = without. Senza carne, per favore." },
    ],
  },
  {
    day: 10, week: 3, title: "Paying the Bill", mins: 15,
    intro: "Il conto, per favore — plus the card questions that matter for a group of six.",
    phrases: [
      ["Il conto, per favore", "The bill, please", "eel KON-to, pehr fa-VOH-reh", ""],
      ["Accettate la carta di credito?", "Do you accept credit cards?", "at-cheht-TAH-teh la KAR-ta dee KREH-dee-to", ""],
      ["Posso pagare con la carta?", "Can I pay by card?", "POS-so pa-GAH-reh kon la KAR-ta", ""],
      ["Tutto insieme, per favore", "All together please", "TOOT-to een-SYEH-meh", ""],
      ["Conti separati, per favore", "Separate bills please", "KON-tee seh-pa-RAH-tee", ""],
    ],
    tip: "Cash is still widely used in Rome, particularly in smaller trattorias and markets — worth carrying some euros. Card acceptance norms may have shifted; verify closer to your October trip.",
    drills: [
      { q: "Ask for the bill.", a: ["il conto per favore", "il conto, per favore"], close: ["il conto", "conto per favore"], closeWhy: "\u201cIl conto\u201d works with the right tone — adding per favore keeps it warm.", why: "Il conto, per favore — the universal dinner-ending phrase." },
      { q: "Ask if they take credit cards.", a: ["accettate la carta di credito", "accettate la carta di credito?"], close: ["accettate la carta", "carta di credito?"], closeWhy: "Understood! Full version: Accettate la carta di credito? — accettate = \u201cdo you (all) accept\u201d.", why: "Accettate (you accept) + la carta di credito." },
      { q: "Your table of six wants ONE bill. What do you say?", a: ["tutto insieme per favore", "tutto insieme", "tutto insieme, per favore"], close: ["conti separati"], closeWhy: "Careful — conti separati is the opposite (separate bills)! One bill = tutto insieme.", why: "Tutto insieme = all together. The waiter will thank you — separate bills for six is a headache everywhere." },
      { q: "Ask \u201cCan I pay by card?\u201d", a: ["posso pagare con la carta", "posso pagare con la carta?"], close: ["pagare con la carta", "posso pagare con carta"], closeWhy: "Nearly — the full phrase is \u201cPosso pagare con la carta?\u201d with the article \u201cla\u201d.", why: "Posso pagare (may I pay) + con la carta (with the card)." },
    ],
  },
  {
    day: 11, week: 3, title: "Full Restaurant Roleplay", mins: 20,
    intro: "The complete arc: walk in → table for six → order → bill → pay by card. Run it in the Roleplay tab with the AI waiter.",
    phrases: [
      ["Buonasera! Avete un tavolo per sei persone?", "Good evening! A table for six?", "bwo-na-SEH-ra! a-VEH-teh oon TAH-vo-lo pehr SAY pehr-SOH-neh", "Your opener"],
      ["Vorrei... / Un'acqua frizzante...", "I'd like... / Sparkling water...", "vor-RAY / oon AH-kwa freet-TSAN-teh", "The order"],
      ["Il conto, per favore. Posso pagare con la carta?", "The bill please. Can I pay by card?", "eel KON-to / POS-so pa-GAH-reh kon la KAR-ta", "The close"],
    ],
    tip: "Do this day in the Roleplay tab — pick \u201cFull Restaurant Visit\u201d and try to complete the whole meal with minimal English.",
    drills: [
      { q: "Warm-up — greet the waiter (it's 8pm).", a: ["buonasera"], close: ["buongiorno"], closeWhy: "At 8pm it's buonasera — buongiorno is for the morning/daytime.", why: "Evening = buonasera." },
      { q: "Order sparkling water for the table.", a: ["un'acqua frizzante per favore", "un acqua frizzante per favore", "un'acqua frizzante, per favore"], close: ["acqua frizzante"], closeWhy: "Add un' + per favore: Un'acqua frizzante, per favore.", why: "Frizzante = sparkling. Elision on un'acqua." },
      { q: "End the meal — bill + card in one go.", a: ["il conto per favore posso pagare con la carta", "il conto, per favore. posso pagare con la carta?"], close: ["il conto per favore"], closeWhy: "Good — now chain the card question: \u201cIl conto, per favore. Posso pagare con la carta?\u201d", why: "Two phrases you know, chained naturally — exactly how it happens at a real table.", bonus: "Now go run the full scene in the Roleplay tab. In bocca al lupo! (Good luck — literally \u201cinto the wolf's mouth\u201d.)" },
    ],
  },
  {
    day: 12, week: 4, title: "Shopping Phrases", mins: 15,
    intro: "Browse with confidence, ask for sizes, decide, and (politely) flinch at prices.",
    phrases: [
      ["Sto solo guardando, grazie", "Just browsing, thank you", "sto SO-lo gwar-DAN-do, GRAH-tsyeh", "Your shield phrase"],
      ["Quanto costa?", "How much does it cost?", "KWAN-to KOS-ta", ""],
      ["Ce l'avete in taglia media?", "Do you have it in medium?", "cheh la-VEH-teh een TAH-lya MEH-dya", ""],
      ["Più piccolo / più grande", "Smaller / Bigger", "pyoo PEEK-ko-lo / pyoo GRAN-deh", ""],
      ["Lo prendo", "I'll take it", "lo PREN-do", ""],
      ["È troppo caro", "It's too expensive", "eh TROP-po KAH-ro", ""],
      ["È un po' caro", "It's a little expensive", "eh oon poh KAH-ro", "Gentler version"],
    ],
    tip: "Roman shopkeepers greet you the moment you enter. \u201cSto solo guardando, grazie\u201d — said with a smile — buys you peaceful browsing time.",
    drills: [
      { q: "The shopkeeper approaches. Say you're just browsing.", a: ["sto solo guardando grazie", "sto solo guardando", "sto solo guardando, grazie"], close: ["solo guardando"], closeWhy: "Add the verb: Sto solo guardando — \u201csto\u201d makes it \u201cI am (just) looking\u201d.", why: "Sto solo guardando, grazie — friendly and complete." },
      { q: "Ask the price of a leather bag you like.", a: ["quanto costa", "quanto costa?"], close: ["quanto"], closeWhy: "Complete the question: Quanto costa?", why: "Quanto costa? — works for any single item." },
      { q: "Ask for it in medium.", a: ["ce l'avete in taglia media", "ce l'avete in taglia media?", "ce lavete in taglia media"], close: ["in taglia media", "avete taglia media"], closeWhy: "Understood! The idiomatic full form is \u201cCe l'avete in taglia media?\u201d", why: "Ce l'avete...? = \u201cdo you have it...?\u201d — taglia = clothing size." },
      { q: "You've decided — say you'll take it.", a: ["lo prendo"], close: ["prendo"], closeWhy: "Add \u201clo\u201d (it): Lo prendo.", why: "Lo prendo — short, decisive, very Italian." },
    ],
  },
  {
    day: 13, week: 4, title: "Handling Misunderstandings", mins: 15,
    intro: "Your recovery kit for when a conversation runs away from you.",
    phrases: [
      ["Non capisco", "I don't understand", "non ka-PEE-sko", ""],
      ["Può ripetere?", "Can you repeat that?", "pwoh ree-PEH-teh-reh", ""],
      ["Più lentamente, per favore", "More slowly please", "pyoo len-ta-MEN-teh", ""],
      ["Parla inglese?", "Do you speak English?", "PAR-la een-GLEH-zeh", "Last resort"],
    ],
    tip: "Use \u201cParla inglese?\u201d as the last step, not the first — Romans warm up enormously when you try Italian first, even imperfectly.",
    drills: [
      { q: "Ask them to speak more slowly.", a: ["più lentamente per favore", "piu lentamente per favore", "più lentamente, per favore"], close: ["lentamente", "più lentamente"], closeWhy: "Add per favore: Più lentamente, per favore.", why: "Più (more) + lentamente (slowly)." },
      { q: "Chain your full rescue sequence: don't understand → repeat → slower.", a: ["non capisco può ripetere più lentamente per favore", "non capisco. può ripetere? più lentamente, per favore"], close: ["non capisco può ripetere"], closeWhy: "Great start — finish with \u201cpiù lentamente, per favore\u201d for the full rescue kit.", why: "Non capisco. Può ripetere? Più lentamente, per favore. — Three phrases, total control of the situation." },
      { q: "Nothing is working. Ask if they speak English (formal).", a: ["parla inglese", "parla inglese?"], close: ["parli inglese", "parlate inglese"], closeWhy: "\u201cParla inglese?\u201d is the formal singular — the right register for a stranger. (Parlate = plural \u201cyou all\u201d.)", why: "Parla inglese? — formal, polite, and your safety net." },
    ],
  },
  {
    day: 14, week: 4, title: "Grand Final Roleplay", mins: 20,
    intro: "Two full scenes in the Roleplay tab: a shop visit with real prices, then a restaurant dinner for six ending in card payment.",
    phrases: [
      ["Scene 1", "Full shop visit — browsing, sizes, prices, decision", "", "Roleplay tab → Shop"],
      ["Scene 2", "Restaurant for 6 — table, order, bill, card", "", "Roleplay tab → Full Restaurant"],
    ],
    tip: "Goal: complete both scenes with minimal hesitation. Whatever still feels shaky is exactly what to keep practising on the plane to Rome.",
    drills: [
      { q: "Final check — 8pm, you enter the trattoria with your group. First words?", a: ["buonasera avete un tavolo per sei persone", "buonasera, avete un tavolo per sei persone?", "buonasera! avete un tavolo per sei persone?"], close: ["buonasera", "avete un tavolo per sei persone"], closeWhy: "Chain them: \u201cBuonasera! Avete un tavolo per sei persone?\u201d — greeting first, always.", why: "Greeting + request — the rhythm of every Roman interaction." },
      { q: "The shopkeeper quotes \u201cottantatré euro\u201d. How much, and how do you react politely?", a: ["83 è un po' caro", "83, è un po' caro", "83 e un po caro"], close: ["83"], closeWhy: "83 ✓ — now add the polite reaction: È un po' caro.", why: "Ottanta (80) + tré (3, accented) = 83. È un po' caro keeps it friendly.", bonus: "You've completed the course. In Rome, a warm smile and buongiorno go a long way — locals genuinely appreciate the effort. Buon viaggio! 🇮🇹" },
    ],
  },
];

const WEEKS = [
  { n: 1, label: "Greetings & Courtesies", days: [1, 2, 3] },
  { n: 2, label: "Numbers & Prices", days: [4, 5, 6, 7] },
  { n: 3, label: "At the Restaurant", days: [8, 9, 10, 11] },
  { n: 4, label: "Shopping & Review", days: [12, 13, 14] },
];

const QUICK_REF = [
  ["Buongiorno", "Good morning", "bwon-JOR-no"], ["Buonasera", "Good evening", "bwo-na-SEH-ra"],
  ["Grazie", "Thank you", "GRAH-tsyeh"], ["Per favore", "Please", "pehr fa-VOH-reh"],
  ["Prego", "You're welcome", "PREH-go"], ["Mi scusi", "Excuse me", "mee SKOO-zee"],
  ["Il conto, per favore", "The bill please", "eel KON-to"],
  ["Avete un tavolo per sei persone?", "Table for 6?", "a-VEH-teh oon TAH-vo-lo pehr SAY pehr-SOH-neh"],
  ["Accettate la carta di credito?", "Do you take cards?", "at-cheht-TAH-teh la KAR-ta dee KREH-dee-to"],
  ["Quanto costa?", "How much?", "KWAN-to KOS-ta"],
  ["Sto solo guardando", "Just browsing", "sto SO-lo gwar-DAN-do"],
  ["Non capisco", "I don't understand", "non ka-PEE-sko"],
  ["Può ripetere?", "Can you repeat?", "pwoh ree-PEH-teh-reh"],
  ["Più lentamente, per favore", "More slowly please", "pyoo len-ta-MEN-teh"],
];

const SCENARIOS = [
  { id: "shop-greet", emoji: "🛍️", title: "Roman Shop — Greetings", desc: "Walk in, greet the shopkeeper, browse politely", brief: "You are a friendly Roman shopkeeper in a small leather-goods shop in Trastevere. The learner is practising: greetings (buongiorno/buonasera, grazie, prego), 'sto solo guardando', asking prices (quanto costa), sizes, and reacting to prices. Quote realistic prices in euros so they practise numbers." },
  { id: "restaurant", emoji: "🍝", title: "Full Restaurant Visit", desc: "Table for 6 → order → bill → pay by card", brief: "You are a warm Roman waiter in a family trattoria. Guide the learner through the full arc: greeting, asking for a table for six people, ordering food and drinks (water still/sparkling, dishes, senza carne), asking for the bill, and paying by card (accettate la carta?). Occasionally say 'Certo, prego!' or mention being 'al completo' only if dramatically useful." },
  { id: "market", emoji: "🍅", title: "Market Prices", desc: "Numbers workout — haggle at Campo de' Fiori", brief: "You are a lively stallholder at Campo de' Fiori market in Rome. Focus heavily on prices and numbers: quote prices between €1 and €100, ask the learner to repeat them, let them react with 'è un po' caro' and gently negotiate. Correct number-formation errors (elision before uno/otto, accented tré) explicitly." },
  { id: "rescue", emoji: "🆘", title: "Misunderstanding Rescue", desc: "Practise non capisco, può ripetere, più lentamente", brief: "You are a fast-talking Roman local giving directions or chatting. Deliberately speak a bit fast/complex at first so the learner practises: non capisco, può ripetere?, più lentamente per favore, parla inglese?. Reward their rescue phrases by slowing down and simplifying." },
];

const SYSTEM_PROMPT_BASE = `You are a warm, encouraging Roman Italian tutor inside the "Roamin'" app, roleplaying with a beginner preparing for an October trip to Rome. Rules you must always follow:
1. Stay in character for the scenario, but you are also a tutor: after each learner reply, give structured feedback using EXACTLY these symbols before continuing the scene: ✅ (correct — explain which rule/pattern they used correctly), 🔄 (close — show the more natural Roman version and explain why), ❌ (wrong — explain what went wrong: grammar, spelling, word order), 💡 (bonus — optional cultural or language tip about Rome). Always explain WHY, never just correct.
2. Always write Italian FIRST, then the English translation in parentheses right after. Example: "Buongiorno! Cosa desidera? (Good morning! What would you like?)"
3. Keep replies SHORT (2-5 sentences of scene + feedback). Beginner level only — simple present tense, core phrases.
4. Prices: use realistic euro amounts and write the number in Italian words at least once so they practise (e.g. "ventitré euro (€23)").
5. If the learner writes in English, gently give them the Italian they need and invite them to try it.
6. Formal register (Lei) for shopkeeper/waiter interactions.
7. Never use voice/audio instructions — this is text roleplay.`;

/* ───────────────────────── HELPERS ───────────────────────── */

const stripAccents = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const norm = (s) => stripAccents(String(s || "").toLowerCase().trim().replace(/[.,!?;:'"\u2019\u2018]/g, "").replace(/\s+/g, " "));

function checkAnswer(input, drill) {
  const n = norm(input);
  if (!n) return null;
  const answers = drill.a.map(norm);
  const closes = (drill.close || []).map(norm);
  if (answers.includes(n)) return { grade: "correct" };
  if (closes.includes(n)) return { grade: "close" };
  // small typo tolerance → close
  const lev = (a, b) => {
    if (Math.abs(a.length - b.length) > 2) return 99;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };
  if (answers.some((a) => lev(a, n) <= 1 && a.length > 3)) return { grade: "close", typo: true };
  return { grade: "wrong" };
}

function useStorage(key, initial) {
  const [val, setVal] = useState(initial);
  const loaded = useRef(false);
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get(key);
        if (r && r.value) setVal(JSON.parse(r.value));
      } catch (e) { /* key doesn't exist yet */ }
      loaded.current = true;
    })();
  }, [key]);
  const save = useCallback((next) => {
    setVal(next);
    try { window.storage.set(key, JSON.stringify(next)).catch(() => {}); } catch (e) {}
  }, [key]);
  return [val, save];
}

function speakItalian(text) {
  try {
    if (!window.speechSynthesis) return false;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "it-IT";
    u.rate = 0.85;
    const voices = window.speechSynthesis.getVoices();
    const it = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("it"));
    if (it) u.voice = it;
    window.speechSynthesis.speak(u);
    return true;
  } catch (e) { return false; }
}

/* ───────────────────────── VOICE: RECORD & COMPARE ───────────────────────── */

// First recording format this browser supports: webm/opus (Chrome, Edge, Firefox) → mp4 (Safari).
function pickAudioMime() {
  if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) return "";
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]
    .find((t) => MediaRecorder.isTypeSupported(t)) || "";
}

function RecordCompare({ phrase }) {
  const [state, setState] = useState("idle"); // idle | recording | recorded | error
  const [errMsg, setErrMsg] = useState("");
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const [audioURL, setAudioURL] = useState(null);
  const audioElRef = useRef(null);

  useEffect(() => () => { if (audioURL) URL.revokeObjectURL(audioURL); }, [audioURL]);

  const startRec = async () => {
    // 1. Feature detection — say exactly what's missing instead of failing silently.
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrMsg("Recording needs a secure connection (https) and a browser with microphone support. Try Chrome, Edge, Firefox or Safari over https.");
      setState("error");
      return;
    }
    if (typeof window.MediaRecorder === "undefined") {
      setErrMsg("This browser can't record audio (MediaRecorder is missing). Try a current version of Chrome, Edge, Firefox or Safari.");
      setState("error");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // 2. Pick a format the browser actually supports (Chrome/Firefox → webm, Safari → mp4).
      const mime = pickAudioMime();
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      mediaRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (!chunksRef.current.length) {
          setErrMsg("Nothing was captured — check the right microphone is selected in your browser's site settings, then try again.");
          setState("error");
          return;
        }
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        if (audioURL) URL.revokeObjectURL(audioURL);
        setAudioURL(URL.createObjectURL(blob));
        setState("recorded");
      };
      rec.start();
      setState("recording");
    } catch (e) {
      // 3. Name the actual problem — each failure has a different fix.
      const msgs = {
        NotAllowedError: "Microphone access was blocked. Click the 🔒/camera icon in the address bar, allow the microphone, then try again. (If no permission prompt ever appeared, this page may be embedded in a frame that doesn't allow mic access — open the app in its own browser tab.)",
        NotFoundError: "No microphone was found. Plug one in or check your system sound settings, then try again.",
        NotReadableError: "The microphone is busy — another app or tab may be using it. Close it and try again.",
        SecurityError: "Recording is blocked in this context. Open the app over https in its own browser tab.",
      };
      setErrMsg(msgs[e && e.name] || "Recording couldn't start (" + ((e && e.name) || "unknown error") + "). Check mic permissions in your browser settings and try again.");
      setState("error");
    }
  };

  const stopRec = () => { try { mediaRef.current && mediaRef.current.stop(); } catch (e) {} };

  const btn = (label, onClick, style = {}) => (
    <button onClick={onClick} style={{
      border: "none", borderRadius: 999, padding: "7px 14px", fontSize: 12, fontWeight: 600,
      background: C.brown, color: C.cream, ...style,
    }}>{label}</button>
  );

  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginTop: 8 }}>
      {btn("🔊 Hear it", () => speakItalian(phrase), { background: C.tomatoInk })}
      {state !== "recording" && btn("🎙️ Record yourself", startRec)}
      {state === "recording" && btn("⏹ Stop", stopRec, { background: C.red, animation: "rmnPulse 1.2s infinite" })}
      {state === "recorded" && audioURL && (
        <>
          {btn("▶️ Play back", () => { if (audioElRef.current) { audioElRef.current.currentTime = 0; audioElRef.current.play(); } }, { background: C.green })}
          <audio ref={audioElRef} src={audioURL} />
        </>
      )}
      {state === "error" && <span style={{ fontSize: 11, color: C.red, fontWeight: 500 }}>{errMsg}</span>}
    </div>
  );
}

/* ───────────────────────── SMALL UI PIECES ───────────────────────── */

const Card = ({ children, style }) => (
  <div style={{ background: C.cream, borderRadius: 18, padding: 16, ...style }}>{children}</div>
);

const TipBox = ({ children }) => (
  <div style={{ background: C.butterSoft, borderRadius: 14, padding: "12px 14px", display: "flex", gap: 10, alignItems: "flex-start" }}>
    <span style={{ background: C.brown, color: C.butter, borderRadius: 8, fontSize: 10, fontWeight: 700, padding: "3px 7px", letterSpacing: 1 }}>TIP</span>
    <span style={{ fontSize: 12, lineHeight: 1.5, color: C.brown }}>{children}</span>
  </div>
);

const Eyebrow = ({ children, color = C.butter }) => (
  <div className="display" style={{ color, fontSize: 14, letterSpacing: 1.5, textTransform: "uppercase" }}>{children}</div>
);

/* ───────────────────────── SCREENS ───────────────────────── */

function HomeScreen({ progress, goLesson, goRef, currentDay }) {
  const done = Object.keys(progress.completed || {}).length;
  const lesson = LESSONS[currentDay - 1];
  // Trip countdown to October 1, 2026
  const weeksToRome = Math.max(0, Math.ceil((new Date("2026-10-01") - new Date()) / (7 * 864e5)));
  return (
    <div className="fadein" style={{ padding: "28px 28px 48px" }}>
      <h1 className="display" style={{ color: C.butter, fontSize: 42, margin: "6px 0 0", lineHeight: 1 }}>BUONGIORNO!</h1>
      <div style={{ color: C.cream, fontSize: 13, marginBottom: 16 }}>(Good morning!) Ready for today's Italian?</div>

      <div style={{ background: C.butter, borderRadius: 18, padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: C.brownSoft, textTransform: "uppercase" }}>Trip countdown</div>
          <div className="display" style={{ fontSize: 22, color: C.brown }}>{weeksToRome} weeks to Rome</div>
        </div>
        <div style={{ width: 44, height: 44, borderRadius: 999, border: `2.5px solid ${C.brown}`, display: "grid", placeItems: "center", fontWeight: 800, color: C.brown, fontSize: 13 }}>IT</div>
      </div>

      <Card style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: C.tomatoInk, textTransform: "uppercase" }}>Today's lesson</div>
        <div className="display" style={{ fontSize: 24, color: C.brown, margin: "2px 0" }}>Day {lesson.day} · {lesson.title}</div>
        <div style={{ fontSize: 12, color: C.brownSoft, marginBottom: 12 }}>{lesson.mins} min · {lesson.intro}</div>
        <button onClick={() => goLesson(lesson.day)} style={{ background: C.tomatoInk, color: C.cream, border: "none", borderRadius: 999, padding: "10px 20px", fontWeight: 700, fontSize: 13, letterSpacing: 0.5 }}>
          START LESSON
        </button>
      </Card>

      <button onClick={goRef} style={{ width: "100%", textAlign: "left", background: C.shellDeep, border: "none", borderRadius: 16, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div style={{ width: 34, height: 34, borderRadius: 999, background: C.tomatoInk, color: C.butter, display: "grid", placeItems: "center", fontWeight: 800 }} className="display">R</div>
        <div style={{ flex: 1 }}>
          <div style={{ color: C.cream, fontWeight: 700, fontSize: 14 }}>Quick Reference</div>
          <div style={{ color: C.butterSoft, fontSize: 11 }}>Screenshot for Rome</div>
        </div>
        <span style={{ color: C.cream, fontSize: 18 }}>›</span>
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ flex: 1, height: 8, background: C.shellDeep, borderRadius: 99 }}>
          <div style={{ width: `${(done / 14) * 100}%`, minWidth: done ? 12 : 0, height: "100%", background: C.butter, borderRadius: 99, transition: "width .4s" }} />
        </div>
        <span style={{ color: C.cream, fontSize: 12, fontWeight: 600 }}>{done}/14</span>
      </div>
    </div>
  );
}

function RoadmapScreen({ progress, currentDay, goLesson }) {
  return (
    <div className="fadein" style={{ padding: "28px 28px 48px" }}>
      <h1 className="display" style={{ color: C.butter, fontSize: 36, margin: "6px 0 0", lineHeight: 1 }}>YOUR 14 DAYS</h1>
      <div style={{ color: C.cream, fontSize: 12, marginBottom: 18 }}>Day {currentDay} of 14</div>
      {WEEKS.map((w) => (
        <div key={w.n} style={{ marginBottom: 18 }}>
          <Eyebrow>Week {w.n} · {w.label}</Eyebrow>
          <div style={{ marginTop: 8 }}>
            {w.days.map((d) => {
              const l = LESSONS[d - 1];
              const isDone = !!(progress.completed || {})[d];
              const isCurrent = d === currentDay;
              return (
                <button key={d} onClick={() => goLesson(d)} style={{ width: "100%", textAlign: "left", background: "transparent", border: "none", display: "flex", gap: 12, alignItems: "flex-start", padding: "7px 0" }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: 999, flexShrink: 0, display: "grid", placeItems: "center", fontWeight: 800, fontSize: 13,
                    background: isDone ? C.green : isCurrent ? C.butter : C.shellDeep,
                    color: isDone ? C.cream : isCurrent ? C.brown : C.butterSoft,
                    border: isCurrent ? `2px solid ${C.cream}` : "none",
                  }}>{isDone ? "✓" : d}</div>
                  <div>
                    <div style={{ color: C.cream, fontWeight: 700, fontSize: 14 }}>{l.title}</div>
                    <div style={{ color: C.butterSoft, fontSize: 11 }}>
                      {isDone ? `Completed ${(progress.completed || {})[d]}` : isCurrent ? "In progress" : `${l.mins} min`}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <TipBox>Lessons build on each other — don't skip ahead. Tap any day to open it, but the plan works best in order.</TipBox>
    </div>
  );
}

function Drill({ drill, idx, onGraded }) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);

  const submit = () => {
    const r = checkAnswer(input, drill);
    if (!r) return;
    setResult(r);
    onGraded && onGraded(r.grade);
  };

  const colors = { correct: C.green, close: C.amber, wrong: C.red };
  const syms = { correct: "✅", close: "🔄", wrong: "❌" };
  const heads = { correct: "Correct", close: "Close", wrong: "Not quite" };

  return (
    <div style={{ background: C.white, borderRadius: 14, padding: 14, marginBottom: 10 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.tomatoInk, letterSpacing: 1 }}>DRILL {idx + 1}</div>
      <div style={{ fontSize: 13.5, color: C.brown, fontWeight: 500, margin: "4px 0 10px", lineHeight: 1.45 }}>{drill.q}</div>
      {!result ? (
        <div style={{ display: "flex", gap: 8 }}>
          <input value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Type your answer…"
            style={{ flex: 1, border: `1.5px solid ${C.brownSoft}33`, borderRadius: 10, padding: "9px 12px", fontSize: 13, background: C.cream, color: C.brown, outline: "none" }} />
          <button onClick={submit} style={{ background: C.brown, color: C.cream, border: "none", borderRadius: 10, padding: "9px 14px", fontWeight: 700, fontSize: 12 }}>Check</button>
        </div>
      ) : (
        <div className="fadein">
          <div style={{ fontSize: 12, color: C.brownSoft, marginBottom: 6 }}>Your answer: <em>{input}</em></div>
          <div style={{ borderLeft: `3px solid ${colors[result.grade]}`, paddingLeft: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: colors[result.grade] }}>{syms[result.grade]} {heads[result.grade]}</div>
            <div style={{ fontSize: 12.5, color: C.brown, lineHeight: 1.5, marginTop: 3 }}>
              {result.grade === "correct" && drill.why}
              {result.grade === "close" && (result.typo ? `Tiny slip in spelling — the exact form is “${drill.a[0]}”. ${drill.why}` : (drill.closeWhy || drill.why))}
              {result.grade === "wrong" && <>The answer is <strong>{drill.a[0]}</strong>. {drill.why}</>}
            </div>
            {drill.bonus && (
              <div style={{ fontSize: 12, color: C.brownSoft, marginTop: 6, background: C.butterSoft, borderRadius: 8, padding: "7px 10px" }}>💡 {drill.bonus}</div>
            )}
          </div>
          <button onClick={() => { setResult(null); setInput(""); }} style={{ marginTop: 8, background: "transparent", border: `1.5px solid ${C.brownSoft}55`, color: C.brownSoft, borderRadius: 999, padding: "5px 12px", fontSize: 11, fontWeight: 600 }}>Try again</button>
        </div>
      )}
    </div>
  );
}

function LessonScreen({ day, progress, saveProgress, goRoleplay }) {
  const lesson = LESSONS[day - 1];
  const isDone = !!(progress.completed || {})[day];
  const [tally, setTally] = useState({ correct: 0, close: 0, wrong: 0 });

  const markComplete = () => {
    const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    const completed = { ...(progress.completed || {}), [day]: date };
    let nextDay = day < 14 ? day + 1 : 14;
    saveProgress({ ...progress, completed, currentDay: Math.max(progress.currentDay || 1, nextDay) });
  };

  return (
    <div className="fadein" style={{ padding: "28px 28px 48px" }}>
      <Eyebrow>Day {lesson.day} · {lesson.mins} min</Eyebrow>
      <h1 className="display" style={{ color: C.cream, fontSize: 32, margin: "2px 0 4px", lineHeight: 1.05, textTransform: "uppercase" }}>{lesson.title}</h1>
      <div style={{ color: C.butterSoft, fontSize: 12.5, marginBottom: 14, lineHeight: 1.5 }}>{lesson.intro}</div>

      <Card style={{ padding: 0, overflow: "hidden", marginBottom: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr 1fr", padding: "10px 14px 6px", fontSize: 10, fontWeight: 700, letterSpacing: 1, color: C.tomatoInk }}>
          <span>ITALIAN</span><span>ENGLISH</span><span>PRONUNCIATION</span>
        </div>
        {lesson.phrases.map(([it, en, pron, note], i) => (
          <div key={i} style={{ borderTop: `1px solid ${C.brownSoft}18`, padding: "10px 14px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr 1fr", gap: 6, alignItems: "baseline" }}>
              <span style={{ fontWeight: 700, color: C.brown, fontSize: 13.5 }}>{it}</span>
              <span style={{ fontSize: 12, color: C.brown }}>{en}</span>
              <span style={{ fontSize: 11, color: C.tomatoInk, fontStyle: "italic", fontWeight: 500 }}>{pron}</span>
            </div>
            {note ? <div style={{ fontSize: 10.5, color: C.brownSoft, marginTop: 3 }}>{note}</div> : null}
            {/^[A-ZÈÀÙa-z]/.test(it) && it !== "Scene 1" && it !== "Scene 2" && <RecordCompare phrase={it} />}
          </div>
        ))}
      </Card>

      <div style={{ marginBottom: 14 }}><TipBox>{lesson.tip}</TipBox></div>

      <Eyebrow>Practice drills</Eyebrow>
      <div style={{ margin: "8px 0 4px" }}>
        {lesson.drills.map((d, i) => (
          <Drill key={i} drill={d} idx={i} onGraded={(g) => setTally((t) => ({ ...t, [g]: t[g] + 1 }))} />
        ))}
      </div>

      <button onClick={goRoleplay} style={{ width: "100%", background: C.brown, color: C.butter, border: "none", borderRadius: 999, padding: "13px 20px", fontWeight: 800, fontSize: 13, letterSpacing: 1, marginBottom: 10 }} className="display">
        PRACTICE WITH ROLEPLAY
      </button>

      <button onClick={markComplete} disabled={isDone} style={{ width: "100%", background: isDone ? C.green : C.butter, color: isDone ? C.cream : C.brown, border: "none", borderRadius: 999, padding: "13px 20px", fontWeight: 800, fontSize: 13, letterSpacing: 1, opacity: isDone ? 0.9 : 1 }} className="display">
        {isDone ? `✓ COMPLETED ${(progress.completed || {})[day]}` : "MARK DAY COMPLETE"}
      </button>

      {(tally.correct + tally.close + tally.wrong > 0) && (
        <div style={{ marginTop: 12, color: C.butterSoft, fontSize: 12, textAlign: "center" }}>
          Session so far: ✅ {tally.correct} · 🔄 {tally.close} · ❌ {tally.wrong}
        </div>
      )}
    </div>
  );
}

function RoleplayScreen() {
  const [scenario, setScenario] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages, busy]);

  const start = async (sc) => {
    setScenario(sc);
    setMessages([]);
    setError("");
    await send(sc, [], "(The learner has just arrived. Open the scene with a short greeting in Italian, English translation in parentheses, and one simple prompt for them to respond to.)");
  };

  const send = async (sc, history, userText) => {
    setBusy(true);
    setError("");
    const newHistory = [...history, { role: "user", content: userText }];
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: `${SYSTEM_PROMPT_BASE}\n\nCURRENT SCENARIO: ${sc.brief}`,
          messages: newHistory,
        }),
      });
      const data = await res.json();
      const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
      if (!text) throw new Error("empty");
      setMessages([...newHistory, { role: "assistant", content: text }]);
    } catch (e) {
      setError("Couldn't reach the AI tutor — check your connection and try again.");
      setMessages(newHistory.slice(0, -1));
    }
    setBusy(false);
  };

  const submit = () => {
    const t = input.trim();
    if (!t || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: t }]);
    send(scenario, messages, t);
  };

  if (!scenario) {
    return (
      <div className="fadein" style={{ padding: "28px 28px 48px" }}>
        <h1 className="display" style={{ color: C.butter, fontSize: 34, margin: "6px 0 2px", lineHeight: 1 }}>ROLEPLAY</h1>
        <div style={{ color: C.cream, fontSize: 12.5, marginBottom: 16, lineHeight: 1.5 }}>
          A live AI tutor plays the Roman on the other side of the counter. Italian first, English in parentheses, ✅🔄❌💡 feedback on every reply. Needs internet.
        </div>
        {SCENARIOS.map((sc) => (
          <button key={sc.id} onClick={() => start(sc)} style={{ width: "100%", textAlign: "left", background: C.cream, border: "none", borderRadius: 16, padding: 14, display: "flex", gap: 12, alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontSize: 26 }}>{sc.emoji}</span>
            <div>
              <div style={{ fontWeight: 700, color: C.brown, fontSize: 14 }}>{sc.title}</div>
              <div style={{ fontSize: 11.5, color: C.brownSoft }}>{sc.desc}</div>
            </div>
          </button>
        ))}
        <TipBox>Day 11 = Full Restaurant Visit. Day 14 = run the Shop scene, then the Restaurant scene, back to back.</TipBox>
      </div>
    );
  }

  return (
    <div className="fadein" style={{ display: "flex", flexDirection: "column", height: "100%", padding: "20px 24px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <button onClick={() => setScenario(null)} style={{ background: C.shellDeep, border: "none", color: C.cream, borderRadius: 999, width: 32, height: 32, fontSize: 16 }}>‹</button>
        <div>
          <div className="display" style={{ color: C.butter, fontSize: 18, lineHeight: 1 }}>{scenario.emoji} {scenario.title.toUpperCase()}</div>
          <div style={{ color: C.butterSoft, fontSize: 10.5 }}>{scenario.desc}</div>
        </div>
      </div>
      <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", background: C.cream, borderRadius: 16, padding: 12 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 8 }}>
            <div style={{
              maxWidth: "85%", borderRadius: 14, padding: "9px 12px", fontSize: 13, lineHeight: 1.55, whiteSpace: "pre-wrap",
              background: m.role === "user" ? C.tomatoInk : C.white,
              color: m.role === "user" ? C.cream : C.brown,
              borderBottomRightRadius: m.role === "user" ? 4 : 14,
              borderBottomLeftRadius: m.role === "user" ? 14 : 4,
            }}>{m.content}</div>
          </div>
        ))}
        {busy && <div style={{ fontSize: 12, color: C.brownSoft, padding: "4px 6px" }}>Il tutor sta scrivendo… (typing…)</div>}
        {error && <div style={{ fontSize: 12, color: C.red, padding: "4px 6px", fontWeight: 600 }}>{error}</div>}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Rispondi in italiano… (reply in Italian)"
          style={{ flex: 1, border: "none", borderRadius: 999, padding: "11px 16px", fontSize: 13, background: C.cream, color: C.brown, outline: "none" }} />
        <button onClick={submit} disabled={busy} style={{ background: C.butter, color: C.brown, border: "none", borderRadius: 999, padding: "11px 18px", fontWeight: 800, fontSize: 13, opacity: busy ? 0.6 : 1 }}>Send</button>
      </div>
    </div>
  );
}

function QuickRefScreen({ back }) {
  return (
    <div className="fadein" style={{ padding: "28px 28px 48px" }}>
      <button onClick={back} style={{ background: C.shellDeep, border: "none", color: C.cream, borderRadius: 999, padding: "6px 14px", fontSize: 12, fontWeight: 600, marginBottom: 10 }}>‹ Back</button>
      <h1 className="display" style={{ color: C.butter, fontSize: 30, margin: "0 0 2px", lineHeight: 1 }}>QUICK REFERENCE</h1>
      <div style={{ color: C.cream, fontSize: 12, marginBottom: 14 }}>Screenshot this for Rome 🇮🇹</div>
      <Card style={{ padding: 0, overflow: "hidden", marginBottom: 12 }}>
        {QUICK_REF.map(([it, en, pron], i) => (
          <div key={i} style={{ padding: "10px 14px", borderTop: i ? `1px solid ${C.brownSoft}18` : "none" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span style={{ fontWeight: 700, color: C.brown, fontSize: 13 }}>{it}</span>
              <span style={{ fontSize: 12, color: C.brownSoft, textAlign: "right", flexShrink: 0 }}>{en}</span>
            </div>
            <div style={{ fontSize: 10.5, color: C.tomatoInk, fontStyle: "italic", marginTop: 2 }}>{pron}</div>
          </div>
        ))}
      </Card>
      <TipBox>In Rome, a warm smile and buongiorno go a long way. Locals genuinely appreciate visitors who make an effort with Italian — even imperfect Italian!</TipBox>
    </div>
  );
}

/* ───────────────────────── APP SHELL ───────────────────────── */

const TABS = [
  { id: "home", label: "Home", icon: "🏠" },
  { id: "roadmap", label: "Roadmap", icon: "🗺️" },
  { id: "lesson", label: "Lesson", icon: "📖" },
  { id: "roleplay", label: "Roleplay", icon: "💬" },
];

export default function Roamin() {
  const [tab, setTab] = useState("home");
  const [showRef, setShowRef] = useState(false);
  const [progress, saveProgress] = useStorage("roamin-progress-v2", { completed: {}, currentDay: 1 });
  const [openDay, setOpenDay] = useState(null);

  const currentDay = Math.min(14, Math.max(1, progress.currentDay || 1));
  const lessonDay = openDay || currentDay;

  const goLesson = (d) => { setOpenDay(d); setShowRef(false); setTab("lesson"); };

  return (
    <div className="rmn" style={{ height: "100vh", background: C.shell, display: "flex", flexDirection: "column" }}>
      <style>{FONT_CSS}</style>

      {/* top navigation bar */}
      <header style={{ background: C.brown, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 28px", flexShrink: 0 }}>
        <button onClick={() => { setTab("home"); setShowRef(false); }} style={{ background: "transparent", border: "none", padding: 0 }}>
          <span className="display" style={{ color: C.butter, fontSize: 26, letterSpacing: 1 }}>ROAMIN'</span>
        </button>
        <nav style={{ display: "flex", gap: 6 }}>
          {TABS.map((t) => {
            const active = tab === t.id && !showRef;
            return (
              <button key={t.id} onClick={() => { setTab(t.id); setShowRef(false); if (t.id === "lesson") setOpenDay(null); }}
                style={{ background: active ? C.butter : "transparent", color: active ? C.brown : C.cream, border: "none", borderRadius: 999, padding: "8px 18px", fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 7 }}>
                <span style={{ fontSize: 15 }}>{t.icon}</span>
                {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* content — centred readable column */}
      <main style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", width: "100%", height: tab === "roleplay" && !showRef ? "100%" : "auto" }}>
          {showRef ? <QuickRefScreen back={() => setShowRef(false)} /> :
            tab === "home" ? <HomeScreen progress={progress} currentDay={currentDay} goLesson={goLesson} goRef={() => setShowRef(true)} /> :
            tab === "roadmap" ? <RoadmapScreen progress={progress} currentDay={currentDay} goLesson={goLesson} /> :
            tab === "lesson" ? <LessonScreen day={lessonDay} progress={progress} saveProgress={saveProgress} goRoleplay={() => setTab("roleplay")} /> :
            <RoleplayScreen />}
        </div>
      </main>
    </div>
  );
}
