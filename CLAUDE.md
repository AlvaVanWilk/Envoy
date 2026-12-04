# Envoy

Webapp, die echtes Training als RPG belohnt. Der Spieler trainiert Sportarten aus dem
Talentbaum und trägt ein, was er geschafft hat; davon — und nur davon — steigen die
Werte einer Spielfigur, des Envoy. Der Envoy zieht in einer Parallelwelt los, erkundet, sammelt
Kleidung und kämpft in einer waffenlosen Kampfkunst gegen Geister, die als innere
Dämonen gelesen werden können. Die Spielwelt muss groß und umfangreich genug sein, um nicht als Belohnung, sondern als Kernelement verstanden zu werden. Die Verbesserung des Envoy durch eigene echte Übungen aber alternativlos.

Vollständige Spezifikation: siehe `docs/spezifikation.md`. Bei Widersprüchen zwischen
dieser Datei und der Spezifikation gilt die Spezifikation.

## Nicht verhandelbar

Diese Punkte sind das Konzept. Wenn eine Änderung einen davon verletzt, erst nachfragen.

1. **Die Werte steigen durch echtes Training im Talentbaum.** Was trainiert wird, sucht
   sich der Spieler selbst aus (so gewünscht, 3.12.2026; vorher entschied die App über ein
   tägliches Tageswerk, das sich nicht gut angefühlt hat und mit 5.35 entfallen ist).
2. **Kleiner Einstieg, echte Progression.** Die App ist ambitioniert. Die Einstiegshürde ist
   niedrig, aber vor allem soll sie echte sportliche Progression sichtbar machen und begleiten.
   Der Envoy wird stark, vor allem aber wird der echte Spieler stark; der Envoy hat nichts
   geschafft, was der Spieler nicht wirklich geschafft hat. (So gesagt von der Nutzerin am
   30.11.2026. Die frühere Fassung dieses Punkts, die Leistung und jeden Druck ausschloss, war
   ein Missverständnis und gilt nicht; nichts mehr daraus ableiten.)
3. **Ausrüstung erhöht nie Stats.** Sie stellt Voraussetzungen und gibt Fähigkeiten.
4. **Es gibt kein Helden-XP und kein Heldenlevel.** XP existiert nur pro Stat.
5. **Spielverluste kosten nie zusätzliche reale Aufgaben.** Eine Kampfniederlage kostet
   Zeit im Spiel, nie mehr Training.
6. (Gestrichen am 3.12.2026: Die Grundübungen des Tageswerks gibt es nicht mehr. Was ein
   Envoy damit erreicht hat, bleibt.)
7. **Die App gibt keine medizinischen Ratschläge** und stellt keine Diagnosen.

## Technik

- Reine Webapp: HTML, CSS, JavaScript. Kein Framework, kein Build-Step, keine
  externen Abhängigkeiten zur Laufzeit.
- Läuft auf dem IONOS-Webspace der Nutzerin, aufs iPad als Homescreen-Icon.
- Speicherung lokal im Browser plus Abgleich über einen eigenen `sync.php`-Endpunkt.
  Gespeichert wird eine Ereignisliste, der Spielstand wird daraus berechnet. Jedes Konto
  (Name und Passwort) hat seine eigene Liste; ohne Konto bleibt ein Envoy auf dem Gerät.
- Veröffentlichung: Ein GitHub-Ablauf testet, wandelt die Tabellen um und lädt per SFTP
  auf den IONOS-Webspace: den Arbeitszweig in den Testordner (`<Ordner>-test`, dort als
  „Envoy Test“ gekennzeichnet, mit eigenem Speicher, siehe `js/stage.js`, und eigenem
  Icon mit orangem Hintergrund aus `assets/app/test/`), den Zweig
  `main` in den echten Ordner. Auf `main` kommt nur, was die Nutzerin im Testordner
  angesehen und ausdrücklich freigegeben hat („freigeben“); dann den geprüften Stand
  unverändert auf den Zweig `freigegeben` bringen (Fast-forward). Jeden Tag um 3 Uhr bringt
  `.github/workflows/taeglich-live.yml` ihn auf `main` und lädt hoch (so gewünscht); offene Apps
  laden um 4 Uhr in einem ruhigen Moment von selbst neu (`js/ui/update.js`). Nur die Testfassung zeigt Test-Knöpfe (am Schild
  „Test“, schwebend über der Seite: Stein,
  Pilzholz, Bannsplitter und Ruhm dazu, Plan finden, Kleidung finden, Expedition beenden, Rast in
  den Tiefen beenden, die Kleiderkammer in Safari
  öffnen oder ihren Link kopieren,
  `js/ui/testtools.js`);
  die echte Fassung nie.
- Formen der Oberfläche: kreisrund oder rechteckig, nicht oval.
- **Kein Zugriff auf Apple Health oder die Apple Watch.** Eine Webapp kann das nicht.
  Gemessene Werte (Strecke, Tempo, Haltezeit) werden von Hand eingetragen.
