# Design

## Quellen

- pagat.com, „Schnapsen“: weiches und scharfes Schnapsen, Turnier-Wertung nach dem Zudrehen
- de.wikipedia.org, „Schnapsen“: Liste der Verschärfungen beim scharfen Schnapsen, Turnierschnapsen, Schneider-Bummerl, französisches oder doppeldeutsches Blatt je nach Region

Wo die Quellen abweichen, folgt das Spiel der deutschen Wikipedia: Beim scharfen Schnapsen ist Austauschen vor dem ersten Ausspielen verboten (pagat: erst nach dem ersten eigenen Stich).

## Entscheidungen

### Sieben Schalter, drei Vorlagen
Jede Variante ist ein Schalter (`Rules`). Die Vorlagen Weich, Scharf und Turnier setzen alle Schalter; passt keine Vorlage, heißt die Mischung „Eigene Regeln“. Die Engine fragt nur die Schalter ab, nie den Namen der Vorlage.

### Zudrehen bleibt in allen Varianten gleich
Mit nur einer Karte auf dem Trumpf darf nie zugedreht werden; beide Quellen nennen das für weich und scharf.

### Einstellungen gehören zum Tisch
Regeln und Blatt liegen im Spielzustand (`state.rules`, `state.deck`), damit beide Spieler dasselbe sehen. Der Client zeichnet die Karten im Blatt des Tisches und nennt die Karten entsprechend (Ober/Dame, Unter/Bube).

### Gegnersuche
Colyseus filtert über den Metadaten-Schlüssel `settings`: „haus“ an Wirtshaus-Tischen, sonst „<Vorlage>|<Blatt>“. Eigene Regeln gibt es nur an privaten Tischen und gegen den Computer, weil Fremde sich sonst kaum treffen.

### Hausregeln
Die Spalte `venues.settings` speichert Regeln und Blatt als JSON. Fehlt sie oder ist sie ungültig, gilt Weich mit doppeldeutschen Karten. Ältere Datenbanken bekommen die Spalte beim Start per `ALTER TABLE`.

## Risiken

- Laufende Tische behalten ihre Einstellungen, wenn der Wirt die Hausregeln ändert; erst neue Tische übernehmen sie.
