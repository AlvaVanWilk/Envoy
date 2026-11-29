# Talentbaum: die Bäume der Sportarten

Stand: Vorschau. Die Bäume sind Inhalt, keine Mechanik: Nichts lässt sich freischalten oder
abhaken, und nichts davon wirkt im Spiel. Zu sehen sind sie nur in der Testfassung, unter
„Talentbaum“. Die echte Fassung zeigt weiter die Seite mit dem Schloss.

Alle Talente zum Durchlesen: [talentbaum-liste.md](talentbaum-liste.md).

## Das Bild

- **Der Stamm ist das Tageswerk.** Seine vier Ringe sind die vier Werte. Jede Sportart wächst
  aus den Werten, die sie braucht (ihre Wurzeln). Die Grundübungen sind damit nie Vorstufe,
  sondern das, woraus alles wächst.
- **Ein Ast ist eine Sportart**, ein **Zweig** ein Teilgebiet darin (bei der Kettlebell etwa
  „Hüfte & Schwung“ oder „Drücken“), ein **Talent** ein Knoten.
- **Die Krone** zeigt alle Äste von oben. Bänder verbinden die Stellen, an denen sich zwei
  Sportarten ein Talent teilen.
- Ein Talent baut auf anderen auf. Was weiter oben steht, kommt später.

## Ein Talent

| Angabe | Bedeutung |
| --- | --- |
| Name | kurz, höchstens zwei Zeilen unter dem Schild |
| Art | Grundlage, Technik, Wissen (eckig), Meilenstein (Kupferring), Wipfel (das Ende eines Zweigs) |
| Werte | ein bis drei der vier Werte; der erste gibt die Farbe und das Zeichen |
| Text | was es ist und wie es geht, ein bis zwei Sätze |
| Woran du es merkst | ein Satz, an dem sich erkennen lässt, dass es sitzt |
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
- „Woran du es merkst“ beschreibt etwas, das sich sehen, hören oder spüren lässt.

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
| `js/ui/talents.js`, `talentcrown.js`, `talenttree.js`, `panzoom.js`, `sporticons.js` | die Seiten |
| `tools/talentliste.mjs` | schreibt `docs/talentbaum-liste.md` neu |

Ein Talent ändern: den Text in der Datei der Sportart ändern, `node --test tests/talents.test.mjs`
und `node tools/talentliste.mjs` laufen lassen. Ein neues Talent braucht nur `nach` (worauf
es aufbaut); wo es im Baum steht, ergibt sich daraus.

## Offene Entscheidungen

Diese Fragen entscheidet die Nutzerin; gebaut ist dazu nichts.

1. **Wie wird ein Talent erreicht?** Selbst abhaken („Woran du es merkst“), oder über das
   Tageswerk, oder beides. Die App kann nichts messen.
2. **Was bewirkt ein Talent im Spiel?** Werte steigen nur durch echte Übungen; Ausrüstung
   hebt nie Werte. Denkbar ist vieles andere (Kleidung, Deko, Titel, neue Orte), entschieden
   ist nichts.
3. **Wer wählt die Sportart?** Im Tageswerk wählt die App. Ob ein Ast gewählt werden darf
   und ob daraus Aufgaben des Tageswerks werden (die Spezifikation spricht vom Ersetzen der
   Tagesaufgabe), ist offen.
4. **Wie passen die Bäume zum bisherigen Plan?** Die Spezifikation beschreibt den
   Talentbaum je Wert (Kraft verzweigt, Ausdauer parallel, Beweglichkeit nach Körperregion,
   Gelassenheit schmal und tief). Die Bäume hier sind nach Sportarten geordnet und tragen
   die Werte als Farben.
5. **Meilensteine mit Zahlen** (fünf Kilometer, fünf Klimmzüge): als Wegmarken gedacht.
   Ob sie bleiben, ob sie für Kinder anders heißen.
6. **Alter:** welche Äste Kinder sehen, und ob einzelne Talente für sie ausgeblendet werden.
7. **Welche Sportarten** bleiben, welche fehlen (denkbar: Pilates, Tanzen, Turnen,
   Jonglieren, Hula Hoop, Skifahren, Reiten, Ballsportarten).