- UI-Texte auf Deutsch. Bezeichner und Kommentare im Code auf Englisch.
- Mobile first. Die App wird fast ausschließlich auf dem iPad und am Telefon benutzt.

## Was in Phase 1 gebaut wird

- Training im Talentbaum (seit 5.35, so gewünscht: der Baum ist von Anfang an offen, auch in
  der echten Fassung; das Tageswerk ist entfallen): jedes eingetragene Training bringt XP für
  den Wert seines Talents, siehe Kernformeln und „Talentbaum“ unten
- Stats, XP, Levelkurve (ein Tag ohne Training kostet nichts)
- Lager als Startansicht (Bild nach Lagerstufe und Tageszeit, darauf das Hygge als Zahl,
  ohne Fortschrittsanzeige, und die Knöpfe „Lager einrichten“ und „Lager aufwerten“;
  Vorrat, Expedition, „Draußen“: ein paar Zeilen zu gesichteten Geistern, Aushang und Tiefen)
- Menü unten mit fünf Punkten (Abenteuer, Talentbaum, Lager, Händler, Handbuch; unter Abenteuer
  alles Draußen als Reiter: Karte, Aushang, Tiefen, Arena, so gewünscht, `js/ui/adventuretabs.js`); oben auf
  jeder Seite eine Leiste mit großem Portrait (vier Werte-Ringe, auch auf der
  Envoy-Seite), dem ruhigen Knopf „Training“ (zum Talentbaum, ohne Zähler) und Einstellungen
- Handbuch als Buch: Anleitung (wächst mit dem Entdeckten), Trainings- und
  Quest-Rückblick (die Tage vor 5.35 mit ihren Aufgaben des Tageswerks), Kompendium, Erfolge; das Buch füllt das Fenster, ohne zu scrollen
  (lange Listen teilen sich auf so viele Seiten, wie das Fenster fasst)
- Charakterfenster mit Paperdoll-Darstellung, Ausrüstungsslots, Inventar-Box, dem
  Namen des Envoy, den Kampfwerten (was die Kleidung dazugibt, in Orange), den übrigen Boni
  und für die Arena dem eigenen Fleiß und den Kampf-Boni der Kleidung, die dort wirken; nach dem ersten Erstellen beginnt das Spiel dort mit einem kurzen,
  überspringbaren Rundgang (Overlay, fünf Schritte, der letzte zeigt auf den Knopf „Training“:
  „Durch dein Training im Talentbaum kannst du deinen Envoy stärken.“), jeder spätere Start ist im Lager
- Konten (Anmelden, Konto erstellen, ohne Konto spielen) und Envoy-Erstellung: Figur,
  Haut- und Haarfarbe, Name, Alter (gespeichert als Geburtsjahr; gedacht für spätere
  Fassungen des Baums für Kinder; das Fenster, das nach dem Alter fragte, ist mit 5.35 entfallen)
- Speicherung und Geräteabgleich pro Konto
- Spielwelt: Karte mit Orten, Quests und täglichen Begegnungen (ein Tipp auf einen Ort
  fächert seine Quests auf; das Fenster einer Quest zeigt Text, Voraussetzung, Belohnung
  und die Dauer; daneben alle Quests als Liste mit Belohnung,
  Filter und Reihenfolge, ein Tipp lässt den Ort aufleuchten), keine Energie (seit 5.37,
  so gewünscht: alles kostet nur Zeit, zehn Sekunden je Punkt Arbeit, der Envoy kann
  beliebig viel tun), Expeditionen in echter
  Zeit (Hinweg, vor Ort, Rückweg; solange der Envoy unterwegs ist, lässt sich alles
  anhängen, er geht direkt weiter; das Fenster zeigt die Dauer),
  Kämpfe und Höhlen ohne Scheitern, Beute, Währung Bannsplitter, dazu Pilzholz und Stein;
  eine Expedition lässt sich live mitverfolgen (Weg, Kampf Runde für Runde, Sammeln,
  Tagebuch, Wörter auf der Karte, `js/ui/scene.js`; auf jeder anderen Seite ein Schild über
  dem Menü, aus dem jeder Fund aufsteigt, `js/ui/tripsign.js`), der Bericht entfaltet sich Fund für
  Fund; nach einer erledigten Aufgabe fliegt ein Licht zum Ring ihres Werts, der wächst
  und mit dem Portrait aufglimmt; Sammeln auf dem Trümmerfeld (eigener Ort gleich beim Lager) ohne
  Weg, Menge wählbar, mit Würfeln (2 bis 4 Stück je Griff, nie weniger als 2)
