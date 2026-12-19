# BoardVerse MAX

**BoardVerse MAX** — Android-first collection of twelve classic board games with a premium cosmic-tabletop visual direction.

## Repository status

This repository is being populated from the previously validated BoardVerse MAX 1.2 source package. The package has been built and tested separately; the GitHub repository is **not yet a complete application checkout**. The first repository commit contains product documentation and configuration. This follow-up adds the initial portable code modules. The main game engine, presentation layer, styling and artwork still need to be imported and verified in a clean clone before this repository can be called runnable.

Do not treat the ZIP archive created in the development session as though it has already been committed here.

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

Core game rules must be pure and deterministic at the application boundary. UI input is untrusted. Persisted state is versioned and validated. CPU decisions pass through the same legal-action validator as human moves. Online matches must be server-authoritative.

## Development

The final application source, lockfile, build scripts and tests must be present in this repository before publishing development commands as verified. Until then use the attached validated source package only as a reference input, not as evidence that a clean checkout works.

## Android release

A production APK is not complete until the native project is generated, the APK is built, installed and tested on an emulator and a physical Android device. Keep signing keys outside the repository.

## Distribution limit

Every installation or distribution archive must be at most **100 MB**. Split larger distributions into independently verifiable pieces, each no larger than 100 MB.

## Security boundary

No credentials, signing keys, tokens or secrets may be committed. Local storage is not encrypted. Client-side results are not authoritative for online competition or rewards. Randomness based on `Math.random()` is for casual play only, not wagering or prize-bearing play.
