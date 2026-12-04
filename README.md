# Schnapsen

Schnapsen online zu zweit: das klassische Kartenspiel aus dem österreichischen
Wirtshaus. Wirtshäuser werden Gastgeber mit eigenen Tischen, Stammtisch-Rangliste
und QR-Code; gegen eine kleine Gebühr zeigen ihre Tische eigene Kartenrückseiten
und Tischhintergründe als Werbung. Pro-Spieler sehen keine Werbung.

Hauptsprache ist Deutsch; die Oberfläche lässt sich auf Englisch umschalten.

## Video

[![Vorschau: ein Spiel im Wirtshaus-Design](docs/demo-vorschau.jpg)](docs/schnapsen-demo.mp4)

Gut 4½ Minuten: Eine Wirtin registriert ihr Wirtshaus mit eigenem Wirtshaus-Konto
(Werbepaket, eigene Bilder, Hausregeln, QR-Code mit geheimem Schlüssel). Ein Spieler
registriert sich, kommt ohne QR-Code nicht ins Wirtshaus, scannt ihn und spielt dort mit
einfachdeutschen Karten. Danach zuhause: Pro, ein Spiel gegen den Computer samt Zudrehen,
ein scharfes Spiel mit französischen Karten, Rangliste, Regelvarianten und Sprache.
[Video ansehen](docs/schnapsen-demo.mp4)

## Funktionen

- **Spiel**: vollständige österreichische Regeln mit 20er/40er, Trumpf austauschen,
  Zudrehen, Farb- und Stichzwang, Spielpunkten 1 bis 3 und Bummerl bis 7