- Lager: die erste Quest ist das Lagerfeuer (Lagerstufe 1); fünf Lagerstufen
  (Provisorisches Lager, Unterstand, Wackelige Hütte, Stabile Hütte, Steinhäuschen),
  aufzuwerten mit genug Hygge (5, 14, 36, 90), Material und Arbeit (15, 40, 85,
  140 Punkte zu je zehn Sekunden), kein Muss;
  vier Einrichtungen in Stufen mit eigenen Namen (Steinlager und Pilzlager bis Stufe 3,
  Aufbewahrung bis 4, Schlafplatz bis 5; jede Stufe ab der gleichen Lagerstufe), keine
  Quests und nicht auf der Karte, nur über „Lager einrichten“ (Kacheln, Hygge als kleine
  Medaille); Deko ab Lagerstufe 2 (eine Kachel mit Liste, mehr Hygge als Lager und
  Aufbewahrung, mindestens so viel wie das Bett der Stufe, bleibt beim Aufwerten): je
  Stufe ein Plan gleich da, die anderen werden gefunden (an ihrem Ort, bei Geistern oder
  beim Händler; selten, sehr selten, kostbar; nach doppelt so vielen Chancen wie im
  Schnitt sicher), nicht gefundene grau und ohne Namen; gebaute lassen sich abbauen (halbes Material
  zurück, so gewünscht); die Lichterkette (Zeichnung der Nutzerin) am 9. Oktober 2026 sicher beim Händler, sonst mit Glück; Hygge als Summe von Einrichtungen
  und Deko, ab Stufe 2 reichen die Einrichtungen allein nicht; das Lagerbild aus Ebenen
  (Grundbild der Stufe, ab Stufe 2 das Gebäude, Einrichtungen, Deko, Vordergrund; ein Tipp
  zeigt es groß); Rundgänge durch Abenteuer (beim ersten Besuch) und Lager (nach dem Feuer)
- Startoutfit ohne Handschuhe und ohne Schuhe; die ersten Handwickel bringt die Quest „Stoff
  zwischen den Trümmern“ auf dem Trümmerfeld (ohne Voraussetzung, 2 Punkte Arbeit, am ersten Tag
  zu schaffen), die Bastsandalen die Quest „Bast aus dem Pilzhain“ (ohne Voraussetzung,
  2 Punkte Arbeit und ein kurzer Weg)
- Kleidung als Fundstücke: die Teile der Kleiderkammer (Herkunft `fund`, ohne feste Fähigkeit)
  unterwegs bei jeder Quest außer Bauen (3 % je Punkt Arbeit, der erste nach 5 sicher und
  sofort tragbar, sonst spätestens nach 66), bei Geistern und beim Händler; jedes Stück in einer
  eigenen Farbe (12 oder wie gezeichnet, Spalte `faerbbar`, `DYES` in `js/config.js`, umgefärbt
  in `js/ui/look.js`, Haut bleibt); nur, was der Figur passt (Spalte `figur`: Frau, Mann, beide);
  feste Questbelohnungen bleiben wenige; jedes gefundene, erbeutete oder angebotene Stück hat
  eine Güte (schlicht, gut, selten, prächtig) mit 0 bis 3 gewürfelten Boni (Schaden, Treffer,
  Ausweichen, Beruhigen, Tempo der Arbeit, Glück; größer bei stärkerem Envoy, `js/world/bonuses.js`;
  innerhalb der Güte schwächer oder stärker, `spread` in `QUALITIES`, so gewünscht;
  so gewünscht: was Anforderungen stellt, bietet in besonderem Maß etwas: Boni so groß, als wäre der
  Envoy um die Anforderung stärker, und nie schlicht), so gewünscht:
  Ausrüstung hebt nie einen Stat, soll aber wichtig sein;
  Einweben am Lagerfeuer (so gewünscht, `js/world/weave.js`): Güte und Boni eines Stücks gehen
  in ein anderes für denselben Platz, das sein Aussehen behält; das gebende zerfällt, kostet sonst
  nichts, und der Envoy muss es tragen können (so gewünscht)
- Rucksack (von Anfang an, 5 Plätze, am Start leer, nur für Dinge); Pilzholz und Stein
  liegen im Vorrat, ohne Lager 10 je Art, mit Stein- bzw. Pilzlager so viel, wie es fasst
  (gesammeltes ist sofort dort, ohne Erklärung); Händler (Quest ohne Voraussetzung, am ersten
  Tag zu schaffen; dazu jeden Tag je zwei Tränke: Pilztee halbiert die Rast in den Tiefen,
  Quellsud beendet sie), Kompendium der getroffenen Geister
- Erfolge: bisher einer („Angekommen“, +10 % auf jedes Training und aufs Sammeln, nur die
  ersten 15 Minuten nach dem Start)
