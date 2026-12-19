# Chromium — browser verification

**Build:** BoardVerse MAX 1.2.0 Visual Edition  
**Viewport checks:** desktop 1365×1000; mobile 390×844  
**Runtime:** Chromium headless via Playwright. App modules and same-origin images were assembled into a local test bundle and injected into a blank page because this execution environment blocks browser navigation to loopback/file origins. The service worker was deliberately bypassed for the DOM/UI run.

## Results
| Check | Result |
|---|---|
| Home game cards | 12 / 12 |
| Individual game cover backgrounds | 12 / 12 |
| Hero artwork | Loaded |
| Horizontal overflow at 1365 px | 0 px |
| Horizontal overflow at 390 px | 0 px |
| Ludo setup player-name controls | Rendered |
| Tournament creation, 4 participants | Passed |
| Tic-tac-toe tournament match | Completed through real UI clicks |
| Winner progression to final | P1 advanced correctly |
| Friends page → Memory hot-seat shortcut | Passed |
| Browser page errors / console errors | 0 |

## Boundary of verification
This is a real Chromium DOM/CSS/JavaScript run and UI interaction test, but it does not exercise network-served service-worker installation, browser PWA installation UI, Android WebView, device GPU compositing, touch latency, or hardware-specific memory/battery performance. Those remain release gates for the native/device phase.
