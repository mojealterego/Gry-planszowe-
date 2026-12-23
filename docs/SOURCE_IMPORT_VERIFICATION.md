# Source import verification — BoardVerse MAX 1.2.0

**Verification date:** 2026-12-23  
**Archive:** `BoardVerse-MAX-1.2-Source.zip`  
**Archive SHA-256:** `8fefe4d1424ac0afcd136e8aaf29cd07301f2e5d92321aa472cc5a65ad779668`  
**Archive size:** 2,143,578 bytes  
**Entries:** 75 files  
**Uncompressed archive size:** 2,495,067 bytes

## Additional verified files committed to GitHub main (2026-12-23)

The repository now also contains the following files with blob hashes matching the validated source archive:
- `public/icon.svg`: `4d1d47a1c8c25af684eb89331acce8da6ebd573f`
- `public/manifest.webmanifest`: `ef6960d30c6df0dbeb1ce862e395ff9fae4f6f15`
- `public/sw.js`: `b768d1d43389d05d233cb803a101d5f64d2161fb`
- `package.json`: `495e5943a1ee7bb2f3ed30c815a76413a7483a71`

This is a partial import only. The app entry point, primary engine, full stylesheet, critical tests, PNG icons and game artwork remain absent from the GitHub tree. Since the service worker cache list points to several of those absent paths, this commit set must not be interpreted as a runnable or offline-ready PWA.

## Reproducible checks performed on the extracted source package

Environment: Node.js v22.16.0, npm 10.9.2, Linux x64.

| Check | Result |
|---|---:|
| ZIP integrity (`unzip -t`) | PASS — no errors |
| Automated Node test suite | 52 passed, 0 failed |
| PWA build (`npm run build`) | PASS |
| Bounded simulation | 144 games, 26,302 actions |
| Invalid state transitions | 0 |
| Completed simulated games | 131 |
| Games reaching the 800-action cap | 13 |
| Engine benchmark | 500 samples per game |

The 13 capped simulations were six Ludo games and seven Chess games. This does not imply a failed move transition, but it does show that the simulation did not finish those games within the configured cap. CPU strategy completion and draw/termination behaviour need further review.

## Reference benchmark

The Node.js benchmark measured initial game creation plus initial legal-move generation. Results are reference measurements from Linux x64, not Android device performance certification.

| Game | p50 ms | p95 ms | p99 ms |
|---|---:|---:|---:|
| Ludo | 0.0020 | 0.0149 | 0.0400 |
| Snakes and Ladders | 0.0016 | 0.0125 | 0.0242 |
| Tic-tac-toe | 0.0027 | 0.0041 | 0.0243 |
| Checkers | 0.0072 | 0.0306 | 0.1438 |
| Backgammon | 0.0022 | 0.0033 | 0.0261 |
| Connect Four | 0.0025 | 0.0047 | 0.0468 |
| Mancala | 0.0043 | 0.0049 | 0.0239 |
| Dots and Boxes | 0.0088 | 0.0110 | 0.0871 |
| Chess | 0.1250 | 0.2860 | 0.7058 |
| Reversi | 0.0117 | 0.0696 | 0.1568 |
| Dominoes | 0.0088 | 0.0139 | 0.0473 |
| Memory | 0.0076 | 0.0087 | 0.0354 |

Observed process memory during the benchmark: heap 6.26 MB, RSS 38.71 MB. These figures are process-level Linux observations only.

## GitHub repository import status

**Point 1 is not complete in the GitHub repository.** The above checks were executed against the extracted source archive, not against a clean clone of this repository.

The repository tree still lacks the complete application entry point and primary game engine, the full style system, the game artwork set, the full app smoke test and associated PWA public assets. The source archive is a validated import input; it must not be described as already merged into `main`.

Completion gate:
- [ ] Import every required source, test, script, documentation and public asset file from the verified archive.
- [ ] Compare committed file hashes with the extracted source manifest.
- [ ] Run `npm ci`, `npm test`, `npm run build`, `npm run simulate` and `npm run bench` from a clean clone of `main`.
- [ ] Confirm the app loads with all 12 game cards and all required artwork URLs resolve.
- [ ] Keep all distribution archives at or below 100 MB.

## Release boundary

No APK was built, no emulator or physical Android device was tested, and no online backend was implemented by these checks. This verification does not certify full AAA 3D graphics, production security, Android performance, or production readiness.
