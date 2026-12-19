# Architecture

## Design principles
- Offline-first for all single-device and hot-seat experiences.
- Domain rules are pure and independent from UI, storage and transport.
- Every state mutation passes through a game-specific legal-action function.
- Persistence is versioned, validated and recoverable.
- Online play, when implemented, must use an authoritative server; clients are not trusted to adjudicate matches.

## Layers

### Presentation
Owns navigation, forms, board rendering, accessibility, animations and UI state. It calls application services and renders explicit Idle/Loading/Success/Empty/Error states. It must not implement game rules.

### Application
Coordinates game sessions, profiles, tournaments, persistence and future synchronization. It owns use-case boundaries and maps domain outcomes to UI-safe results.

### Domain
Contains game states, legal moves, rule variants, match outcomes, tournament progression and achievement calculations. It must remain deterministic and side-effect free.

### Infrastructure
Contains local storage adapters, service-worker cache, audio adapter and (future) network adapters. External services are behind interfaces.

## Game engine contract
Each game exposes:
- createGame(configuration)
- legalMoves(state, player)
- applyAction(state, action)
- getStatus(state)
- validateState(state)

Invariants:
1. Invalid actions never mutate state.
2. A completed game cannot accept another move.
3. The active player changes only according to the game's rules.
4. CPU output is checked against legalMoves before application.
5. Serialization round-trips preserve the semantic state.

## Persistence
- Store a schema version with every persisted aggregate.
- Validate on read; corrupt data must be quarantined or discarded safely.
- Writes are atomic at the adapter boundary where possible.
- Keep secrets and authentication tokens out of local game storage.
- Migrations must be deterministic and tested from every supported prior schema.

## Tournament domain
The local knockout tournament is a deterministic state machine. A match can advance only after the referenced game reports a terminal result. Match IDs and participant IDs are stable. Replaying a completion command must be idempotent and cannot advance a participant twice.

## Future online boundary
Define ports for identity, room transport, authoritative match commands, durable match storage and ranking queries. Local simulation adapters should exercise latency, disconnect, duplicate messages, stale sequence numbers and server errors before external infrastructure is connected.

## Security
- Treat profile names, chat, imported match data and all network payloads as untrusted.
- Render user-controlled strings as text.
- Validate action shape, bounds, player identity and turn ownership.
- Apply request size limits, rate limits and idempotency keys on future APIs.
- Redact credentials, tokens and personal data from logs.
