# BoardVerse MAX

**BoardVerse MAX** — Android-first collection of twelve classic board games with a premium cosmic-tabletop visual direction.

## Repository status

The validated BoardVerse MAX 1.2 source archive has passed a fresh extraction check, 52/52 automated tests, a PWA build and a bounded 144-game simulation. Its SHA-256, exact measurements and remaining limitations are recorded in [Source Import Verification](docs/SOURCE_IMPORT_VERIFICATION.md).

**Important:** these checks were performed on the extracted source archive, not on a clean checkout of this GitHub repository. The complete app source, primary game engine, style system and public artwork have not yet been imported in full. Do not treat the ZIP as though all of its contents have already been committed to `main`.

A SHA-256-guarded local importer is now committed at [`scripts/import-source-package.mjs`](scripts/import-source-package.mjs), with Polish instructions in [`docs/IMPORT_GUIDE.md`](docs/IMPORT_GUIDE.md). Run it from a clean local clone on `main`; the script validates tests/build/simulation/benchmark before copying the application files. The importer does not commit or push.

## Product scope

The target application includes:
1. Ludo / Chińczyk
2. Snakes and Ladders / Węże i drabiny
3. Tic-tac-toe / Kółko i krzyżyk
4. Checkers / Warcaby
5. Backgammon / Tryktrak
6. Connect Four / Cztery w rzędzie
7. Mancala
8. Dots and Boxes / Kropki i kwadraty
9. Chess / Szachy
10. Reversi
11. Dominoes
12. Memory

## Target features

- Offline play and hot-seat local multiplayer.
- Local CPU opponents using only legal engine actions.
- Local profiles, player names, XP, achievements, match history and saved sessions.
- 4/8-player knockout tournaments.
- Responsive PWA and native Android wrapper via Capacitor.
- Individual game artwork, accessibility settings and optional original UI audio.
- Online rooms, identity, cross-device sync, ELO, global tournaments and anti-cheat only after a separately deployed authoritative backend exists.

## Architecture and quality rules

See:
- [Roadmap](docs/ROADMAP.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Quality Strategy](docs/QUALITY_STRATEGY.md)
- [Art Direction](docs/ART_DIRECTION.md)
- [Backend Contract](docs/BACKEND_CONTRACT.md)
- [Release Status](docs/RELEASE_STATUS.md)
- [Source Import Verification](docs/SOURCE_IMPORT_VERIFICATION.md)

Core game rules must be pure and deterministic at the application boundary. UI input is untrusted. Persisted state is versioned and validated. CPU decisions pass through the same legal-action validator as human moves. Online matches must be server-authoritative.

## Development

The final application source, lockfile, build scripts and tests must be present in this repository before publishing development commands as verified. Until then the validated source archive is an import input, not evidence that a clean checkout works.

## Android release

A production APK is not complete until the native project is generated, the APK is built, installed and tested on an emulator and a physical Android device. Keep signing keys outside the repository.

## Distribution limit

Every installation or distribution archive must be at most **100 MB**. Split larger distributions into independently verifiable pieces, each no larger than 100 MB.

## Security boundary

No credentials, signing keys, tokens or secrets may be committed. Local storage is not encrypted. Client-side results are not authoritative for online competition or rewards. Randomness based on `Math.random()` is for casual play only, not for wagering or prize-bearing play.