- Arena (so gewünscht): Ruhmeshalle mit laufender Rangliste der Abbilder aller Konten auf dem
  Server (Forderungsrangliste: bis drei Plätze über oder unter dem eigenen, jedes einmal am
  Tag; Sieg gegen weiter oben nimmt den Platz), Kämpfe entscheidet der Server (`arena.php`)
  aus dem Fleiß, nicht der Begabung (so gewünscht): Fleiß = Tage mit Training in den letzten
  28 Tagen, je Wert einmal am Tag, alle vier zusammen, jedes Training zählt gleich, egal welche
  Stufe (vor 5.35 die Aufgaben des Tageswerks);
  ein echter Kampf entscheidet, nichts steht vorher fest: jeder Tag Fleiß mehr gibt 15 % mehr
  Leben und härtere Treffer (so gewünscht: großer Abstand nahezu, aber nie ganz aussichtslos),
  Schaden, Treffer und Ausweichen der Kleidung wirken mit (so gewünscht), beide schlagen je
  Runde zugleich, fallen beide in derselben Runde, ist es unentschieden; Werte zählen dort nicht, eine Haltung
  gibt es nicht mehr; der Kampf wird Runde für Runde gezeigt; die App sagt nur, dass der Fleiß
  am meisten zählt, nicht wie viel, und nach dem Kampf nicht, warum (so gewünscht);
  Ruhm als eigene Währung nur der Arena, geht nie verloren (Kleidung mit Boni, jeden Tag drei
  Stücke, mindestens selten, und Farben für färbbare Kleidung; Titel kommen mit den Rängen aus
  allem verdienten Ruhm, nicht zum Kaufen, so gewünscht); keine echten Übungsdaten sichtbar
- Aushang (so gewünscht, nicht endlos, `js/world/jobs.js`, ein Reiter unter Abenteuer): jeden Tag drei Aufträge,
  nur Zeit (der Envoy geht an einen Ort, als Aktion seiner Expedition); der Lohn
  steht darauf (ein bestimmtes Kleidungsstück mit Güte oder Bannsplitter, eins von beiden), kein Material; ein
  besonderes Stück kann ab einem Tag auf dem ersten Zettel hängen, bis der Envoy es hat
  (`JOB_FEATURED`, bisher der Steppenrock, gezeichnet von der Tochter der Nutzerin)
- Die Tiefen (so gewünscht, `js/world/depths.js`): unter dem Trümmerfeld, ab dem Lagerfeuer,
  drei Tiefen mit je zehn Ebenen, auf jeder ein Wächter (ein Geist der Welt, so stark wie die
  Ebene); nach dem Hinabsteigen ruht der Envoy (60 Minuten, je Level
  Gelassenheit eine weniger, mindestens 30); Werte und Kleidungsboni entscheiden; ist der
  Wächter zu stark, zieht er sich mit etwas Bannsplittern zurück; je Ebene einmal Bannsplitter,
  oft Kleidung mit Güte (Ebene 5 und 10 sicher)
- Neuigkeiten beim ersten Start einer neuen Fassung (`js/ui/news.js`, im Ton der Nutzerin:
  „Liebe Envoys!“, Überschriften, ein kurzer Satz zum Aufklappen, so gewünscht; jede Neuerung
  mit ihrer Fassung `seit`, gezeigt wird alles seit der zuletzt gesehenen, in einem Fenster); ein Envoy ohne Alter wird danach
  gefragt, das Fenster lässt sich nicht wegklicken
- Berichte einer Expedition erscheinen nur einmal, auch über Geräte hinweg (Ereignis `gesehen`)
- Talentbaum (`js/talents/`, `js/ui/talent*.js`): ein Skillbaum je Sportart (von der Nutzerin
  gewählt: Yoga, Calisthenics, Bouldern, Gerätetraining, Kettlebell, Joggen, Wandern, E-Bike,
  Schwimmen, Tennis, Rope Skipping, Skateboard, Meditation; die Zahlen auf eine Frau
  zugeschnitten, so gewünscht; Fassungen für Kinder und für einen Mann sind denkbar, später).
  Jeder Ast wächst in drei Stufen; am Ende der ersten beiden steht
  eine Prüfung, auf der alles darunter zusammenläuft und die alles darunter braucht; erst dann
  öffnet sich die nächste Stufe, bis dahin bleibt sie verborgen (so gewünscht, 5.27). Das Bild
  ist seit 5.36 ein Hain (so gewünscht): jede Sportart ein eigener Baum, alle nebeneinander,
  zu sehen ist nur, was freigeschaltet ist, und was darauf aufbaut, entfaltet sich erst, wenn
  es geschafft ist; ein Baum wächst mit dem Training, ein unberührter bleibt ein Spross,
  gepflanzt wird nichts (Zeichnung in `js/ui/talentdraw.js`, Claudes Umsetzung). Jeder Baum
  beginnt mit einem einzigen Talent, seinem ersten Trieb: etwas ganz Grundlegendes, niedriger
  als alles andere, eine Etappe; erst danach verzweigt er sich (so gewünscht, 5.38; welche
  Triebe es sind, ist Claudes Vorschlag, Feld `trieb` der Sportart). Ein
  Talent hat Etappen mit Zielen in Zahlen; es zeigt nur die nächste, mit „Starten“ (Timer)
  und „Eintragen“, sagt nach einem Versuch, wie nah er war, und ruht danach nach Art der
  Belastung (so gewünscht, 5.28; `js/talents/training.js`, `js/ui/talentwork.js`); jedes
  eingetragene Training zählt für den Wert des Talents (seit 5.35, so gewünscht); ein
  begonnenes Talent, lange liegen gelassen, wird kalt und will seine letzte Etappe noch einmal
  sehen, Gemeistertes nie (5.29); jede Prüfung bringt einen Titel, der nur im Talentbaum
  steht, nie in der Arena (5.30). Kniffe und Wege (so gewünscht: beides, drei Kniffe): ein
  gemeistertes großes Talent oder Meisterstück bringt einen Kniff, der in der Welt wirkt,
  nie auf einen Wert, drei getragen, nicht unterwegs gewechselt, nicht in der Arena
  (`js/world/kniffe.js`); jede Prüfung öffnet einen Ort auf der Karte mit eigenem Geist, jeder
  über mehr als eine Sportart (`js/world/wege.js`). Aufbau, Regeln und Inhalte des Baums sind
  sonst Claudes Vorschlag und dürfen sich frei ändern; fest ist der Satz aus Punkt 2 und dass
  er zum Stil von Envoy passt. Besprochen und noch nicht gebaut: je Ast ein Kleidungsstück an
  den Prüfungen (Wünsche in der Kleiderkammer, Kennung `<slot>_talent_<ast>`; gebaut wird mit
  den Zeichnungen). Beschreibung in `docs/talentbaum.md` (dort auch, was von der Nutzerin
  stammt und was nicht), alle Talente in `docs/talentbaum-liste.md` (erzeugt mit
  `node tools/talentliste.mjs`)

