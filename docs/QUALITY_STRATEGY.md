# Quality Strategy

## Required test layers

### Unit
- Game setup, legal action generation, state transitions and terminal outcomes.
- Special rules: promotion, castling, en passant, mandatory capture, bearing off, multi-capture and draw conditions.
- Tournament bracket progression, duplicate completion and invalid match references.
- Storage schema validation, migrations and corrupted payload recovery.
- Audio disabled/reduced-motion behavior and preference persistence.

### Integration
- Full match lifecycle: setup → moves → finish → XP/history → persisted resume.
- Tournament lifecycle across all rounds.
- Offline restart and cache upgrade.
- Storage failure, quota exhaustion and malformed persisted state.
- CPU returns legal actions only.

### Browser E2E
- Phone/tablet/desktop viewports.
- Keyboard and touch navigation.
- Profile editing and malicious input rendering.
- Every game card opens the correct board.
- Save, reload, resume, finish and reset flows.
- Offline first-load and subsequent cached launch.

### Android E2E
- Install/upgrade/uninstall.
- Back navigation, app pause/resume and process recreation.
- Touch targets, rotation, system font scaling and reduced motion.
- Offline gameplay and storage survival.
- Memory, frame pacing and battery measurements on target devices.

## Performance
Report p50/p95/p99 for game action latency, UI interaction latency and startup. Measure memory and frame pacing on Android hardware; desktop/Node benchmarks must be labeled separately.

## Resilience simulations
- Random legal games with deterministic seeds.
- Invalid and duplicate actions.
- Delayed, reordered and duplicated network messages (future online subsystem).
- Offline/online transitions and storage failures.
- Tournament completion replay and corrupted bracket state.

## Security / Blue Team
- XSS and injection through profile names and imported data.
- Prototype pollution and malformed JSON.
- Bounds checks and turn/player authorization.
- Resource exhaustion via oversized payloads.
- Secret/PII redaction in logs.
- Dependency and build provenance checks.

## CI gates
CI must fail on test failures, syntax errors, broken production build, untracked generated secrets, archive parts above 100 MB, missing checksums or release metadata drift.
