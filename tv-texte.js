/* Redaktion fuer Stunden-News und Ticker. Alle Ergebnisse, Zahlen und Namen kommen aus den echten Daten,
   Rubriken wie Wetter oder Geruecht sind erkennbar Spass. Bereits gezeigte Texte werden gemerkt und erst wiederholt, wenn alle dran waren. */
window.Texte=(()=>{
"use strict";
const {norm,fmtDur,fmtDurShort,toMin}=BSM;
const kurz=g=>String(g).replace(/\s*\(Tisch \d+\)$/,"");
const und=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" und "+a[a.length-1];
/* ---------- Gedaechtnis ---------- */
const KEY="bsm_texte_v1";let M={u:{},n:null};try{M=Object.assign(M,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(M));}catch(e){}};
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return h.toString(36);};
// nimmt aus der Liste einen der am seltensten gezeigten Texte
function pick(list){const L=list.filter(Boolean);if(!L.length)return null;const c=L.map(x=>M.u[hash(typeof x==="string"?x:x.id)]||0),m=Math.min(...c),k=L.filter((x,i)=>c[i]===m),x=k[Math.random()*k.length|0];
  const h=hash(typeof x==="string"?x:x.id);M.u[h]=(M.u[h]||0)+1;return typeof x==="string"?x:x.t;}
const fill=(t,o)=>t&&t.replace(/\{(\w+)\}/g,(m,k)=>o[k]==null?"":o[k]);
const say=(list,o)=>fill(pick(list),o||{});