Freischaltung: Karte, Quests und Talentbaum von Anfang an. Lagerfeuer und Händler über
Quests, Lagerausbau über Hygge, die Orte der Wege über die Prüfungen des Baums.

## Was in Phase 1 NICHT gebaut wird

- Rundgänge für die anderen Seiten (folgen später)
- Mehrspieler über die Arena hinaus, Freunde, Chat
- Ernährungsmodul
- Weitere Erfolge (etwa „100 km spaziert“) und Freischaltungen über Erfolge: nach dem
  Konzept der Nutzerin; Erfolge für echte Übungen zählen nur Summen, nie Serien
- Äste für Tanzen und Beweglichkeit (besprochen, vorerst nicht, so gewünscht)
- Lagerstufen über das Steinhäuschen hinaus (der Knopf sagt dort „Weitere Stufen folgen
  später.“)
- Schlafplatz mit Bonus auf Werte: nie. Er macht die Arbeit schneller (Punkt 4 der Nicht-verhandelbar-
  Liste und das Konzept: Werte steigen nur durch echte Übungen)
- Der Envoy im Bild des Lagers (sitzend, im eigenen Lager-Outfit)
- Endgame: Inhalte reichen vorerst höchstens bis ins gute Midgame, damit Luft nach oben
  bleibt. Wo genau der jetzige Inhalt endet, ist noch offen.

Nicht vorgreifen. Keine Platzhalter-Implementierungen für diese Funktionen bauen,
solange nicht ausdrücklich danach gefragt wird.

## Die vier Stats

| Stat | wächst durch | Hauptwirkung (so gewünscht, wichtig) | Dazu |
| --- | --- | --- | --- |
| Kraft | Talente mit dem Wert Kraft | Schaden im Kampf | Stein beim Sammeln |
| Ausdauer | Talente mit dem Wert Ausdauer | Wege und Arbeit gehen schneller | Leben im Kampf |
| Beweglichkeit | Talente mit dem Wert Beweglichkeit | Ausweichen | Treffen, Pilzholz beim Sammeln |
| Gelassenheit | Talente mit dem Wert Gelassenheit | Geister beruhigen | kürzere Rast in den Tiefen |

Zeigt man auf einen Wert (Maus darüber, auf Telefon und iPad antippen), steht da, was er bewirkt
(`wirkung` in `STATS`, `js/ui/tips.js`).

Start bei 1, Obergrenze 100.

## Kernformeln

**XP pro Training** (seit 5.35): Jedes eingetragene Training eines Talents bringt seinem Wert
XP nach der Stufe des Talents: Grundstufe 16, Aufbaustufe 22, Leistungsstufe 28 (`TRAINING_XP`
in `js/config.js`; eine Prüfung zählt wie ihre Stufe), auch wenn das Ziel der Etappe noch
nicht erreicht ist. Je Wert zählt am Tag nur das beste Training. Das Ereignis trägt den Wert
und die XP (`stat`, `xp`), so zählt auch der Server den Fleiß. Erfolge können darauf einen
Bonus geben (so gewünscht): „Angekommen“ +10 %, gerundet, nur in den ersten 15 Minuten nach
dem Start. Als Zahl angezeigt wird der Gewinn nie. Vor 5.35 brachte eine Aufgabe des
Tageswerks 14 bis 28 XP; diese Ereignisse zählen beim Nachrechnen weiter.

**XP bis zum nächsten Level:**

