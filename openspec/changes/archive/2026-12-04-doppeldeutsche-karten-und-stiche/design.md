# Design

## Kontext

Regeln und Zustand liegen auf dem Server (Regel-Engine und Colyseus-Schema); der Client zeichnet die Karten selbst als SVG.

## Entscheidungen

### Interne IDs bleiben, nur die Darstellung ändert sich
Die Engine rechnet weiter mit `hearts`, `diamonds`, `clubs`, `spades` und den Rängen `A`, `10`, `K`, `Q`, `J`. Die Zuordnung zum doppeldeutschen Blatt ist fest: Herz = hearts, Schellen = diamonds, Eichel = clubs, Laub = spades, Ober = Q, Unter = J. So bleiben Tests, Bot und Nachrichten unverändert.

### Farbzeichen mit eigenen Farben
Die Farbzeichen sind SVG-Symbole mit festen Füllfarben (rotes Herz, goldene Schelle, braune Eichel, grünes Laub). Die Eckbeschriftung nimmt die Farbe des Zeichens an. Ober halten ihr Farbzeichen hoch, Unter tief; so sind sie auch ohne Eckbuchstaben unterscheidbar.

### Stiche: öffentlich der erste, privat alle eigenen
`Player.firstTrick` ist für beide Spieler sichtbar. `Player.won` ist ein `view()`-Feld und geht nur an den Besitzer, wie die Handkarten. Alle diese Karten wurden offen gespielt; die eigenen Stiche zu zeigen verrät also nichts Verdecktes.

### Zudrehen
`canClose` verlangt mehr als 2 Karten im Talon, genau wie das Austauschen. Der Server schickt nach dem Zudrehen keine `trumpCard` mehr; der Client zeichnet dann nur verdeckte Karten.

## Risiken

- Wer an französische Karten gewöhnt ist, muss umlernen. Die Regelseite und die Ansage-Texte nennen die neuen Namen.