/* ---------- Sprueche zu den Spielen: w Sieg, l laeuft, s startet gleich ---------- */
const G={
"Dune Imperium":{w:["Das Spice fließt in Richtung {w}: Dune Imperium ist entschieden!","Wer das Spice kontrolliert, kontrolliert den Marathon. Dune Imperium geht an {w}!","Der Wüstenthron hat ein neues Schild an der Lehne: {w}!","Sandwürmer verneigen sich: Dune Imperium geht an {w}!"],
  l:["Auf Arrakis wird gerade um jedes Körnchen Spice gefeilscht. Bitte rhythmuslos laufen!","Dune Imperium läuft: viel Sand, viele Intrigen, wenig Schatten.","Agenten sind unterwegs, Allianzen bröckeln. Alltag am Dune-Tisch."],
  s:["Bitte Sandalen anziehen: Um {t} Uhr geht es nach Arrakis zu Dune Imperium!","Um {t} Uhr wird das Spice verteilt. Dune Imperium wartet!","Der Wüstenplanet ruft: Dune Imperium um {t} Uhr. Wasser nicht vergessen!"]},
"Unmatched":{w:["Eine Legende ist geboren: {g} geht an {w}!","Achilles, Bloody Mary und Co. haben fertig. Sieg für {w} bei {g}!","Kinnhaken der Mythologie: {w} mit dem letzten Wort bei {g}!","Das Duell der Legenden ist vorbei, Jubel bei {w}!"],
  l:["In der Arena fliegen gerade die Fetzen: {g} läuft!","Sun Wukong macht Faxen, Achilles schont die Ferse. {g} läuft!","Zwei gegen zwei, keine Gnade, viele Karten. {g} ist in vollem Gang."],
  s:["Um {t} Uhr steigen die Legenden in den Ring: {g}!","Achillesferse eincremen, um {t} Uhr beginnt {g}!","Um {t} Uhr heißt es zwei gegen zwei bei {g}. Mundschutz optional."]},
"Terraforming Mars":{w:["Der Mars hat eine neue Chefetage: {w}! Terraforming Mars ist entschieden.","Sauerstoff, Ozeane, Siegpunkte: Bei Terraforming Mars passt alles für {w}!","Kleiner Schritt für Meeples, großer Sieg für {w} bei Terraforming Mars!","Eigentumswohnung mit Kraterblick: Terraforming Mars geht an {w}!"],
  l:["Auf dem Mars wird gebaut. Anwohner klagen über Asteroidenlärm.","Terraforming Mars läuft: Die Temperatur steigt, am Tisch wie auf dem Planeten.","Wasser auf dem Mars? Klar, jemand hat gerade einen Ozean gelegt."],
  s:["Raumanzüge schließen! Terraforming Mars hebt um {t} Uhr ab.","Um {t} Uhr wird ein Planet bewohnbar gemacht. Dauert erfahrungsgemäß etwas.","Der Rote Planet sucht Investoren: Terraforming Mars um {t} Uhr!"]},
"Arche Nova":{w:["Der Schlüssel zum Zoo geht an {w}! Arche Nova ist entschieden.","Pandas jubeln, Pinguine klatschen: Arche Nova geht an {w}!","Tierisch stark: Sieg für {w} bei Arche Nova!","Das schönste Gehege steht bei {w}. Arche Nova ist vorbei!"],
  l:["Fütterungszeit bei Arche Nova. Bitte keine Spielsteine ans Nilpferd verfüttern!","Im Zoo wird gebaut: Arche Nova läuft, die Erdmännchen schauen zu.","Arche Nova läuft. Der Artenschutz macht Fortschritte, die Geduld weniger."],
  s:["Der Zoo öffnet um {t} Uhr seine Tore: Arche Nova!","Um {t} Uhr ziehen die ersten Tiere ein. Arche Nova wartet!","Dauerkarten bereithalten: Arche Nova um {t} Uhr!"]},
"Fantastische Reiche":{w:["Die magischste Hand des Abends hatte {w}! Fantastische Reiche ist entschieden.","Sieben Karten, ein Volltreffer: Fantastische Reiche geht an {w}!","Drachen gezähmt, Punkte gezählt, zweimal nachgerechnet: Sieg für {w}!","Das Reich ist fantastisch, vor allem für {w}!"],
  l:["Bei Fantastische Reiche wird gezaubert und heimlich gerechnet.","Fantastische Reiche läuft. Wer jetzt laut rechnet, hat schon verloren.","Drachen, Zauberer, Kopfrechnen: Fantastische Reiche läuft!"],
  s:["Zauberstäbe spitzen! Fantastische Reiche um {t} Uhr.","Um {t} Uhr entstehen Fantastische Reiche, aus nur sieben Karten.","Taschenrechner erlaubt, Drachen auch: Fantastische Reiche um {t} Uhr!"]},
"Captain Sonar":{w:["Volltreffer! Captain Sonar geht an {w}. Das andere Boot meldet nasse Füße.","Auftauchen und jubeln: Sieg bei Captain Sonar für {w}!","Blubb, blubb, versenkt! Captain Sonar geht an {w}.","Die Weltmeere gehören {w}! Captain Sonar ist entschieden."],
  l:["Ruhe im Boot! Captain Sonar läuft. Bitte nur flüstern oder schreien.","Zwei U-Boote, acht Meinungen: Captain Sonar läuft in Echtzeit.","Kurs Nord! Nein, Süd! Captain Sonar läuft, das Chaos ist gewollt."],
  s:["Alle Mann und Frau an Bord! Captain Sonar taucht um {t} Uhr ab.","Um {t} Uhr wird es eng und laut: Captain Sonar sticht in See!","Periskop ausfahren: Captain Sonar um {t} Uhr. Bitte vorher aufs Klo."]},
"Azul":{w:["Sauber verlegt! Azul geht an {w}.","Da sitzt jede Fuge: Sieg bei Azul für {w}!","Der Palast glänzt, {w} auch. Azul ist entschieden!","Meisterbrief im Fliesenlegen: Azul geht an {w}!"],
  l:["Bei Azul wird gefliest, was das Zeug hält. Bitte nicht auf nasse Fugen treten!","Azul läuft: Die schönsten Steine nimmt immer jemand anderes.","Der Königspalast bekommt neue Kacheln. Azul läuft!"],
  s:["Fugenkratzer raus! Azul beginnt um {t} Uhr.","Um {t} Uhr wird gefliest: Azul! Ganz ohne Silikon.","Der König wünscht neue Kacheln: Azul um {t} Uhr."]},
"Mischwald":{w:["Fuchs und Hase sagen Gratulation: {g} geht an {w}!","Der schönste Wald steht bei {w}! {g} ist entschieden.","Unter allen Wipfeln ist Jubel: Sieg für {w} bei {g}!","Das Eichhörnchen hat ausgezählt: {g} geht an {w}!"],
  l:["Psst, im Mischwald raschelt es: {g} läuft!","{g} läuft. Der Dachs ist schon da, der Förster rechnet noch.","Bäume pflanzen, Tiere locken, Karten zählen: {g} läuft!"],
  s:["Gummistiefel an, um {t} Uhr geht es in den Mischwald!","Um {t} Uhr wird aufgeforstet: Mischwald!","Der Kuckuck ruft um {t} Uhr zum Mischwald. An zwei Tischen!"]},
"Great Western Trail":{w:["Yeehaw! Great Western Trail geht an {w}.","Die Rinder sind in Kansas City, der Sieg ist bei {w}!","Hut ab, Lasso hoch: Sieg für {w} bei Great Western Trail!","Der Wilde Westen hat eine neue Nummer eins: {w}!"],
  l:["Muh! Great Western Trail läuft, die Herde ist unterwegs nach Kansas City.","Great Western Trail läuft. Staub auf der Straße, Fragezeichen in den Gesichtern.","Cowboys grübeln, Kühe warten: Great Western Trail ist in vollem Gang."],
  s:["Sattelt die Pferde! Great Western Trail um {t} Uhr.","Um {t} Uhr ziehen die Rinder los: Great Western Trail!","Cowboyhüte bereitlegen, um {t} Uhr geht es nach Kansas City!"]},
"Ein Fest für Odin":{w:["Odin hebt das Trinkhorn auf {w}! Ein Fest für Odin ist entschieden.","Skål! Ein Fest für Odin geht an {w}.","Walhalla reserviert den besten Platz für {w}!","Geplündert, gepuzzelt, gewonnen: Ein Fest für Odin geht an {w}!"],
  l:["Die Wikinger sind los: Ein Fest für Odin läuft. Bitte Vorräte verstecken!","Ein Fest für Odin läuft: tagsüber plündern, abends puzzeln.","Langschiffe unterwegs, Augenringe auch. Ein Fest für Odin läuft!"],
  s:["Hörner polieren: Ein Fest für Odin beginnt um {t} Uhr!","Um {t} Uhr legen die Langschiffe ab: Ein Fest für Odin!","Letzte große Fahrt des Tages: Ein Fest für Odin um {t} Uhr. Kaffee, jemand?"]},
_:{w:["{g} geht an {w}!","Sieg für {w} bei {g}!","{g} ist entschieden, und der Jubel kommt von {w}!","Schachtel zu, Krone auf: {g} geht an {w}!","Am {g}-Tisch wird gefeiert, ganz vorne: {w}!"],
  l:["{g} läuft gerade. Bitte leise mitfiebern!","Am {g}-Tisch rauchen die Köpfe.","{g} läuft, und niemand schaut mehr aufs Handy. Fast niemand."],
  s:["Um {t} Uhr geht es weiter mit {g}!","{g} steht bereit: Start um {t} Uhr!","Nächster Halt {g}, Abfahrt um {t} Uhr."]}
};
const gt=g=>{const k=kurz(g);return G[k]||(/^Unmatched/.test(k)?G.Unmatched:G._);};