- **Regelvarianten**: weich, scharf oder Turnier, oder eigene Regeln aus sieben Schaltern
  (nach [pagat.com](https://www.pagat.com/marriage/schnaps.html) und der
  [deutschen Wikipedia](https://de.wikipedia.org/wiki/Schnapsen))
- **Kartenblätter**: doppeldeutsch, einfachdeutsch oder französisch
- **Tisch-Einstellungen**: gegen den Computer und an privaten Tischen wählt man Regeln und
  Blatt selbst; online wird immer weich gespielt (das Blatt wählt jeder für sich); im
  Wirtshaus gelten die Hausregeln des Wirts
- **Tische**: gegen den Computer, Online-Gegner, privater Tisch per Link, Tisch im Wirtshaus;
  45 Sekunden pro Zug, Wiederverbinden nach Abbruch, Revanche
- **Zwei Bereiche**: der Hauptbereich mit Online-Spiel, Computergegner, privaten Tischen
  und Rangliste; jedes Wirtshaus mit eigenem Bereich nur mit seinen Tischen, Hausregeln und
  Stammgästen
- **Nur vor Ort**: in ein Wirtshaus kommt man nur durch den QR-Code im Lokal; er enthält
  einen geheimen Schlüssel und gilt nach dem Scan 8 Stunden. Es gibt keine öffentliche
  Liste; der Wirt kann jederzeit einen neuen Code erzeugen
- **Spielerkonten**: Benutzername, E-Mail und Passwort, Passwort zurücksetzen per
  E-Mail-Link, Rangliste aus Online-Spielen; dasselbe Konto spielt online und im Wirtshaus
- **Wirtshaus-Konten**: eigene Registrierung (Wirtshaus und Konto in einem Schritt), nur
  zum Verwalten: Angaben, Hausregeln, QR-Code, Werbepaket; sie können nicht spielen
- **Werbepaket** (Wirtshäuser): eigene Kartenrückseite, eigener Tischhintergrund,
  Werbespruch und Link, an eigenen Tischen, an Online-Tischen und in der Lobby
- **Pro** (Spieler): keine Werbung, immer klassisches Blatt und klassischer Tisch
- **Zahlungen** über Stripe; ohne Stripe-Schlüssel ein Testmodus in der Entwicklung

## Spezifikation (OpenSpec)

Das Verhalten ist mit [OpenSpec](https://github.com/Fission-AI/OpenSpec) beschrieben,
auf Deutsch, in `openspec/specs/`:

| Spezifikation      | Inhalt                                            |
| ------------------ | ------------------------------------------------- |
| `spielregeln`      | Regeln, Wertung, Bummerl, Computergegner          |
| `spieltisch`       | Tischarten, verdeckte Karten, Zeitlimit, Abbrüche |
| `benutzerkonten`   | Registrierung, Anmeldung, Sitzungen, Rangliste    |
| `wirtshaeuser`     | Wirtshaus-Seiten, Verwaltung, QR-Code             |
| `werbung-und-abos` | Werbepaket, Pro, Zahlungen                        |
| `oberflaeche`      | Sprache, klassisches Design, Bedienung            |

Neue Funktionen beginnen als Change in `openspec/changes/` (in Claude Code mit
`/openspec-propose`), werden umgesetzt (`/openspec-apply-change`) und danach
archiviert (`/openspec-archive-change`). `npm run spec` prüft alle Spezifikationen;
die CI tut das bei jedem Push.

## Aufbau

| Pfad               | Inhalt                                                            |
| ------------------ | ----------------------------------------------------------------- |
| `server/src/game`  | Kartenregeln, Regel-Engine und Computergegner (ohne Ein-/Ausgabe) |
| `server/src/rooms` | Colyseus-Raum und synchronisierter Spielzustand                   |
| `server/src/api`   | REST-API: Konten, Wirtshäuser, Bilder, Ranglisten, Zahlungen      |
| `server/src/db.ts` | SQLite-Datenbank (`node:sqlite`)                                  |
| `server/test`      | Tests: Regeln, Raum, API                                          |
| `client/`          | Vite-App in HTML und TypeScript, Karten als SVG                   |
| `openspec/`        | Spezifikationen und Changes                                       |

## Entwickeln

Node 22.20 oder neuer (oder `direnv allow` für die Nix-Umgebung).

```sh
npm install
npm run dev        # Server auf :2567, Client auf http://localhost:5173
```

Zahlungen laufen dabei im Testmodus: „Werbepaket buchen“ und „Pro holen“ aktivieren
sofort, ohne etwas zu verrechnen.

| Befehl              | Macht                                               |
| ------------------- | --------------------------------------------------- |
| `npm test`          | Tests                                               |
| `npm run lint`      | ESLint                                              |
| `npm run typecheck` | TypeScript, beide Workspaces                        |
| `npm run format`    | Prettier                                            |
| `npm run spec`      | OpenSpec-Validierung                                |
| `npm run build`     | Server (`server/build`) und Client (`client/dist`)  |
| `npm start`         | Gebauten Server starten; er liefert auch den Client |

## Betrieb

```sh
cp .env.example .env   # PUBLIC_URL, Stripe- und SMTP-Daten eintragen
docker compose up -d --build
```

Soll die Seite unter einem Unterpfad laufen (etwa `https://host/schnapsen`, wenn es
keine eigene Subdomain gibt), das Image mit `--build-arg BASE_PATH=/schnapsen` bauen,
`PUBLIC_URL` mit Pfad setzen und den Pfad im Reverse-Proxy abschneiden (Caddy:
`handle_path /schnapsen/*`).

Der Container hört auf Port 2567 und speichert Datenbank und Bilder im Volume
`/data`. Davor gehört ein Reverse-Proxy mit HTTPS (zum Beispiel Caddy); WebSockets
müssen durchgereicht werden.

### LeoCloud (HTL Leonding)

Manifeste und Befehle in [`deploy/leocloud`](deploy/leocloud/README.md): Image für
`linux/amd64` nach ghcr.io, ein Pod mit 1-GiB-Volume für die Datenbank, Ingress auf dem
eigenen Hostnamen. Die Schritte beschreibt der Skill in `.claude/skills/leocloud`.

### Stripe einrichten

1. Zwei Produkte mit Monatspreis anlegen (Pro und Werbepaket), die Preis-IDs in
   `STRIPE_PRICE_PRO` und `STRIPE_PRICE_VENUE` eintragen.
2. Einen Webhook auf `https://<domain>/api/billing/webhook` mit den Ereignissen
   `checkout.session.completed`, `customer.subscription.updated` und
   `customer.subscription.deleted` anlegen; das Signing Secret in
   `STRIPE_WEBHOOK_SECRET`.
3. Das Kundenportal aktivieren, damit Kunden ihr Abo selbst kündigen können.

Ohne Stripe-Daten sind Buchungen in Produktion gesperrt.

### E-Mail

Für „Passwort vergessen“ braucht der Server ein SMTP-Postfach: `SMTP_URL`
(zum Beispiel `smtps://benutzer:passwort@smtp.example.at:465`) und `MAIL_FROM`.
Ohne SMTP ist das Zurücksetzen in Produktion abgeschaltet; in der Entwicklung
stehen die E-Mails samt Link im Server-Log.

### Vor dem Start mit echten Kunden

Rechtliches gehört dazu, ist aber nicht Teil des Codes: Impressum, Datenschutzerklärung
(DSGVO) und AGB für die Abos.

## CI

- **CI**: Lint, Format, Typen, Tests, Build und OpenSpec auf Node 22 und 24,
  dazu ein Docker-Build mit Start-Test
- **CodeQL**: Sicherheitsanalyse bei Push, Pull Request und wöchentlich
- **Dependency review**: blockiert Pull Requests mit gefährlichen Abhängigkeiten
- **Dependabot**: wöchentliche Updates; Patch- und Minor-Updates werden nach
  bestandener CI automatisch gemergt (Colyseus und Major-Updates nicht)

## Lizenz

MIT
