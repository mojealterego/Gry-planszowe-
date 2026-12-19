# BoardVerse MAX

**BoardVerse MAX** is an Android-first board-game collection with an offline-first PWA shell. The product direction combines classic tabletop games, local multiplayer, CPU opponents, profiles, achievements and locally hosted tournaments in a premium dark cosmic visual identity.

> Repository initialized from the existing BoardVerse MAX implementation package. This README distinguishes implemented offline capabilities from planned online services.

## Current product scope

### Games
1. Ludo / Chińczyk
2. Snakes and Ladders / Węże i drabiny
3. Tic-tac-toe / Kółko i krzyżyk
4. Checkers / Warcaby
5. Backgammon / Tryktrak
6. Connect Four / Cztery w rzędzie
7. Mancala / Kalah
8. Dots and Boxes / Kropki i kwadraty
9. Chess / Szachy
10. Reversi
11. Domino
12. Memory

### Implemented offline product capabilities
- Local hot-seat games and CPU opponents.
- Game-specific rule engines and legal-action validation.
- Local profiles, player names, XP, achievements, match history and saved sessions.
- Local knockout tournaments for 4 or 8 participants.
- Responsive PWA shell, install metadata and service-worker caching.
- Individual game cover artwork and a cosmic tabletop visual direction.
- Optional procedural UI audio.
- Automated engine, storage, tournament, audio and app smoke tests.

### Explicitly not shipped as online services
- Internet matchmaking and real-time multiplayer.
- Cloud account authentication and cross-device synchronization.
- Global rankings, public tournaments and social graph.
- Server-authoritative anti-cheat and online persistence.

The backend contract is a design boundary, not a deployed backend. Do not present planned online features as working.

## Architecture

- `src/game-engine.js`: pure game rules and state transitions.
- `src/tournament.js`: local tournament domain logic.
- `src/storage.js`: versioned local persistence and validation.
- `src/audio.js`: optional procedural audio.
- `src/app.js`: UI composition and interaction flow.
- `src/styles.css`: responsive visual system.
- `public/`: PWA manifest, service worker, icons and game artwork.
- `tests/`: automated unit, integration and smoke coverage.
- `docs/`: architecture, quality, art direction, backend boundary and release status.

## Local development

Requirements: Node.js 20.19+ or 22.12+.

```bash
npm test
npm run build
npm run dev
```

The build is dependency-light and uses Node.js built-ins. The PWA should be served over HTTPS in production; localhost is suitable for development.

## Android packaging

The project uses Capacitor as the native wrapper boundary. After installing dependencies:

```bash
npm install
npm run android:add
npm run android:debug
```

A native release requires Java 17, Android Studio/SDK and an actual device/emulator verification pass. An APK must not be declared complete until it has been built and installed successfully.

## Quality gates

- Every game action must be validated by its domain engine.
- Persisted state must be schema-checked and recover safely from corrupt storage.
- CPU decisions must never bypass legal-action validation.
- Tournament advancement happens only after a completed match.
- UI text derived from user input must be rendered as text, never injected as HTML.
- Offline behavior must remain functional after the first successful load.
- Performance figures must identify the hardware/runtime used; desktop measurements are not Android measurements.

## Distribution constraint

Every generated installation or distribution archive must be at most **100 MB**. Split larger distributions into independently verifiable parts, each no larger than 100 MB.

## Status

See [Release Status](docs/RELEASE_STATUS.md), [Roadmap](docs/ROADMAP.md), [Architecture](docs/ARCHITECTURE.md) and [Quality Strategy](docs/QUALITY_STRATEGY.md).