/* ---------- Geek-Fakten (geprueft, zeitlos) ---------- */
const FACTS=[
"Das Königliche Spiel von Ur ist rund 4.500 Jahre alt. Die Regeln wurden auf einer babylonischen Tontafel entziffert.",
"Monopoly geht auf „The Landlord's Game“ von Elizabeth Magie zurück. Das sollte eigentlich vor Monopolen warnen.",
"Das Wort „Meeple“ entstand im Jahr 2000 bei einer Partie Carcassonne, aus „my“ und „people“.",
"Das Spiel des Jahres gibt es seit 1979. Der allererste Gewinner war Hase und Igel.",
"Das erste Kennerspiel des Jahres war 2011 7 Wonders.",
"In Flügelschlag stecken 170 verschiedene Vogelkarten, jede mit echten Infos zum Vogel.",
"Gegenüberliegende Seiten eines normalen Würfels ergeben zusammen immer 7.",
"Mensch ärgere Dich nicht wurde um 1907 von Josef Friedrich Schmidt in München erfunden.",
"BoardGameGeek gibt es seit dem Jahr 2000. Es ist die größte Brettspiel-Datenbank der Welt.",
"Die SPIEL in Essen ist die größte Brettspielmesse der Welt.",
"Die Gloomhaven-Box wiegt fast 10 Kilo. Damit ist sie eher Möbelstück als Spiel.",
"Catan-Erfinder Klaus Teuber war gelernter Zahntechniker.",
"Azul ist von portugiesischen Azulejo-Fliesen inspiriert und wurde 2018 Spiel des Jahres.",
"Sky Team, ein Spiel für genau zwei Piloten, wurde 2024 Spiel des Jahres.",
"Terra Mystica bietet 14 verschiedene Völker, jedes mit eigener Fähigkeit.",
"Trivial Pursuit wurde 1979 von zwei Kanadiern erfunden, weil beim Scrabble Steine fehlten.",
"UNO wurde 1971 von einem Friseur aus Ohio erfunden: Merle Robbins.",
"Scrabble stammt von einem Architekten. Alfred Butts zählte dafür Buchstaben auf Zeitungsseiten.",
"„Jenga“ kommt aus dem Suaheli und bedeutet so viel wie „bauen“.",
"„Halma“ ist griechisch und heißt „Sprung“.",
"Risiko-Erfinder Albert Lamorisse war Filmemacher und gewann sogar einen Oscar.",
"Ein Kniffel mit einem einzigen Wurf klappt im Schnitt nur einmal bei 1.296 Versuchen.",
"Mit zwei Würfeln fällt die 7 am häufigsten: in 6 von 36 Fällen.",
"52 Karten lassen sich in mehr Reihenfolgen mischen, als es Atome auf der Erde gibt.",
"Im Grab von Tutanchamun lagen mehrere Spielbretter für das altägyptische Senet.",
"Die längste Turnierpartie im Schach dauerte 269 Züge. Sie endete 1989 in Belgrad remis.",
"Das Leiterspiel stammt ursprünglich aus Indien.",
"Magic-Erfinder Richard Garfield ist Doktor der Mathematik.",
"Flügelschlag von Elizabeth Hargrave wurde 2019 Kennerspiel des Jahres.",
"Das verrückte Labyrinth hat sich ein Psychologieprofessor ausgedacht: Max Kobbert.",
"Rummikub wurde 1980 Spiel des Jahres, Scotland Yard 1983.",
"Mikado heißt nach dem wertvollsten Stäbchen im Spiel.",
"Cluedo entstand während des Zweiten Weltkriegs. Erfinder Anthony Pratt war Musiker.",
"Arche Nova ist das erste veröffentlichte Spiel von Mathias Wigge.",
"Terraforming Mars ist ein Familienprojekt: Hinter FryxGames stehen mehrere Brüder Fryxelius.",
"Uwe Rosenberg hat Agricola, Caverna und Ein Fest für Odin erfunden. Und das Bohnenspiel Bohnanza.",
"Great Western Trail und Mombasa stammen beide von Alexander Pfister.",
"Codenames wurde 2016 Spiel des Jahres. Es braucht nur Wörter und gute Freunde.",
"Dominion wurde 2009 Spiel des Jahres und machte den Deckbau berühmt.",
"Zug um Zug wurde 2004 Spiel des Jahres.",
"2016 besiegte die KI AlphaGo den Go-Weltklassespieler Lee Sedol.",
"Go wird seit über 2.500 Jahren gespielt, mit fast unveränderten Regeln."];

const BYE=[["Das war's! Zurück an die Tische!","Wir hören uns in einer Stunde wieder."],["Ich muss los, mein Propeller läuft warm!","Nächste Ausgabe zur vollen Stunde."],["So viel dazu. Und jetzt: Würfeln!","Bis zur nächsten vollen Stunde."],["Schluss für jetzt, die Meeples haben Feierabend!","In einer Stunde sind sie wieder da."],["Danke fürs Zuschauen, ihr Spielkinder!","Weiter geht's zur vollen Stunde."],
["Bleibt fair, bleibt hydriert, bleibt sitzen!","Die nächsten News kommen in einer Stunde."],["Und denkt dran: Regeln lesen hilft!","Bis gleich, euer Boardgamegeek."],["Ich gebe zurück an den Spieltisch!","Zur vollen Stunde melde ich mich wieder."],["Das war die Lage am Brett!","Schönen Zug noch, bis in einer Stunde."],["Meine Karteikarten sind leer. Eure hoffentlich nicht!","Bis zur nächsten Ausgabe."],
["Möge der höchste Wurf gewinnen!","Wir sehen uns in einer Stunde."],["Ende der Durchsage, Anfang vom nächsten Zug!","Bis zur vollen Stunde."],["Ich flieg dann mal. Bitte nichts umwerfen!","In einer Stunde lande ich wieder."],["Weiterspielen, hier gibt es nichts zu sehen!","Außer in einer Stunde, da gibt es wieder News."],["Und jetzt zurück zum Wesentlichen: Snacks und Siegpunkte!","Bis in einer Stunde."],["Hände weg vom Handy, ran an die Karten!","Ich komme zur vollen Stunde wieder."],["Bis dann! Grüßt mir die Meeples!","Nächste Sendung zur vollen Stunde."],["Alles gesagt, alles gewürfelt!","Wir hören uns in einer Stunde."]];

