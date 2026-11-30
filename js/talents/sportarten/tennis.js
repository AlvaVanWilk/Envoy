// Talentbaum: Tennis, laid out for a woman. A stroke counts by how many of
// ten land where they should, a rally by its length. Beside the strokes:
// the legs, the net, and the match itself, measured in the German
// Leistungsklassen from LK 25 down to LK 1,5.

const von10 = (id, name, treffer, zusatz, nach, text, more = {}) => ({
  id, name, art: 'technik', werte: ['beweglichkeit', 'gelassenheit'], nach, schranke: { treffer, von: 10 }, zusatz, text, ...more,
});
const folge = (id, name, wdh, zusatz, nach, text, more = {}) => ({
  id, name, art: 'technik', werte: ['beweglichkeit', 'ausdauer'], nach, schranke: { wdh }, zusatz, text, ...more,
});
const klasse = (id, lk, nach, art = 'grundlage') => ({
  id, name: `LK ${String(lk).replace('.', ',')}`, art, werte: ['gelassenheit', 'ausdauer', 'beweglichkeit'], mal: 1, nach, schranke: { lk },
  text: 'Die Leistungsklasse des Deutschen Tennis Bunds, erspielt in gewerteten Matches.',
});

export default {
  id: 'tennis',
  name: 'Tennis',
  motto: 'Erst kommt der Ball zurück, dann dorthin, wo er soll.',
  wurzeln: ['beweglichkeit', 'ausdauer', 'gelassenheit'],
  zweige: [
    {
      id: 'beine', name: 'Beine & Fitness',
      knoten: [
        { teil: 'brett', nach: [] },
        { teil: 'seitstuetz', nach: ['brett'] },
        { teil: 'ausfallschritt', nach: [] },
        { teil: 'aussenrotation', nach: [] },
        { teil: 'lauf-20min', nach: [] },
        { teil: 'lauf-30min', nach: ['lauf-20min'] },
        { teil: 'seil-3min', nach: [] },
        { id: 'te-spinne-20', name: 'Spinnenlauf 20 s', art: 'grundlage', werte: ['ausdauer', 'beweglichkeit'], mal: 1, nach: ['ausfallschritt', 'seil-3min'], schranke: { zeit: 20 }, zusatz: 'für den Spinnenlauf',
          text: 'Von der Mitte der Grundlinie nacheinander fünf Bälle von den Ecken und Linienkreuzen des Halbfelds holen und einzeln zurückbringen.' },
        { id: 'te-spinne-19', name: 'Spinnenlauf 19 s', art: 'grundlage', werte: ['ausdauer', 'beweglichkeit'], mal: 1, nach: ['te-spinne-20', 'lauf-20min'], schranke: { zeit: 19 }, zusatz: 'für den Spinnenlauf',
          text: 'Der Spinnenlauf in neunzehn Sekunden.' },
        { id: 'te-spinne-18', name: 'Spinnenlauf 18 s', art: 'meilenstein', werte: ['ausdauer', 'beweglichkeit'], nach: ['te-spinne-19', 'lauf-30min'], schranke: { zeit: 18 }, zusatz: 'für den Spinnenlauf',
          text: 'Der Spinnenlauf in achtzehn Sekunden.' },
        { id: 'te-spinne-17', name: 'Spinnenlauf 17 s', art: 'wipfel', werte: ['ausdauer', 'beweglichkeit'], nach: ['te-spinne-18'], schranke: { zeit: 17 }, zusatz: 'für den Spinnenlauf',
          text: 'Der Spinnenlauf in siebzehn Sekunden: die Zeit sehr schneller Spielerinnen.' },
      ],
    },
    {
      id: 'grund', name: 'Grundschläge',
      knoten: [
        folge('te-tippen', 'Ball tippen', 50, 'Mal auf dem Schläger', [], 'Den Ball auf der Schlägerfläche hochhalten, im Wechsel mit Vorhand- und Rückhandseite.'),
        folge('te-wand-vh', 'Wand Vorhand', 10, 'in Folge an die Ballwand', ['te-tippen'], 'Der Ball springt einmal auf, die Vorhand spielt ihn über die Netzlinie an die Wand zurück.'),
        folge('te-wand-rh', 'Wand Rückhand', 10, 'in Folge an die Ballwand', ['te-tippen'], 'Wie zuvor, nur mit der Rückhand.'),
        folge('te-wand-30', 'Wand 30', 30, 'in Folge, Vorhand und Rückhand gemischt', ['te-wand-vh', 'te-wand-rh'], 'Dreißig Schläge an die Wand, ohne dass der Ball verspringt.'),
        folge('te-klein', 'Kleinfeld 20', 20, 'Schläge im Ballwechsel aus den T-Feldern', ['te-wand-vh', 'te-wand-rh'], 'Mit Partnerin im Kleinfeld: kurze Ausholbewegung, der Ball landet im gegenüberliegenden T-Feld.'),
        folge('te-rally-10', 'Ballwechsel 10', 10, 'Schläge von der Grundlinie, mit Partnerin', ['te-klein'], 'Von Grundlinie zu Grundlinie, jeder Ball landet im Einzelfeld.'),
        folge('te-rally-20', 'Ballwechsel 20', 20, 'Schläge von der Grundlinie, mit Partnerin', ['te-rally-10', 'te-wand-30'], 'Zwanzig Schläge ohne Fehler von der Grundlinie.', { art: 'meilenstein', koennen: true }),
        folge('te-cross-vh', 'Vorhand cross', 20, 'Schläge im Ballwechsel, alle ins Cross-Feld', ['te-rally-20'], 'Beide spielen nur Vorhand, diagonal von Ecke zu Ecke.'),
        folge('te-cross-rh', 'Rückhand cross', 20, 'Schläge im Ballwechsel, alle ins Cross-Feld', ['te-rally-20'], 'Beide spielen nur Rückhand, diagonal von Ecke zu Ecke.'),
        folge('te-rally-50', 'Ballwechsel 50', 50, 'Schläge von der Grundlinie, mit Partnerin', ['te-cross-vh', 'te-cross-rh'], 'Fünfzig Schläge ohne Fehler von der Grundlinie.', { art: 'meilenstein', koennen: true }),
        von10('te-laenge', 'Länge', 8, 'hinter die T-Linie, aus dem Ballwechsel', ['te-rally-20'], 'Der Ball landet im hinteren Drittel des Felds.'),
        von10('te-longline', 'Longline', 8, 'aus dem Zuspiel ins Longline-Feld', ['te-cross-vh', 'te-cross-rh'], 'Aus dem Cross-Ball die Richtung wechseln und entlang der Seitenlinie spielen.'),
        von10('te-topspin', 'Topspin', 8, 'hoch über das Netz und im Feld', ['te-laenge'], 'Der Schläger zieht von unten nach oben über den Ball, er fliegt hoch übers Netz und fällt steil ins Feld.'),
        von10('te-slice', 'Slice-Rückhand', 7, 'flach und hinter die T-Linie', ['te-cross-rh'], 'Der Schläger schneidet von oben nach unten unter den Ball, er bleibt flach und rutscht nach dem Aufsprung.'),
        von10('te-stopp', 'Stopp', 5, 'springt zweimal im T-Feld auf', ['te-slice'], 'Kurz hinter das Netz gespielt, mit so wenig Tempo, dass der Ball zweimal im T-Feld aufspringt.'),
        von10('te-lob', 'Lob', 6, 'über die Netzspielerin, hinter die T-Linie', ['te-topspin'], 'Hoch über die Spielerin am Netz, der Ball landet im hinteren Drittel.'),
        von10('te-winkel', 'Kurz cross', 5, 'in den Winkel vor der T-Linie', ['te-topspin', 'te-longline'], 'Ein spitzer Winkel: Der Ball landet nahe der Seitenlinie vor der T-Linie.'),
        von10('te-inside-out', 'Inside-out', 7, 'Vorhand aus der Rückhandecke, cross', ['te-winkel', 'te-rally-50'], 'Die Rückhand umlaufen und mit der Vorhand diagonal in die andere Rückhandecke spielen.', { art: 'wipfel', koennen: true }),
      ],
    },
    {
      id: 'aufschlag', name: 'Aufschlag & Return',
      knoten: [
        von10('te-wurf', 'Ballwurf', 8, 'landet vor dem vorderen Fuß', [], 'Der gestreckte Arm führt den Ball ohne Drall nach oben. Fiele er zu Boden, läge er eine Schlägerlänge vor dem vorderen Fuß.'),
        von10('te-aufschlag-t', 'Aufschlag, T-Linie', 8, 'von der T-Linie ins Aufschlagfeld', ['te-wurf'], 'Von der T-Linie über Kopf ins diagonale Aufschlagfeld.'),
        von10('te-aufschlag-5', 'Aufschlag', 5, 'von der Grundlinie ins Feld', ['te-aufschlag-t'], 'Von der Grundlinie über Kopf ins diagonale Aufschlagfeld, von beiden Seiten.'),
        von10('te-aufschlag-7', 'Aufschlag 7 von 10', 7, 'von der Grundlinie ins Feld', ['te-aufschlag-5'], 'Sieben von zehn ersten Aufschlägen im Feld.', { art: 'meilenstein', koennen: true }),
        von10('te-zweiter', 'Zweiter Aufschlag', 9, 'mit Drall, sicher ins Feld', ['te-aufschlag-7'], 'Mit Drall und Sicherheit: Neun von zehn landen im Feld.'),
        von10('te-ziel', 'Aufschlag ins Ziel', 5, 'in die angesagte Hälfte des Felds', ['te-aufschlag-7'], 'Vor dem Aufschlag ansagen, ob nach außen oder durch die Mitte, und dort treffen.'),
        von10('te-ziel-7', 'Ziel 7 von 10', 7, 'in die angesagte Hälfte des Felds', ['te-ziel', 'te-zweiter'], 'Sieben von zehn Aufschlägen in die angesagte Hälfte.', { art: 'meilenstein', koennen: true }),
        von10('te-slice-aufschlag', 'Slice-Aufschlag', 6, 'mit Seitendrall ins Feld', ['te-zweiter'], 'Der Schläger trifft den Ball seitlich, er dreht nach außen weg.'),
        von10('te-kick', 'Kick-Aufschlag', 6, 'springt über Schulterhöhe ab', ['te-slice-aufschlag'], 'Der Schläger bürstet von unten nach oben über den Ball, er springt hoch und seitlich ab.'),
        von10('te-return', 'Return', 7, 'gegen den ersten Aufschlag ins Feld', ['te-rally-20', 'te-aufschlag-5'], 'Kurze Ausholbewegung, früh treffen: Sieben von zehn ersten Aufschlägen kommen ins Feld zurück.'),
        von10('te-return-tief', 'Return tief', 7, 'hinter die T-Linie', ['te-return', 'te-laenge'], 'Der Return landet im hinteren Drittel und nimmt der Aufschlägerin den Angriff.'),
        { id: 'te-ohne-doppelfehler', name: 'Ohne Doppelfehler', art: 'wipfel', werte: ['gelassenheit'], koennen: true, nach: ['te-ziel-7', 'te-kick', 'te-match'], schranke: { anzahl: 2 }, zusatz: 'Sätze im Match',
          text: 'Ein Match über zwei Sätze ohne einen einzigen Doppelfehler.' },
      ],
    },
    {
      id: 'netz', name: 'Netzspiel',
      knoten: [
        folge('te-volley-vh', 'Volley Vorhand', 10, 'in Folge aus dem Zuspiel, ins Feld', ['te-wand-vh'], 'Ohne Ausholen, der Schläger vor dem Körper, das Handgelenk fest. Der Ball wird vor dem Körper getroffen.'),
        folge('te-volley-rh', 'Volley Rückhand', 10, 'in Folge aus dem Zuspiel, ins Feld', ['te-wand-rh'], 'Wie zuvor, auf der Rückhandseite.'),
        folge('te-volley-20', 'Volley-Volley 20', 20, 'mit Partnerin, ohne Aufsprung', ['te-volley-vh', 'te-volley-rh'], 'Beide stehen an der T-Linie und spielen den Ball direkt aus der Luft hin und her.'),
        folge('te-volley-50', 'Volley-Volley 50', 50, 'mit Partnerin, ohne Aufsprung', ['te-volley-20'], 'Fünfzig Volleys hin und her, ohne dass der Ball den Boden berührt.', { art: 'meilenstein', koennen: true }),
        von10('te-schmetter', 'Schmetterball', 7, 'aus dem hohen Zuspiel ins Feld', ['te-aufschlag-5', 'te-volley-20'], 'Seitlich zurücklaufen, der freie Arm zeigt zum Ball, getroffen wird am höchsten Punkt.'),
        von10('te-halbvolley', 'Halbvolley', 6, 'direkt nach dem Aufsprung, ins Feld', ['te-volley-20', 'te-klein'], 'Der Ball wird unmittelbar nach dem Aufsprung genommen, tief aus den Knien.'),
        von10('te-angriff', 'Angriff und Volley', 6, 'Angriffsball, nachrücken, Volley ins Feld', ['te-longline', 'te-volley-20'], 'Einen kurzen Ball longline angreifen, ans Netz aufrücken und den nächsten Ball als Volley ins freie Feld spielen.'),
        von10('te-volley-stopp', 'Volley-Stopp', 5, 'springt zweimal im T-Feld auf', ['te-angriff', 'te-stopp', 'te-volley-50'], 'Der Volley nimmt dem Ball das Tempo, er fällt kurz hinter das Netz.', { art: 'wipfel', koennen: true }),
      ],
    },
    {
      id: 'spiel', name: 'Spiel & Wettkampf',
      knoten: [
        { id: 'te-tiebreak', name: 'Tiebreak', art: 'technik', werte: ['gelassenheit'], mal: 1, nach: ['te-rally-10', 'te-aufschlag-5'], schranke: { anzahl: 1 }, zusatz: 'Tiebreak bis 7, selbst gezählt',
          text: 'Ein Tiebreak mit Aufschlagwechsel und Seitenwechsel, die Punkte selbst gezählt.' },
        { id: 'te-satz', name: 'Ein Satz', art: 'technik', werte: ['gelassenheit', 'ausdauer'], mal: 1, nach: ['te-tiebreak'], schranke: { anzahl: 1 }, zusatz: 'Satz mit Aufschlag und Zählen',
          text: 'Ein ganzer Satz nach den Regeln, mit eigenem Aufschlag.' },
        { id: 'te-match', name: 'Match', art: 'meilenstein', werte: ['gelassenheit', 'ausdauer'], nach: ['te-satz', 'te-rally-20'], schranke: { anzahl: 1 }, zusatz: 'Match über zwei Gewinnsätze',
          text: 'Ein Match über zwei Gewinnsätze zu Ende gespielt.' },
        { id: 'te-doppel', name: 'Doppel', art: 'technik', werte: ['gelassenheit', 'beweglichkeit'], mal: 1, nach: ['te-satz', 'te-volley-20'], schranke: { anzahl: 3 }, zusatz: 'Matches im Doppel',
          text: 'Drei Matches im Doppel, mit Aufstellung am Netz und Absprache.' },
        { id: 'te-sieg', name: 'Erster Sieg', art: 'meilenstein', werte: ['gelassenheit'], nach: ['te-match'], schranke: { anzahl: 1 }, zusatz: 'gewonnenes Match im Verein oder Turnier',
          text: 'Ein gewertetes Match gewonnen, in der Mannschaft oder bei einem Turnier.' },
        klasse('te-lk-24', 24, ['te-sieg']),
        klasse('te-lk-22', 22, ['te-lk-24', 'te-aufschlag-7']),
        klasse('te-lk-20', 20, ['te-lk-22', 'te-rally-50'], 'meilenstein'),
        klasse('te-lk-18', 18, ['te-lk-20', 'te-zweiter']),
        klasse('te-lk-15', 15, ['te-lk-18', 'te-return-tief', 'te-spinne-19'], 'meilenstein'),
        klasse('te-lk-12', 12, ['te-lk-15', 'te-angriff']),
        klasse('te-lk-10', 10, ['te-lk-12', 'te-ziel-7', 'te-spinne-18'], 'meilenstein'),
        klasse('te-lk-7', 7, ['te-lk-10']),
        klasse('te-lk-5', 5, ['te-lk-7'], 'meilenstein'),
        klasse('te-lk-3', 3, ['te-lk-5']),
        klasse('te-lk-1', 1.5, ['te-lk-3'], 'wipfel'),
      ],
    },
  ],
};