```
xpToNext(n) = 45 * n**0.45 * (1 + (Math.max(0, n - 9) / 6)**2)
```

Bis Level 10 wirkt nur der erste Teil. Summe bis Level 10: 802 XP.

**Ein Tag ohne Training** kostet seit 5.31 nichts (so gewünscht): Ein Wert wächst nur durch
die eigenen Übungen; bleibt eine Aufgabe liegen, wächst er an dem Tag nicht. Kein Malus, kein
Absinken, kein Hinweis am Tag danach. Der frühere Malus (Tag 1 nichts, Tag 2 bis 7 ein Viertel,
ab Tag 8 der ganze Tagesgewinn, nie unter 60 % des höchsten Levels) gilt nur noch für die Tage
bis 1.12.2026 (`MALUS_LAST_DAY` in `js/config.js`; so gewünscht: nicht rückwirkend, kein Wert
springt).

**Das Tageswerk (bis 5.34):** Jeden Tag vier Aufgaben, je Bereich eine Einheit fester Übungen
mit Stufen, die die App wählte (`js/tasks.js`, `data/uebungen.xlsx`). Es ist mit 5.35 entfallen
(so gewünscht). Seine Ereignisse (`done`, `teil`, `undo`, `mode`) werden beim Nachrechnen
weiter gelesen, damit kein Wert springt; neue entstehen nicht mehr.

**Zeit statt Energie** (seit 5.37, so gewünscht): Nichts kostet Energie, die Leiste gibt es
nicht mehr; der Envoy kann so viel tun, wie man will. Die „Kosten“ einer Quest aus der Tabelle
sind Punkte Arbeit zu je zehn Sekunden; Wege kosten Zeit (zehn Sekunden je 20 Einheiten
Entfernung). Arbeit geht schneller mit Ausdauer (3 % je Level), mit „Tempo“ auf der Kleidung
(im Code `erholung`) und mit einem Schlafplatz (20 bis 40 %, ausgeruht; er gibt nie Werte):
`workTempo` in `js/world/hero.js`. Das ist Claudes Umsetzung und darf sich ändern. Ereignisse
von davor behalten ihre Regeln (Feld `regel`, `RULE_SETS` in `js/config.js`: bis 5.11 eine
Minute je Energie und Wege mit Energie, bis 5.36 zehn Sekunden und eine Leiste von 10 je
Level Ausdauer). Der Text der Lagerfeuer-Quest in `welt.xlsx` spricht noch von Energie; die
App ersetzt ihn (`QUEST_TEXTS` in `js/catalog.js`).

**Sammeln auf dem Trümmerfeld:** je Punkt Arbeit (zehn Sekunden) 2 Stück und bis zu 2 weitere (zwei Würfel,
Chance 25 % bei Level 1, +1,5 Punkte je Level von Kraft für Stein, von Beweglichkeit für
Pilzholz, höchstens 90 %). Nie weniger als 2, keine Fehlwürfe. Die Menge ist frei bis zu dem, was in den Vorrat
passt. Dazu je Punkt Arbeit mit
5 % ein Bannsplitter als Zufallsfund (eigene Würfel; Idee zum Ausprobieren).

## Daten

- `data/uebungen.xlsx` — Übungskatalog des früheren Tageswerks (für das Nachrechnen alter Tage)
- `data/ausruestung.xlsx` — Ausrüstung mit Voraussetzungen, Effekten und Dateinamen
- `data/welt.xlsx` — Orte, Monster, Quests, Lagerstufen, Einrichtungen (mit Hygge), Deko

Alle drei Dateien sind Quelle, nicht Ziel. Nie hineinschreiben. Beim Bauen in ein Format
einlesen, das die App zur Laufzeit nutzt, und die Konvertierung wiederholbar halten.

## Assets

Paperdoll-Ebenen, alle mit identischer Leinwand **1024 × 1536**, PNG mit Alphakanal,
nie zugeschnitten. Reihenfolge hinten nach vorn:

1. Accessoire (Platz für Besonderes: Umhang, Schal, Tasche; liegt je nach Teil)
2. Basisfigur
3. Beinkleidung
4. Schuhe
5. Torso
6. Handwickel (das Gegenstück zur Waffe in der waffenlosen Kampfkunst)
7. Frisur / Kopfbedeckung

Kein Waffen-Slot, kein Gürtel, keine Schulterstücke.

Ein Teil kann an anderer Stelle liegen als sein Slot (Spalte `ebene` in
`ausruestung.xlsx`, Feld `ebene` in der Kleiderkammer, `EBENEN` in `js/config.js`):
Hinter der Figur, Unter der Hose (eingestecktes Hemd), Über den Schuhen (weite Hose),
Über jeder Hose (hohe Stiefel), Unter dem Oberteil, Über dem Oberteil, Ganz vorn.
Das entscheidet die Nutzerin; aus dem Bild allein lässt es sich nicht sicher ablesen.
Dazu kann jede Person ein getragenes Stück selbst eine Ebene nach vorn oder hinten legen
(klein im Fenster des Stücks, Ereignis `lage`, gilt für dieses Stück, so gewünscht).