/* ---------- Lage aus den Daten ---------- */
function lage(C,S){
  const D=C.done.slice().sort((a,b)=>b.e-a.e),host=C.host,hk=norm(host);
  const ord=p=>p.team?[...p.players.filter(x=>x.win),...p.players.filter(x=>!x.win)]:p.players.slice().sort((a,b)=>(a.place||99)-(b.place||99));
  const win=p=>p.team?p.players.filter(x=>x.win).map(x=>x.name):p.players.filter(x=>x.place===1).map(x=>x.name);
  const names=C.people.map(x=>x.name),all=[...new Set([...names,...(S.bookings||[]).map(b=>b.name)])],guests=all.filter(n=>norm(n)!==hk);
  const here=[...new Set([...C.running.flatMap(p=>p.players.map(x=>x.name)),...(C.next||[]).flatMap(g=>(S.bookings||[]).filter(b=>b.key===g.name).map(b=>b.name))])].filter(n=>norm(n)!==hk);
  const winsOf=(n,bis)=>D.filter(p=>p.e<=bis&&win(p).some(x=>norm(x)===norm(n))).length;
  const h=Math.floor(C.now/60),zeit=h<11?"Morgen":h<14?"Mittag":h<18?"Nachmittag":h<22?"Abend":"Nacht";
  return{C,S,D,ord,win,host,hk,names,all,guests,here,winsOf,h,zeit,run:C.running,next:C.next||[],P:C.byPoints,m:C.medals};
}
const einer=(L,not)=>{const p=(L.here.length>=2?L.here:L.guests).filter(n=>!(not||[]).includes(n));return p.length?pick(p.map(n=>({id:"name:"+n,t:n}))):null;};

