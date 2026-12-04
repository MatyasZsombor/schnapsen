# Schnapsen

Online two-player [Schnapsen](https://en.wikipedia.org/wiki/Schnapsen) built with
[Colyseus](https://colyseus.io) and a plain HTML + TypeScript client.

The server is authoritative: it shuffles, deals, checks every move and keeps each
player's hand hidden from the opponent (Colyseus `StateView`).

## Layout

| Path               | What                                                      |
| ------------------ | --------------------------------------------------------- |
| `server/src/game`  | Pure card rules (deck, trick winner, legal plays), no I/O |
| `server/src/rooms` | Colyseus room and synced state schema                     |
| `server/test`      | Vitest unit tests and room tests via `@colyseus/testing`  |
| `client/`          | Vite app: `index.html`, `src/main.ts`, `src/style.css`    |

The client imports the server's types, so room names, messages and state are
type-checked end to end.

## Develop

Needs Node 22 or newer (or `direnv allow` to use the Nix shell).

```sh
npm install
npm run dev        # server on :2567, client on http://localhost:5173
```

Open the client in two browser windows to play against yourself. In development,
the Colyseus monitor is at http://localhost:2567/monitor and the playground at
http://localhost:2567/playground.

| Command             | Does                                                     |
| ------------------- | -------------------------------------------------------- |
| `npm test`          | Run the tests                                            |
| `npm run lint`      | ESLint                                                   |
| `npm run typecheck` | TypeScript, both workspaces                              |
| `npm run format`    | Prettier                                                 |
| `npm run build`     | Build server (`server/build`) and client (`client/dist`) |
| `npm start`         | Run the built server; it also serves the client          |

## Rules implemented so far

- 20-card deck, five cards each, face-up trump under the stock
- Tricks, card points (A 11, 10 10, K 4, Q 3, J 2), winner draws first
- Once the stock is empty: follow suit and win if possible, otherwise trump
- 66 points wins; otherwise the winner of the last trick wins

Not yet: marriages (20/40), exchanging the trump jack, closing the stock, game
points (1-3) and matches to 7.

## CI

- **CI**: lint, format, typecheck, tests and build on Node 22 and 24
- **CodeQL**: security analysis on pushes, PRs and weekly
- **Dependency review**: blocks PRs that add dependencies with high-severity advisories
- **Dependabot**: weekly grouped updates for npm and GitHub Actions; patch and minor
  updates merge automatically once CI passes (Colyseus and major updates stay manual)

## License

MIT