Icons sind 256 × 256 und werden aus den Zeichnungen der Ebenen freigestellt (so gewünscht).

Wird die Voraussetzung eines getragenen Teils unterschritten, fliegt es aus dem Slot
und wird **nicht mehr gerendert** — die Figur sieht dort aus, als trüge sie nichts.

Zwei Figuren stehen zur Wahl, beide von der Nutzerin gezeichnet: eine Frau
(`assets/figur/`) und ein Mann (`assets/figur/zweite/`, mit eigenen Fassungen von
Hemd, Hose und Handschuhen; seine Icons dazu in `assets/icons/zweite/`). Der Mann trägt
wie die Frau etwas obenherum: ein Unterhemd (`assets/figur/zweite/unterhemd.png`, von der
Nutzerin), direkt über der Basisfigur und unter der Hose, ohne Slot und nicht abzulegen;
in den Einstellungen lässt es sich abschalten (Feld `unterhemd` im Ereignis `envoy`,
`undershirt` in `FIGURES`). Figur und Ausrüstung zeichnet die Nutzerin; keine eigenen
Platzhalter erzeugen. Teile ohne Bild kommen nicht ins Spiel (so gewünscht): kein
Händler, keine Beute, kein Fundstück, keine Quest-Belohnung, bis die Nutzerin sie zeichnet
(`obtainable` in `js/world/clothes.js`); wer eins schon hat, behält es, es wird dann nicht
gezeichnet, als Icon dient das Slot-Symbol. Haut- und Haarfarbe färbt die App im Browser um (`js/ui/look.js`), ebenso
die eigene Farbe eines gefundenen Stücks (Ebene und Icon).

Dateinamen: `slot_name_stufe.png`, Icons mit Präfix `icon_`.

Weitere Bilder: Monster `assets/monster/<id>.png` (512 × 512; die Geister der Wege vorläufig von `node tools/geister.mjs`, das ein Bild der Nutzerin nie überschreibt; Prompts für ihre Midjourney-Bilder in `docs/geister-prompts.md`, für die Deko in `docs/deko-prompts.md`), Lager
`assets/lager/stufe_<n>_<zeit>.jpg` (1792 × 672; Zeit = morgen, tag, abend, nacht; Stufe 0 =
ohne Feuer, bisher nur tag, die anderen Zeiten tönt die App; Stufe 1 = Lagerfeuer),
Portrait des Envoy
`portrait.png` im Ordner jeder Figur (quadratisch, freigestellt, wird umgefärbt), die Übungen
als bewegte Figuren `assets/uebungen/<id>.svg` (ein Abschnitt mit eigener Bewegung, etwa in den
Hampel-Runden: `<übung>-<abschnitt>.svg`, auf Wunsch der Nutzerin von Claude gezeichnet,
mit `tools/uebungsbilder.py`: Comic-Stil mit Umrisslinie, Hemd in der Farbe des Bereichs, ohne Gesicht; auf der Karte der Aufgabe und im Timer; eine Zeichnung
der Nutzerin im Ordner einer Figur geht vor: `uebungen/<übung>.png` für alle Stufen, `uebungen/<id>.png`
für eine; bisher `innehalten.png` für Gelassenheit, je Figur, freigestellt), Icon einer
Deko `assets/icons/icon_einrichtung_<id>.png` (256 × 256; ohne Bild das Deko-Zeichen),
Ebenen des Lagerbilds (1792 × 672, transparent, von der Nutzerin auf dem Tagesbild an
ihrem Platz gezeichnet und unverändert übernommen): Gebäude `assets/lager/gebaeude_<n>[_<teil>].png`,
Einrichtungen `einrichtung_<id>_<stufe>.png`, Deko `deko_<id>.png` und Ausschnitte aus dem
Bild (Felsen, Feuer, Säulen; ihre Teile in `tools/lager-ausschnitte/`, je Tageszeit
`ausschnitt_<name>_<zeit>.png`). Die Reihenfolge von hinten nach vorn ist die der Nutzerin
und steht als `ORDER` in `tools/lager_ebenen.py` (ein Eintrag kann Bedingungen haben: nur bis
zu einer Lagerstufe, nicht mit einer bestimmten Einrichtung); das Skript macht die Ausschnitte. Neue
Ebenen legt sie durchnummeriert in den Ordner `LagerPNGs` im Testordner auf dem Webspace.
Karte
`assets/welt/karte.jpg` (2400 × 1600, 3:2; von Claude gezeichnet mit `node tools/karte.mjs`, die Orte an
ihren Stellen aus `welt.xlsx`; was nicht ganz auf dem Land liegt, lässt das Skript weg und nennt es).

## Kleiderkammer

