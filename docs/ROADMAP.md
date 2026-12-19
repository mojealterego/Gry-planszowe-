# BoardVerse MAX — Roadmap

Status vocabulary: **Done** = implemented and verified in the repository; **In progress** = partially implemented; **Blocked** = requires external infrastructure or credentials; **Planned** = not implemented.

> **Nadrzędna kolejność realizacji:** najpierw kompletna aplikacja, testy i zabezpieczenia, potem usługi online, a natywny Android APK oraz testy urządzeniowe na samym końcu. Numeracja faz poniżej odzwierciedla tę kolejność wykonawczą.

## Phase 0 — Repository and reproducibility
- [x] Establish product scope and explicit online/offline boundary.
- [ ] Import the complete application source, tests and public assets from the validated source bundle.
- [ ] Reproduce the build and test results from a clean checkout.
- [ ] Add CI for lint/syntax, unit, integration, build and archive-size checks.
- [ ] Add release manifest with checksums and provenance.

## Phase 1 — Core application
- [x] 12 board-game rule engines in the existing source package.
- [x] Legal-action validation and state transitions.
- [x] Local player setup and CPU opponent support.
- [x] Save/resume and local profile persistence.
- [ ] Review every game against authoritative rule specifications.
- [ ] Add property-based and mutation tests for all critical rules.
- [ ] Add deterministic replay and reproducible bug reports.

## Phase 2 — UX and visual production
- [x] Responsive PWA shell and individual game artwork in source package.
- [x] Cosmic tabletop art direction, iconography and optional procedural UI audio.
- [ ] Replace any concept-only visuals with production-exported assets and documented licenses.
- [ ] Add motion design, reduced-motion mode and accessibility audit.
- [ ] Add loading, empty, offline, error and recovery states to every screen.
- [ ] Verify layouts on small Android phones, tablets and desktop browsers.

## Phase 3 — Local play and progression
- [x] Hot-seat multiplayer.
- [x] Local knockout tournament domain logic for 4/8 participants.
- [x] XP, achievements and match history in local persistence.
- [ ] Complete tournament UI lifecycle: create, pause, resume, cancel, finish and export.
- [ ] Add local bot difficulty calibration and skill metrics.
- [ ] Add accessibility options, localization and onboarding.

## Phase 4 — Security, quality and release readiness
- [ ] Threat model and Blue Team review.
- [ ] Offline queue, conflict policy and data migration tests.
- [ ] Crash/error telemetry with PII and secret redaction.
- [ ] Performance budgets and regression gates.
- [ ] Backup/restore and rollback rehearsal.
- [ ] Release checklist signed off against evidence.
- [ ] Complete unit, integration, browser E2E and security test matrix for every implemented feature.

## Phase 5 — Online services (separate deployable subsystem)
- [ ] Authentication and account lifecycle.
- [ ] Authoritative matchmaking and room lifecycle.
- [ ] Real-time transport with reconnect, sequence numbers and idempotent commands.
- [ ] Server-side validation of every move.
- [ ] Durable match history and cross-device synchronization.
- [ ] Global rankings, tournaments, friend graph and moderation.
- [ ] Rate limits, abuse prevention, observability and incident runbooks.
- [ ] Load, chaos, security and recovery testing.

## Phase 6 — Android packaging and device release (FINAL STAGE)
- [ ] Install dependencies from a lockfile.
- [ ] Generate Capacitor Android project.
- [ ] Configure application signing and release metadata without committing secrets.
- [ ] Build debug APK and install on emulator.
- [ ] Run physical-device smoke tests and offline tests.
- [ ] Measure Android p50/p95/p99 latency, memory, frame pacing and battery impact.
- [ ] Produce signed release artifact and verify SHA-256.
- [ ] Keep each distribution archive at or below 100 MB.

## Definition of Done
A feature is complete only when its code, tests, documentation and observable runtime behavior agree. A planned backend feature is not complete because a screen or contract document exists. Android release is not complete until an APK has been built, installed and tested on a real or emulated Android target. The Android package and device verification are deliberately the final project stage, after security/quality gates and online-service integration.
