# BoardVerse MAX — release status

## Repository implementation status

The GitHub repository began empty on 2026-12-19. Its first commits introduced product documentation, roadmap, package metadata and initial portable helper modules.

The BoardVerse MAX 1.2 source archive has now been independently revalidated on 2026-12-23. Its SHA-256 is `8fefe4d1424ac0afcd136e8aaf29cd07301f2e5d92321aa472cc5a65ad779668`. It contains 75 files (2,495,067 uncompressed bytes): twelve game engines/catalog, responsive PWA UI, offline storage, local tournament logic, original artwork, scripts and tests. The archive passed ZIP integrity validation, 52/52 Node tests, and a PWA build.

**The validated archive is still not the same thing as source committed to this GitHub repository.** Point 1 remains open until the complete file set is imported and verified from a clean clone. A SHA-256-guarded importer and Polish instructions are available in `scripts/import-source-package.mjs` and `docs/IMPORT_GUIDE.md` (added in commit `a5a4825`). It runs the test/build/simulation/benchmark gates against the extracted package before changing the local worktree, preserves existing documentation and never commits or pushes automatically.

## Partial import commits (2026-12-23)

The following partial source-package files are now committed to `main`:
- `package.json` — full source scripts and Capacitor 7.4.3 dependencies; blob SHA-1 `495e5943a1ee7bb2f3ed30c815a76413a7483a71`.
- `public/icon.svg` — source-identical; blob SHA-1 `4d1d47a1c8c25af684eb89331acce8da6ebd573f`.
- `public/manifest.webmanifest` — source-identical; blob SHA-1 `ef6960d30c6df0dbeb1ce862e395ff9fae4f6f15`.
- `public/sw.js` — source-identical; blob SHA-1 `b768d1d43389d05d233cb803a101d5f64d2161fb`.

These commits do **not** close the import gate. The primary UI, game engine, stylesheet, two critical test files, PNG icons and game artwork are still absent. The service worker's precache references resources that are not yet all present; therefore a working offline PWA has not been verified from the repository checkout.

## Import completion checklist

- [ ] Main game engine and catalog.
- [ ] UI application and all twelve board renderers.
- [ ] Styles and responsive visual system.
- [ ] PWA manifest, service worker, icons and game artwork.
- [ ] Storage, tournament and audio modules with their tests.
- [ ] Build, preview, simulation and Android scripts.
- [ ] Reproducible lockfile and CI.
- [ ] Hash comparison between committed files and the validated source archive.
- [ ] Clean-clone verification.

See [Source Import Verification](SOURCE_IMPORT_VERIFICATION.md) for the exact archive checksum, test results, simulation boundary and reference benchmark.

## Revalidated source-package results (separate development workspace)

| Gate | Result |
|---|---:|
| ZIP integrity | PASS |
| Node automated tests | 52/52 PASS |
| PWA build | PASS |
| Random-game simulation | 144 parties, 26,302 actions, 0 invalid state transitions |
| Simulated games finished | 131/144 |
| Simulations capped at 800 actions | 13/144 (6 Ludo, 7 Chess) |
| Engine benchmark | 500 samples per game |
| Native APK | Not built |
| Physical Android test | Not performed |
| Online backend | Not implemented |

These results are for the extracted archive and are not yet clean-checkout CI evidence.

## Remaining release blockers

1. Complete source and artwork import.
2. Build and automated tests from a clean GitHub checkout.
3. Android Capacitor project generation, debug APK build and device validation.
4. Real Android memory, FPS/frame pacing, latency, thermal and battery measurements.
5. Online backend, account/session lifecycle, authoritative move validation, reconnect/idempotency and abuse prevention.
6. Final accessibility, security, migration, backup/restore and rollback review.
7. Full AAA 3D runtime (models, rigging, authored animation/VFX and GPU budgets) is not part of the current 2D/WebP PWA artwork.

**Release decision: NOT READY FOR PRODUCTION.** Never describe the GitHub repository, an unsigned debug build or an artwork mockup as a finished store-ready Android application.
