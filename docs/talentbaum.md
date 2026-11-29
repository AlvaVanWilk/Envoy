# Talentbaum: die Bäume der Sportarten

Stand: Vorschau, nur in der Testfassung unter „Talentbaum“. Die echte Fassung zeigt weiter
die Seite mit dem Schloss und lädt weder die Bäume noch die Karte.

Alle Talente zum Durchlesen: [talentbaum-liste.md](talentbaum-liste.md).

## Das Bild

- **Der Stamm ist das Tageswerk.** Seine vier Ringe sind die vier Werte. Jede Sportart wächst
  aus den Werten, die sie braucht (ihre Wurzeln). Die Grundübungen sind damit nie Vorstufe,
  sondern das, woraus alles wächst.
- **Ein Ast ist eine Sportart**, ein **Zweig** ein Teilgebiet darin (bei der Kettlebell etwa
  „Hüfte & Schwung“ oder „Drücken“), ein **Talent** ein Knoten.
- Ein Talent baut auf anderen auf. Was weiter außen steht, kommt später.

## Die Karte (seit 5.24)

Es gibt nur eine Zeichnung: die Krone von oben. Die Nahansicht ist dieselbe Krone, näher
(so gewünscht: kein eigener Aufbau). Beim Hineinzoomen öffnet sie sich wie ein Fächer: Die
Richtung, in die man sieht, steht oben, die Winkel spreizen sich, die Ringe rücken
auseinander, bis aus den Lichtern Schilde mit Namen werden.

- Von fern: ein Finger dreht die Krone, ein Tipp auf einen Ast zeigt seine Karte, ein
  zweiter Tipp oder „Hineinsehen“ fliegt hinein (die Karte gibt dabei den Blick frei).
  Bänder verbinden geteilte Talente. Die Liste der Sportarten führt ebenfalls hinein.
- Von nah: ein Finger wandert, zwei Finger oder das Rad zoomen. Oben stehen der Name der
  Sportart und ihre Zweige als Knöpfe, „Krone“ führt zurück. Ein Knopf eines Zweigs zeigt
  ihn in lesbarer Größe; ist er höher als das Fenster, den Teil, in dem am meisten liegt.
  Ein Tipp auf ein Talent zeigt seine Karte und lässt den Weg dorthin aufleuchten, ein Tipp
  auf das Schild der Sportart ihre Karte.
- Der Weg von einer Sportart in eine andere führt über die Krone: hinaus, drehen, wieder
  hinein. Über der Karte steht dabei schon, wohin es geht.
- Namen erscheinen, sobald Platz für sie ist; keiner liegt über einem anderen.

## An einem Talent arbeiten (seit 5.24)

So gewünscht, angelehnt an feste Stufen wie bei Convict Conditioning: Man wählt ein Talent
aus und erfüllt etwas Bestimmtes, dann ist es geschafft.

- **Aufgabe** ist das, was bisher „Woran du es merkst“ hieß, an einer festen Zahl von
  Tagen: Grundlage und Technik an drei Tagen, Wissen, Meilenstein und Wipfel einmal.
  Gezählt werden Tage, an denen es gelang, als Summe. Die Tage müssen nicht aufeinander
  folgen, und nichts verfällt.
- **Daran arbeiten** nimmt ein Talent in Arbeit, sobald alles geschafft ist, worauf es
  aufbaut. Ein Talent, das mehrere Sportarten teilen, ist offen, sobald es in einer von
  ihnen erreichbar ist, und zählt dann in allen.
- **Heute gelungen** zählt einen Tag (je Talent einen am Tag). „Zurücknehmen“ nimmt den
  letzten Tag wieder weg, „Ruhen lassen“ legt das Talent beiseite, die Tage bleiben.
- **Geschafft:** Ein Licht läuft vom Stamm bis zum Talent. Danach sind das Talent und die
  Linien dorthin golden, und Gold fließt durch sie, vom Stamm nach außen.
- **Auf der Karte** zeigt sich der Stand: Was offen ist, trägt einen feinen hellen Ring und
  einen hellen Namen; was in Arbeit ist, einen Ring, der atmet; Geschafftes ist golden; was
  noch zu ist, bleibt ruhig. Die Karte eines Talents, das noch zu ist, nennt unter „Erst“,
  was davor kommt.
