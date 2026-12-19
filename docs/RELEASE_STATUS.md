# BoardVerse MAX — release status

## Repository implementation status

The GitHub repository began empty on 2026-12-19. Its first commit introduced the product README, architecture, phased roadmap, quality strategy and package metadata.

The source package BoardVerse MAX 1.2 was produced and validated separately. It contains twelve board-game engines, responsive PWA UI, offline storage, local tournament logic, original artwork, scripts and tests. **That package is not the same thing as source already committed to this GitHub repository.**

The next repository work is to import and validate the application source:
- [ ] Main game engine and catalog.
- [ ] UI application and all twelve board renderers.
- [ ] Styles and responsive visual system.
- [ ] PWA manifest, service worker, icons and game artwork.
- [ ] Storage, tournament and audio modules with their tests.
- [ ] Build, preview, simulation and Android scripts.
- [ ] Reproducible lockfile and CI.

## Existing package verification (separate development workspace)

| Gate | Recorded result |
|---|---:|
| Node automated tests | 52/52 PASS |
| PWA build | PASS |
| Random-game simulation | 144 parties, 26,302 actions, 0 invalid state transitions |
| Browser UI check | 12 game cards, phone/desktop viewport checks, local tournament progression |
| Native APK | Not built |
| Physical Android test | Not performed |
| Online backend | Not implemented |

The separate package's report files contain the full test boundary and limitations. Those numbers must be rerun from this repository after source import; they are not yet clean-checkout CI evidence.

## Remaining release blockers

1. Complete source and artwork import.
2. Build and automated tests from a clean GitHub checkout.
3. Android Capacitor project generation, debug APK build and device validation.
4. Real Android memory, FPS/frame pacing, latency, thermal and battery measurements.
5. Online backend, account/session lifecycle, authoritative move validation, reconnect/idempotency and abuse prevention.
6. Final accessibility, security, migration, backup/restore and rollback review.
7. Full AAA 3D runtime (models, rigging, authored animation/VFX and GPU budgets) is not part of the current 2D/WebP PWA artwork.

**Release decision: NOT READY FOR PRODUCTION.** Never describe the GitHub repository, an unsigned debug build or an artwork mockup as a finished store-ready Android application.