/* ---------- Meldungen aus echten Ergebnissen ---------- */
function siegText(L,p){const w=L.win(p);if(!w.length)return null;return say(gt(p.game).w,{w:und(w),g:p.game});}
function zusatz(L,p){ // ein Detail zum Ergebnis
  const o=L.ord(p),w=L.win(p),out=[],pl=p.plan?Math.round(p.dur-p.plan.duration):null,n=o.length;
  if(!p.team&&w.length===1&&n>1){const zw=o[1].name,lz=o[n-1].name,k=L.winsOf(w[0],p.e);
    out.push(`Dahinter: ${zw}. Silber glänzt auch!`,`${zw} kommt auf Platz 2 und verlangt vermutlich eine Revanche.`,`Knapp dahinter jubelt ${zw} über Silber.`);
    if(n>2)out.push(`${lz} hat dafür allen anderen großzügig den Vortritt gelassen.`,`${lz} sammelt diesmal Erfahrung statt Punkte.`);
    if(k===2)out.push(`Das ist schon der zweite Sieg heute für ${w[0]}!`);if(k>=3)out.push(`Sieg Nummer ${k} für ${w[0]}. Langsam wird es unheimlich!`);}
  if(p.team){const v=o.filter(x=>!x.win).map(x=>x.name);if(v.length)out.push(`${und(v)}: Kopf hoch, Revanche ist erlaubt!`);}
  if(pl!=null&&pl>=15)out.push(`Nach ${fmtDur(p.dur)} und ${pl} Minuten Nachspielzeit!`);if(pl!=null&&pl<=-15)out.push(`In nur ${fmtDur(p.dur)}, ${-pl} Minuten schneller als geplant!`);
  return out.length?pick(out):null;
}
function topMeldung(L){
  const P=L.P,a=P[0],b=P[1],alt=M.n&&M.n.lead;if(!a)return null;
  if(!b)return{k:"SPITZE",t:`${a.name} führt die Rangliste an!`};const gap=a.points-b.points,o={a:a.name,b:b.name,p:a.points,d:gap,pk:gap===1?"Punkt":"Punkte",pp:a.points===1?"Punkt":"Punkte"};
  if(alt&&norm(alt)!==norm(a.name))return{k:"SPITZE",t:say(["Machtwechsel! {a} stößt ALT vom Thron.","Eilmeldung: {a} übernimmt die Führung von ALT!","Neue Nummer eins: {a}! ALT rutscht nach hinten.","Da oben ist jetzt jemand anderes: {a} überholt ALT!"].map(x=>x.replace("ALT","{x}")),{...o,x:alt})};
  if(gap===0)return{k:"SPITZE",t:say(["Kopf an Kopf! {a} und {b} haben beide {p} {pp}.","Gleichstand an der Spitze: {a} und {b} mit je {p} Punkten!","Foto-Finish: {a} und {b} liegen punktgleich vorne."],o)};
  if(gap<=2)return{k:"SPITZE",t:say(["{a} führt, aber {b} atmet schon in den Nacken: nur {d} {pk} Abstand!","Nur {d} {pk} zwischen {a} und {b}. Das wird noch spannend!","{a} vorne, {b} auf der Lauer. Abstand: {d} {pk}.","Hauchdünn: {a} liegt {d} {pk} vor {b}."],o)};
  if(gap>=8)return{k:"SPITZE",t:say(["{a} zieht davon: {d} Punkte vor {b}! Kann das noch jemand stoppen?","Alleingang an der Spitze: {a} hat {d} Punkte Vorsprung.","{a} sieht {b} nur noch im Rückspiegel: {d} Punkte Abstand!","Oben ist es einsam: {a} führt mit {d} Punkten vor {b}."],o)};
  return{k:"SPITZE",t:say(["{a} führt die Rangliste mit {p} Punkten an, {b} folgt mit {d} Punkten Abstand.","An der Spitze: {a} mit {p} Punkten. {b} sucht noch die Überholspur.","{a} hält sich vorne, {d} Punkte vor {b}.","Platz 1 gehört {a}, Platz 2 {b}. Dazwischen: {d} Punkte."],o)};
}
function rekord(L){
  const out=[],C=L.C;
  const s=C.people.filter(x=>x.streak>=2).sort((a,b)=>b.streak-a.streak)[0];
  if(s)out.push({id:"r:serie",t:pick([`${s.name} hat heute schon ${s.streak} Siege in Folge geschafft!`,`Seriensieger-Alarm: ${s.streak} Siege am Stück für ${s.name}!`])});
  if(L.D.length>1){const l=L.D.slice().sort((a,b)=>b.dur-a.dur)[0];out.push({id:"r:lang",t:`Längste Partie bisher: ${kurz(l.game)} mit ${fmtDur(l.dur)}. Sitzfleisch vom Feinsten!`});}
  const tot=C.people.reduce((a,x)=>a+x.time,0);if(tot>=600)out.push({id:"r:zeit",t:`Zusammen habt ihr schon ${Math.floor(tot/60)} Stunden gespielt. Das sind ${(tot/90).toFixed(0)} Fußballspiele!`});
  const n=new Set(L.D.flatMap(p=>L.win(p)).map(norm)).size;if(n>=4)out.push({id:"r:sieger",t:`Schon ${n} verschiedene Leute haben heute gewonnen. Es ist für alle was drin!`});
  const neu=out.filter(x=>x.id!==(M.n&&M.n.rek)),x=pick(neu.map(x=>({id:x.id,t:x})));   // nie zweimal hintereinander derselbe Rekord
  return x?{k:"REKORD",t:x.t,rek:x.id}:null;
}
/* ---------- Rubriken ---------- */
const RUB={
WETTER(L){const p=L.run[0],g=p?kurz(p.game):L.next[0]&&kurz(L.next[0].name);if(!g)return null;const w=((p&&p.plan)||L.next[0]||{}).weight||2.5,n=einer(L);
  const v=w>=3?["schwere Gewitter aus Grübelfalten","dichte Denkwolken bei steigendem Puls","anhaltender Zahlenregen, örtlich Kopfrauchen","Tiefdruck auf der Stirn, Aufklarung erst zur Schlusswertung"]:["heiter mit kurzen Taktikböen","sonnig, stellenweise Schadenfreude","leichte Brise aus Richtung Snacktisch","Hoch „Gute Laune“ mit vereinzelten Flüchen"];
  return`Spielwetter bei ${g}: ${pick(v)}.`+(n?" "+say(["Für {n} besteht leichte Pechgefahr.","{n} sollte einen Regenschirm bereithalten.","Glücksböen vor allem bei {n}.","Bei {n} sind Geistesblitze möglich."],{n}):"");},
BÖRSE(L){const p=L.D[0];if(!p)return null;const o=L.ord(p),a=o[0].name,z=o[o.length-1].name;if(a===z)return null;return say(["Börse: Die {a}-Aktie schießt nach oben, {z} gibt leicht nach. Analysten raten: halten!","Meeple-Index im Plus! Gefragt sind Papiere von {a}, {z} gilt als Geheimtipp zum Einsteigen.","Der Kurs von {a} kennt nur eine Richtung. Bei {z} sprechen Kenner von einer gesunden Korrektur.","Siegpunkte werden knapp, die Preise steigen. Größter Gewinner: {a}. Größtes Potenzial: {z}.","Snack-Aktien auf Rekordhoch, {a} ebenfalls. {z} will im nächsten Quartal angreifen."],{a,z});},
HOROSKOP(L){const n=einer(L);if(!n)return null;const g=L.next[0]?kurz(L.next[0].name):null;return say(["Horoskop für {n}: Merkur steht günstig, der Kaffee auch. Mut zum Risiko!","Horoskop für {n}: Eine unerwartete Karte bringt Glück. Oder Chaos.","Horoskop für {n}: Heute auf das Bauchgefühl hören. Es sagt vermutlich: Snacks.","Die Sterne raten {n}: Nicht auf den ersten Zug hereinfallen!",g?"Horoskop für {n}: Die Sterne stehen gut für "+g+". Glückszahl: {z}.":null,"Horoskop für {n}: Jemand am Tisch meint es ehrlich. Aber wer?","Horoskop für {n}: Glücksfarbe {f}, Glückszahl {z}, Glücksort: Buffet."],{n,z:1+Math.random()*12|0,f:pick(["Rot","Blau","Grün","Gelb","Lila","Orange"])});},
GERÜCHT(L){const a=einer(L),b=einer(L,[a]),g=L.run[0]?kurz(L.run[0].game):L.next[0]?kurz(L.next[0].name):null;return say([a&&g?"Man munkelt, {a} hat die Regeln von {g} heimlich auswendig gelernt.":null,a&&b?"Gerüchten zufolge haben {a} und {b} einen Nichtangriffspakt geschlossen.":null,a?"Angeblich pustet {a} vor jedem Wurf auf die Würfel. Wirkung unbestätigt.":null,a&&b?"{a} und {b} tuscheln auffällig viel. Unsere Redaktion bleibt dran.":null,"Unbestätigten Quellen zufolge plant Marlene schon die nächste Snack-Offensive.","Aus Tims Umfeld heißt es: siegessicher, aber der linke Fuß wippt nervös.","Ein Meeple wird vermisst. Hinweise bitte an die nächste Spielschachtel.",a?"Es heißt, {a} hat einen Glücks-Meeple in der Hosentasche.":null,"Am Buffet soll es zu geheimen Absprachen gekommen sein. Es ging um die letzte Brezel."],{a,b,g});},
INTERVIEW(L){return"Meeple-Interview: "+pick(["„Ich stehe den ganzen Tag. Und wer fragt, wie es mir geht?“, sagt der gelbe Meeple.","„Früher war ich Bauer, heute bin ich Kommissar“, erzählt der blaue Meeple stolz.","„Bitte nicht mehr hinlegen, ich bin kein Bauer!“, klagt der rote Meeple.","Der grüne Meeple träumt von Urlaub: „Einmal nicht auf ein Feld gesetzt werden.“","„In der Schachtel ist es dunkel, aber gemütlich“, verrät der weiße Meeple.","Der lila Meeple zum Marathon: „18 Stunden? Ich habe nicht mal Knie!“","„Ich wurde heute dreimal übersehen“, sagt der schwarze Meeple. Wir haben ihn übersehen."]);},
VERKEHR(L){return"Verkehrsfunk: "+pick(["Stau auf der A-Buffet, Höhe Chips. Bitte weiträumig umfahren.","Stockender Verkehr Richtung Kaffeemaschine, zwei Tassen Rückstau.","Achtung, auf dem Weg zur Toilette kommen Ihnen eilige Mitspieler entgegen!","Vorsicht, Gegenstände auf der Fahrbahn: ein Würfel, zwei Holzklötzchen.","Freie Fahrt am Kühlschrank. Das wird nicht lange so bleiben.","Rettungsgasse bilden! Jemand trägt volle Gläser am Spielbrett vorbei.","Baustelle am Spieltisch: Das nächste Spiel wird aufgebaut, bitte Ellbogen einziehen."]);},
TIPP(){return"Profi-Tipp: "+pick(["Wer zuerst „Ich hab eh schon verloren“ sagt, gewinnt meistens. Glaubt es nicht!","Getränke immer eine Armlänge vom Spielbrett entfernt. Die Karten danken es.","Regelfrage? Erst nachlesen, dann diskutieren. Andersherum dauert es länger.","Kurz aufstehen und strecken. Der Rücken zählt auch als Mitspieler.","Beim Mischen lächeln. Das verunsichert die anderen.","Den eigenen Zug planen, während andere dran sind. Klingt verrückt, hilft aber.","Fettige Finger und Spielkarten sind keine Freunde. Servietten schon.","Wer Pause macht, spielt danach klüger. Wissenschaftlich nicht geprüft."]);},
UMFRAGE(){return"Nicht repräsentative Umfrage: "+pick(["9 von 10 Meeples würden wieder an diesem Marathon teilnehmen.","83 Prozent halten Glück für Können, sobald sie selbst gewinnen.","Zwei Drittel schauen erst in die Regeln, wenn es zu spät ist.","100 Prozent der Verlierer hatten einfach nur Pech.","Die häufigste Lüge am Spieltisch: „Bin gleich fertig mit meinem Zug.“","7 von 8 Leuten behaupten, sie spielen nur zum Spaß. Die achte Person führt.","Nur 4 Prozent geben zu, heimlich Punkte mitzuzählen. Wir sehen euch!"]);},
WÖRTERBUCH(){return"Spiele-Wörterbuch: "+pick(["„Downtime“, die Zeit, in der man endlich in Ruhe Chips essen kann.","„Analyse-Paralyse“, wenn vor lauter Möglichkeiten der Kaffee kalt wird.","„Königsmacher“, jemand, der nicht gewinnt, aber entscheidet, wer es tut.","„Engine“, eine Punktemaschine, die immer eine Runde zu spät anspringt.","„Absacker“, ein kurzes Spiel zum Schluss. Es folgen erfahrungsgemäß drei weitere.","„Hausregel“, eine Regel, die zufällig dem Gastgeber nützt.","„Rohstoff“, das, was immer genau eins zu wenig da ist."]);},
FUNDBÜRO(L){const n=einer(L);return"Fundbüro: "+say(["Abgegeben wurden ein Holzklötzchen, ein Kugelschreiber und die Konzentration von {n}.","Gesucht wird der Faden, den {n} vor zwei Zügen verloren hat.","Ein Glas ohne Besitzer steht seit einer Stunde da. Es sagt, es wartet auf {n}.","Gefunden: sehr viel gute Laune. Bitte einfach behalten!","Vermisst wird die Übersicht. Zuletzt gesehen am Spieltisch."].filter(x=>n||!x.includes("{n}")),{n});},
TISCHGERICHT(L){const n=einer(L);return"Aus dem Tischgericht: "+say(["Zurücknehmen ist erlaubt, solange der nächste Zug nicht begonnen hat. Danach nur gegen Kekse.","Der Würfel auf dem Boden zählt nicht. Auch nicht, wenn es eine Sechs war.","Freispruch für {n}: Jubeln in angemessener Lautstärke ist kein Vergehen.","Das Verfahren wegen zu langem Überlegen wurde vertagt. Es wird noch überlegt.","Schadenfreude bleibt straffrei, muss aber leise geschehen."].filter(x=>n||!x.includes("{n}")),{n});},
RANKING(L){const n=L.run.map(p=>BSM.bggOf(kurz(p.game))||BSM.bggOf(p.game)).find(Boolean),x=n||pick(Object.keys(BSM.BGG_TOP).map(BSM.bggOf).map(b=>({id:"bgg:"+b.name,t:b})));if(!x)return null;const o={g:x.name,r:x.rank,a:BSM.dez(x.avg.toFixed(1))};
  return n?say(["Weltklasse am Tisch: {g} steht auf Platz {r} der BoardGameGeek-Rangliste!","Hier läuft Prominenz: {g}, Platz {r} der Welt, Note {a}.","{g} hat bei BoardGameGeek eine {a}. Eure Bewertung bitte nach dem Spiel!"],o):say(["Aus Tims Regal: {g} steht auf Platz {r} der BoardGameGeek-Rangliste.","Regalprominenz: {g} hat bei BoardGameGeek die Note {a}. Platz {r} der Welt!","Schon gewusst? {g} aus Tims Sammlung ist die Nummer {r} der Welt."],o);},
DUELL(L){const st=L.C.stats.find(s=>s.title==="Rivalen-Duell");if(!st||st.big==="–")return null;return say(["Ewiges Duell: {t}, aktueller Stand {b}!","Rivalen des Tages: {t}. Zwischenstand {b}.","{t}: Es steht {b}. Wer legt nach?"],{t:st.text,b:st.big});},
ZAHL(L){const C=L.C,tot=C.people.reduce((a,x)=>a+x.time,0),out=[];if(L.D.length>=2)out.push({id:"z:p",t:`Zahl der Stunde: ${L.D.length}. So viele Partien sind heute schon geschafft!`});if(C.people.length>=5)out.push({id:"z:l",t:`Zahl der Stunde: ${C.people.length}. So viele Leute saßen heute schon am Tisch!`});if(C.tim.progress>5&&C.tim.progress<100)out.push({id:"z:f",t:`Zahl der Stunde: ${C.tim.progress}. So viel Prozent des Marathons sind geschafft!`});if(tot>300)out.push({id:"z:s",t:`Zahl der Stunde: ${Math.floor(tot/60)}. So viele Spielstunden kommen bei allen zusammen!`});return out.length?pick(out):null;},
FOTOWAND(L){const f=(L.S.photos||[]);if(!f.length)return say(["Die Fotowand ist noch leer. Wer macht das erste Bild? QR-Code scannen und los!","Gesucht: das erste Marathon-Foto des Tages. QR-Code an der Fotowand, bitte lächeln!"]);const n=f.length,c=[...new Set(f.map(x=>x.name).filter(Boolean))];return say(n===1?["Ein Foto hängt schon an der Wand. Es fühlt sich einsam!"]:["{n} Fotos hängen schon an der Fotowand. Da geht noch was!","Die Fotowand wächst: {n} Bilder. Unscharf ist auch Kunst!","{n} Fotos vom Marathon! Gesucht wird noch das beste Siegergesicht."],{n})+(c.length&&n>2?` Danke an ${und(c.slice(-3))}!`:"");},
TRIBÜNE(L){const g=L.run[0]?L.run[0].game:L.next[0]&&L.next[0].name,z=g?[...new Set((L.S.spectators||[]).filter(x=>x.key===g).map(x=>x.name))]:[];if(!z.length)return null;return say(["Auf der Tribüne bei {g}: {z}. La Ola ist ausdrücklich erlaubt!","Als Zuschauer bei {g} gemeldet: {z}. Bitte keine Karten verraten!","Bei {g} fiebern mit: {z}. Popcorn steht bereit!"],{g:kurz(g),z:und(z.slice(0,4))});},
TIMWATCH(L){const t=L.C.people.find(x=>x.key===L.hk);if(!t||!t.time)return null;return say(["Tim-Watch: Partien {n}, Siege {w}, Spielzeit {h} Stunden. Puls: vorhanden.","Tim sitzt seit heute Morgen am Tisch und hat {h} Spielstunden gesammelt. Bitte ab und zu gießen!","Zwischenstand beim Gastgeber: Partien {n}, Siege {w}. Kuchen wird als Doping geprüft."],{n:t.plays,w:t.wins,h:fmtDurShort(t.time)});},
GEBURTSTAG(){return pick(["Kurze Erinnerung: Heute wird Tims Geburtstag gefeiert! Absichtlich verlieren muss trotzdem niemand.","Geburtstagsregel: Tim darf sich was wünschen. Aber keine Siegpunkte!","Kerzen auspusten zählt nicht als Aktion. Tim ist trotzdem am Zug!","Ein Hoch auf Tim! Wer 18 Stunden am Stück feiert, meint es ernst.","Geschenkidee für Tim: eine Runde gewinnen lassen. Kostet nichts, wirkt lange."]);}
};
const SPASS=Object.keys(RUB);let letzte=[];
function rubrik(L,skip){const K=SPASS.filter(k=>!skip.includes(k)).map(k=>({k,c:M.u["rub:"+k]||0,r:Math.random()})).sort((a,b)=>a.c-b.c||a.r-b.r);for(const x of K){let t=null;try{t=RUB[x.k](L);}catch(e){}if(t){M.u["rub:"+x.k]=x.c+1;return{k:x.k,t,r:1};}}return null;}