Austausch-Datenbank zwischen Nutzerin und Claude für alle Kleidungsteile, eine private
Seite auf claude.ai: https://claude.ai/artifact/92pbHMV3YqemSrC4s86ADj. Sie gehört nicht
zur App und ist für Spieler nicht erreichbar (Zugriffsregel: lesen und schreiben erst
ab `admin`). Quelltext der Seite: `tools/kleiderkammer.html`; Änderungen dort machen und
mit dem Werkzeug `Artifact` unter derselben Adresse neu veröffentlichen.

Lesen und Schreiben mit dem Werkzeug `ArtifactData`, Bilder mit `Artifact`
(`action: read`, `path: <Bild-Id>`). Sammlungen:

- `teile`: eine Zeichnung = ein Eintrag. `nr` ist eindeutig, `name` freiwillig (wenn
  vergeben, ebenfalls eindeutig; ohne Namen heißt ein Teil nach Slot und Nummer); wenn
  die Nutzerin über ein Teil spricht, meint sie diesen Namen oder „Nr. 7“. `figur`
  (`frau` = Figur `erste`, `mann` = `zweite`, `beide` = eine Zeichnung für beide Figuren,
  im Spiel nur in `assets/figur/`, ohne eigene Fassung in `zweite/`), `slot`, `ebene`
  (leer = wie der Slot), `bild` und `icon` (Bild-Ids), `gegenstueck`
  (Eintrag der anderen Figur, bei `beide` leer), `freigabe`, `vorgaben` (ihre Wünsche: `verwendung`,
  `questThemen`, `questThemaFrei`, `erfolg`, `bereich`, `stats`, `idee`), `imSpiel`,
  `spiel` (Claudes Angaben: `kennung`, `stufe`, `herkunft`, `voraussetzung`,
  `faehigkeit`, `wirkung`, `seit`, `notiz`).
- `wuensche`: Teile, für die Claude eine Zeichnung braucht (`titel`, `slot`, `figuren`,
  `aussehen`, `bereich`, `stats`, `wofuer`, `kennung`, `teile`, `entscheidung`, `notiz`).
  `entscheidung: "nicht"` heißt: sie will es nicht zeichnen, etwas anderes suchen.
- `config/figuren`: die beiden Basisfiguren für die Vorschau.

Regeln für Claude:

- Nur Teile mit `freigabe: true` verwenden.
- Einträge nicht verändern, außer die Nutzerin bittet ausdrücklich darum. Ausnahme:
  Wird ein Teil ins Spiel genommen (oder wieder heraus), `imSpiel` und `spiel` füllen —
  Anforderung, Fundort, Wirkung. Das ist ihr Spoilerschutz: `spiel` und `wofuer` im Chat
  nicht ungefragt ausbreiten; sie deckt sie in der Datenbank gezielt auf.
- Fehlende Angaben in `vorgaben` darf Claude selbst entscheiden; das Ergebnis steht
  dann in `spiel`, nicht in `vorgaben`.
- Fehlt für einen Fall ein passendes Teil, einen Eintrag in `wuensche` anlegen.
- Vor jedem Schreiben lesen und mit `if_version` schreiben, damit keine Änderung der
  Nutzerin verloren geht.

## Arbeitsweise

- Kernformeln und die sieben Punkte oben nicht eigenmächtig ändern. Vorschlagen ja,
  umsetzen erst nach Rückfrage.
- **Was die Nutzerin im Gespräch sagt, ist oft eine Richtung, eine Idee oder ein Beispiel,
  kein Beschluss** (so gesagt am 30.11.2026). Nicht jede Bemerkung als Regel festschreiben
  und keinen Grundsatz daraus ableiten, den sie nicht ausgesprochen hat. Selbst entscheiden,
  was sinnvoll ist, und im Bericht knapp sagen, was entschieden wurde. In diese Datei kommt
  „so gewünscht“ nur hinter das, was sie für genau diese Sache ausdrücklich wollte; eigene
  Entscheidungen stehen als Stand da, der sich ändern darf. Was hier schon als Regel steht
  und sich als bloße Idee herausstellt, wird gestrichen.
- Wenn eine Entscheidung getroffen wird, die von der Spezifikation abweicht: die
  Spezifikation nachziehen, nicht stillschweigend auseinanderlaufen lassen.
- Kleine, lesbare Module. Die Nutzerin ist keine Entwicklerin und muss den Code lesen
  können, um Vertrauen zu haben.
- Deutsche UI-Texte knapp und ohne erklärende Kleingedruckte.
- „XP“ und „Level“ gibt es nur je Stat, nie für den Helden selbst (Punkt 4 oben). Ein Wert
  steht als Zahl mit Punkt und drei Stellen, „1.375“: vorn groß das Level, dahinter klein,
  wie weit es bis zum nächsten ist, nie aufgerundet (`statValue` in `js/formulas.js`).
  Gewinne stehen nicht als Zahl da („+14 Kraft“ wäre neben „Kraft 1.375“ irreführend);
  eine Aufgabe zeigt nur, wofür sie zählt („für Kraft“).
- In der Spielwelt scheitert nichts. Stats bestimmen Zugang, Dauer und Ertrag.