- Die Liste „In Arbeit“ neben der Karte führt zu den Talenten, an denen gearbeitet wird.
- Die App kann nichts messen. Sie fragt, ob es gelang, und glaubt die Antwort.
- Ein Talent bewirkt im Spiel nichts: keine Werte, keine Belohnung.

Gespeichert wird das Ereignis `talent { talent, was, noetig? }` mit `was` = `arbeit`,
`ruhe`, `gelungen` oder `zurueck`. `noetig` hält fest, wie viele Tage beim Abhaken
verlangt waren; ändert sich die Regel später, bleibt Geschafftes geschafft.

## Ein Talent

| Angabe | Bedeutung |
| --- | --- |
| Name | kurz, höchstens zwei Zeilen unter dem Schild |
| Art | Grundlage, Technik, Wissen (eckig), Meilenstein (Kupferring), Wipfel (das Ende eines Zweigs, mit dem Zeichen der Sportart) |
| Werte | ein bis drei der vier Werte; der erste gibt die Farbe und das Zeichen |
| Text | was es ist und wie es geht, ein bis zwei Sätze |
| Aufgabe (im Text der Datei `merkmal`) | ein Satz, an dem sich erkennen lässt, dass es sitzt |
| Baut auf | die Talente, die vorher kommen |
| Aus dem Tageswerk | wenn das Talent genau eine Übung des Tageswerks ist |

Die Werte folgen einer Regel: Kraft für Kraft und Schnellkraft, Ausdauer für Dauer und
Strecke, Beweglichkeit für Technik, Koordination und Gleichgewicht, Gelassenheit für Atem,
Ruhe, Taktik und Mut.

## Regeln für die Texte

- Beschreiben, nicht anweisen. Kein „du musst“, keine Ausrufezeichen, kein Antreiben.
- Keine Versprechen für die Gesundheit, keine Ratschläge zu Beschwerden. Hinweise zu
  Ausrüstung und Sicherheit sind in Ordnung (Helm, Schoner, „am besten unter Anleitung“).
- Meilensteine zählen, was einmal gelungen ist, oder Summen. Nie Serien von Tagen.
- Die Aufgabe beschreibt etwas, das sich sehen, hören oder spüren lässt.

Die Prüfung `tests/talents.test.mjs` achtet darauf (Wörter, Länge, Vollständigkeit) und
darauf, dass jeder Baum sich zeichnen lässt.

## Die Sportarten

Gewünscht: Kettlebell, Joggen, E-Bike, Yoga, Rope Skipping (Freestyle), Calisthenics (für
Frauen), Tennis, Tischtennis, Skateboard, Inlineskaten. Dazu von Claude: Schwimmen, Wandern
(mit Spazieren und Nordic Walking), Bouldern, Boxen, Tai Chi & Qigong, Badminton, Eislaufen,
Slackline, Parkour.

Worauf geachtet wurde:

- **Calisthenics für Frauen:** Drücken und Ziehen beginnen mit vielen kleinen Stufen, der
  erste Liegestütz und der erste Klimmzug sind eigene Meilensteine. Hüfte und Beine tragen
  früh viel, Beweglichkeit öffnet eigene Fertigkeiten (Brücke, Spagat, Grätsche), die
  Grätsch-Formen von Planche und Hangwaage stehen als erreichbare Ziele vor den vollen.
- **Joggen und E-Bike:** Erst locker, dann lang, dann schnell. Das Sprechtempo steht am
  Anfang, Ruhetage und „langsam steigern“ sind eigene Talente. Beim E-Bike ist die sparsame
  Unterstützung ein eigener Zweig.
- **Rope Skipping:** die Namen der Tricks, wie die Szene sie benutzt (Criss-Cross, EB, TS,
  AS, CL, Toad, Crougar), die Texte sagen, was dabei geschieht.
- **Schlägersportarten:** Sicherheit vor Richtung, Länge, Schnitt und Tempo; Beinarbeit und
  die Ruhe zwischen den Punkten sind geteilt.
- **Rollen, Kufen, Brett:** Fallen und Bremsen kommen vor allem anderen.
- **Umkehren können, Pausen, die eigene Grenze kennen** sind Talente, keine Schwäche.