/* ---------- Begruessung und Lage je Tageszeit ---------- */
const HALLO={Morgen:["Guten Morgen! Kaffee in die Tasse, Meeples auf den Tisch!","Aufgewacht! Der Marathon wartet nicht auf Langschläfer.","Einen wunderschönen Spielmorgen! Die Würfel sind schon wach."],Mittag:["Mahlzeit! Bitte nicht mit vollem Mund bluffen.","Halbzeit im Magen, Vollgas am Tisch: Willkommen zu den Mittags-News!"],Nachmittag:["Kaffee, Kuchen, Kampfgeist: die News am Nachmittag!","Nachmittagstief? Nicht mit uns!"],Abend:["Guten Abend, liebe Spielgemeinde! Jetzt beginnt die Königsklasse.","Der Abend ist jung, die Knie sind es nicht. Weiter geht's!"],Nacht:["Pssst, Nachtausgabe! Die Augen werden kleiner, die Züge mutiger.","Gute Nacht? Von wegen! Hier wird noch gespielt.","Willkommen bei den Mitternachts-Zockern. Ihr seid Helden!"]};

function news(C,S){
  const L=lage(C,S),out=[],seen=new Set((M.n&&M.n.done)||[]),neu=L.D.filter(p=>!seen.has(p.id)&&C.now-p.e<75).slice(0,3);
  const add=x=>{if(x&&x.t&&!out.some(y=>y.t===x.t))out.push(x);};
  if(!C.plays.length||!L.D.length||Math.random()<.22)add({k:"HALLO",t:pick(HALLO[L.zeit])});
  neu.slice(0,2).forEach((p,i)=>{let t=siegText(L,p);if(t){const z=i===0?zusatz(L,p):null;if(z&&t.length+z.length<128)t+=" "+z;add({k:"SIEG",t});}});
  const stand=L.P.slice(0,2).map(x=>x.name+x.points).join();
  if(L.D.length&&(!M.n||M.n.stand!==stand||Math.random()<.3))add(topMeldung(L));   // unveraenderter Stand ist selten eine Meldung
  if(out.length<3&&L.D.length>=2)add(rekord(L));
  if(L.run.length){const p=L.run[Math.random()*L.run.length|0];if(L.run.length===1||Math.random()<.5)add({k:"LIVE",t:say(gt(p.game).l,{g:kurz(p.game)})});else add({k:"LIVE",t:say(["Gerade laufen parallel: {x}. Multitasking vom Feinsten!","Doppelt spielt besser: Im Moment laufen {x}.","An den Tischen gerade: {x}. Bitte nicht die Karten verwechseln!"],{x:und([...new Set(L.run.map(q=>kurz(q.game)))])})});}
  else if(L.next[0]){const g=L.next[Math.random()*L.next.length|0];add({k:"GLEICH",t:g.s<=C.now?say(["{g} steht bereit. Sobald alle sitzen, geht es los!","Letzter Aufruf für {g}! Der Tisch ist gedeckt, die Meeples scharren mit den Füßen.","{g} wartet schon seit {t} Uhr ganz geduldig auf euch."],{g:kurz(g.name),t:g.start}):say(gt(g.name).s,{g:kurz(g.name),t:g.start})});}
  if(C.tim.delay!=null&&Math.abs(C.tim.delay)>=20&&out.length<4)add({k:"ZEITPLAN",t:C.tim.delay>0?say(["{d} Minuten hinter dem Plan. Wer schneller denkt, darf mehr Kuchen essen!","Der Zeitplan läuft {d} Minuten hinterher und ruft: Wartet auf mich!","{d} Minuten Verspätung. Grund: gute Stimmung im Betriebsablauf."],{d:C.tim.delay}):say(["{d} Minuten vor dem Plan! Seid ihr sicher, dass ihr alle Regeln gespielt habt?","Überpünktlich: {d} Minuten Vorsprung. Zeit für Kuchen!"],{d:-C.tim.delay})});
  const res=out.slice(0,3),sk=letzte.slice();
  const eins=rubrik(L,sk);if(eins)res.push(eins);
  if(res.length<4){const z=rubrik(L,[...sk,eins&&eins.k]);if(z)res.push(z);}
  letzte=res.filter(x=>x.r).map(x=>x.k);
  res.push({k:"GEEK-FAKT",t:pick(FACTS),g:1});
  // Rubrik steht schon als Schild davor
  res.forEach(x=>{if(x.r)x.t=x.t.replace(/^(Meeple-Interview|Aus dem Tischgericht|Fundbüro|Verkehrsfunk|Profi-Tipp|Nicht repräsentative Umfrage|Spiele-Wörterbuch|Börse|Zahl der Stunde|Tim-Watch): /,"").replace(/^Horoskop für /,"Für ");});
  const rk=out.find(x=>x.rek);M.n={stand,rek:rk?rk.rek:null,lead:L.P[0]?L.P[0].name:null,done:L.D.map(p=>p.id)};save();
  return res;
}
/* ---------- Laufband: bleibt waehrend einer Einblendung gleich ---------- */
let tk="",tv=null;
function ticker(C,S){
  const key=[Math.floor(C.now/20),C.done.length,C.running.length,(S.bookings||[]).length].join();if(key===tk&&tv)return tv;tk=key;
  const L=lage(C,S),A=[],B=[];
  L.run.forEach(p=>A.push(p.dur>=60?say(["{g} läuft schon seit {d}","{g} geht in die Verlängerung der Spannung: {d}","{g}: seit {d} wird gegrübelt"],{g:kurz(p.game),d:fmtDur(p.dur)}):say(["{g} läuft seit {s} Uhr","{g} ist seit {s} Uhr in vollem Gang","{g}: Anpfiff war um {s} Uhr"],{g:p.game,s:p.start})));
  L.D.slice(0,4).forEach(p=>{const w=L.win(p),o=L.ord(p);if(!w.length)return;const W=und(w),zw=!p.team&&w.length===1&&o[1]?o[1].name:null;A.push(say([w.length>1?"{W} gewinnen {g}":"{W} gewinnt {g}"+(zw?" vor {z}":""),"{g} geht an {W}"+(zw?", {z} holt Silber":""),"{g}: Sieg für {W}"],{W,g:p.game,z:zw}));});
  if(L.m[0])A.push(say(["{a} führt den Medaillenspiegel an: {n}× Gold","{a} hat die meisten Goldmedaillen: {n}","{a} glänzt mit {n}× Gold im Medaillenspiegel"],{a:L.m[0].name,n:L.m[0].gold}));
  if(L.P[0]&&L.P[1]){const d=L.P[0].points-L.P[1].points;A.push(d?say(["{a} liegt {d} "+(d===1?"Punkt":"Punkte")+" vor {b}","{b} braucht noch {e} "+(d+1===1?"Punkt":"Punkte")+", um {a} zu überholen"],{a:L.P[0].name,b:L.P[1].name,d,e:d+1}):`${L.P[0].name} und ${L.P[1].name} liegen punktgleich vorne`);}
  const r=L.D.length>=2&&rekord(L);if(r)A.push(r.t);
  L.next.concat((S.games||[]).filter(g=>toMin(g.start)>C.now&&!L.next.some(x=>x.name===g.name)&&!C.plays.some(p=>p.game===g.name)).sort((a,b)=>toMin(a.start)-toMin(b.start))).slice(0,3).forEach(g=>{const f=g.seats-(g.host!==false?1:0)-(S.bookings||[]).filter(b=>b.key===g.name).length;A.push(f>0?say(["{g} um {t} Uhr: noch {f} frei. Traut euch!","{g} sucht für {t} Uhr noch Mitspieler, {f} frei"],{g:g.name,t:g.start,f:f+(f===1?" Platz":" Plätze")}):say(["{g} um {t} Uhr ist ausgebucht","{g} startet um {t} Uhr vor vollem Tisch"],{g:g.name,t:g.start}));});
  for(let i=0;i<3;i++){const x=rubrik(L,[...letzte,...B.map(b=>b.k),"RANKING"]);if(x)B.push(x);}
  const inf=(C.spot||[]).filter(x=>x.fact).map(x=>({id:"spot:"+x.name,t:(x.fact.includes(x.name)?"":x.name+": ")+x.fact}));
  const F=["Wusstest du? "+pick(FACTS),inf.length?pick(inf):null].filter(Boolean);
  // Ernstes und Lustiges mischen
  const X=[...B.map(x=>x.t),...F],out=[];if(!C.plays.length)out.push("Willkommen zu Tims Brettspielmarathon!");while(A.length||X.length){A.splice(0,2).forEach(a=>out.push(a));if(X.length)out.push(X.shift());}
  save();return tv=out;
}
const bye=()=>{const x=pick(BYE.map(b=>({id:b[0],t:b})));save();return x;};
return{news,ticker,bye,_n:()=>({spiele:Object.values(G).reduce((a,g)=>a+g.w.length+g.l.length+g.s.length,0),fakten:FACTS.length,rubriken:SPASS.length,bye:BYE.length})};
})();
