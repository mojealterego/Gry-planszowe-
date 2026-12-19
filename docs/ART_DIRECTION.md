# BoardVerse MAX — Art Direction / Visual Edition

## Motyw
BoardVerse uses a premium tabletop-universe visual language: deep ink/plum backgrounds, cinematic board-game CGI artwork, violet light, warm metallic gold, glass-like surfaces and restrained teal highlights. The home hero provides a single high-impact world scene; each of the twelve games has an individual cover crop, while setup and gameplay use matching game artwork as a contextual backdrop.

## Paleta
| Token | Value | Use |
|---|---|---|
| `--bg` | `#090812` | Primary app canvas |
| `--panel` | `#151321` | Cards and surfaces |
| `--purple` | `#b69aff` | Focus, active navigation, selected state |
| `--gold` | `#f0c66c` | Primary actions, trophies and premium accents |
| `--muted` | `#aaa4bd` | Secondary labels |
| `--text` | `#fbf8ff` | Main text |

## Asset inventory
All runtime artwork is local. The PWA does not depend on third-party image hosts.

| Asset | Purpose |
|---|---|
| `public/boardverse-world.webp` | Main cinematic hero |
| `public/art-ludo.webp`, `art-snakes.webp`, `art-tictactoe.webp` | Ludo, Snakes, Tic-tac-toe cards |
| `public/art-checkers.webp`, `art-backgammon.webp`, `art-connect.webp` | Checkers, Backgammon, Connect Four cards |
| `public/art-mancala.webp`, `art-dots.webp`, `art-chess.webp` | Mancala, Dots and Boxes, Chess cards |
| `public/art-reversi.webp`, `art-domino.webp`, `art-memory.webp` | Reversi, Domino, Memory cards |
| `public/icon.svg`, `icon-192.png`, `icon-512.png` | Brand and PWA icons |
| `assets/boardverse-icon-1024.png` | Android launcher master |

## UI states
- Idle: subdued surfaces and no motion beyond subtle card elevation.
- Loading: AI turn text and disabled board interaction, preserving board visibility.
- Success: winner surfaces, completed tournament advancement and profile confirmation.
- Empty: explicit empty states in history and filtered game results.
- Error: toast or modal for invalid setup/storage/online-only operations.

## Motion and accessibility
- Reduced-motion setting removes transitions and animations at the root.
- Focus-visible outlines, semantic labels on key controls and live status announcements remain enabled.
- The catalog reflows for compact phones through desktop widths; boards use responsive widths.

## Deliberate quality boundary
The artwork is generated 2D cover imagery and custom vector/icon design. It is not a full AAA 3D asset pipeline: the current build has no skeletal character animation, real-time 3D rendering, authored particle/VFX system, full soundtrack, or device-certified frame-time budget. Those items require a later native rendering/assets phase and physical-device profiling.