## Wo sich die Bäume treffen

59 Talente stehen in mehr als einer Sportart, etwa: Brett, Seitstütz, tiefe Hocke, Krähe und
Handstand (Yoga, Calisthenics, zum Teil Kettlebell, Bouldern, Rope Skipping), Hängen und
Klimmzug (Calisthenics, Bouldern, Parkour), Grundsprung und Double Under (Rope Skipping,
Boxen), Bereitschaft, Nachstellschritt und die Ruhe zwischen den Punkten (Tennis,
Tischtennis, Badminton, Boxen), Übersetzen, Rückwärtsfahren, Mohawk und Dreier (Inlineskaten,
Eislaufen), Sprechtempo, Trittsicherheit und Tour planen (Joggen, E-Bike, Wandern,
Inlineskaten), Bauchatmung und Sitzen in Stille (Yoga, Tai Chi & Qigong).

## Wo es liegt

| Datei | Inhalt |
| --- | --- |
| `js/talents/sportarten/<name>.js` | eine Sportart: Zweige und Talente |
| `js/talents/gemeinsam.js` | Talente, die mehrere Sportarten teilen |
| `js/talents/sportarten.js` | die Liste der Sportarten, in der Reihenfolge der Krone |
| `js/talents/tree.js` | macht aus der Liste einen Baum (Höhe, Platz, Linien) |
| `js/talents/progress.js` | das Arbeiten an einem Talent: Tage, geschafft, offen |
| `js/ui/talents.js` | die Seite (echte Fassung: nur das Schloss) |
| `js/ui/talentmap.js` | die Karte: Finger, Kamera, Hinfliegen |
| `js/ui/talentdraw.js` | zeichnet die Karte (Fächer, Schilde, Namen, Gold) |
| `js/ui/talentcard.js` | die Karten einer Sportart und eines Talents |
| `js/ui/sporticons.js` | die Zeichen der Sportarten |
| `tools/talentliste.mjs` | schreibt `docs/talentbaum-liste.md` neu |

Ein Talent ändern: den Text in der Datei der Sportart ändern, `node --test tests/talents.test.mjs`
und `node tools/talentliste.mjs` laufen lassen. Ein neues Talent braucht nur `nach` (worauf
es aufbaut); wo es im Baum steht, ergibt sich daraus.

## Offene Entscheidungen

Diese Fragen entscheidet die Nutzerin.

1. **Die Zahl der Tage:** drei für Grundlage und Technik, einmal für den Rest. Ob das so
   passt, und ob einzelne Talente eigene Zahlen bekommen (Feld `tage` am Talent).
2. **Wie viele Talente gleichzeitig in Arbeit sein dürfen.** Bisher beliebig viele.
   Und: Ein geteiltes Talent ist offen, sobald es in einer seiner Sportarten erreichbar
   ist (der Grundsprung etwa über das Boxen, auch wenn im Rope Skipping noch etwas davor
   steht). Ob das so bleiben soll.
3. **Was bewirkt ein Talent im Spiel?** Bisher nichts. Werte steigen nur durch echte
   Übungen; Ausrüstung hebt nie Werte. Denkbar ist anderes (Kleidung, Deko, Titel, neue
   Orte).
4. **Wann der Talentbaum in die echte Fassung kommt** und ob er dort erst bei Level 10 in
   allen vier Werten aufgeht, wie bisher vorgesehen.
5. **Wie passen die Bäume zum bisherigen Plan?** Die Spezifikation beschreibt den
   Talentbaum je Wert, mit Stufen in einem Knoten und dem Ersetzen der Tagesaufgabe. Die
   Bäume hier sind nach Sportarten geordnet; aus einem Talent wird keine Tagesaufgabe.
6. **Meilensteine mit Zahlen** (fünf Kilometer, fünf Klimmzüge): als Wegmarken gedacht.
   Ob sie bleiben, ob sie für Kinder anders heißen.
7. **Alter:** welche Äste Kinder sehen, und ob einzelne Talente für sie ausgeblendet werden.
8. **Welche Sportarten** bleiben, welche fehlen (denkbar: Pilates, Tanzen, Turnen,
   Jonglieren, Hula Hoop, Skifahren, Reiten, Ballsportarten).
