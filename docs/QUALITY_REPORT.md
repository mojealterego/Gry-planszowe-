# BoardVerse MAX 1.2 — raport jakości

Data weryfikacji: 19 grudnia 2026 r. Środowisko testowe: Node.js v22.16.0, linux-x64; Chromium/Playwright w odrębnym przebiegu UI.

## Bramki lokalne
- `npm test`: **52/52 PASS**, 0 błędów, 0 pominiętych.
- `npm run build`: **PASS**; katalog `dist/` odtworzony z `index.html`, `src/` i `public/`.
- `npm run simulate`: **PASS**; 144 partie / 26 302 akcje / 0 nieprawidłowych przejść.
- UI: wszystkie 12 plansz renderują się; testowany formularz Memory 1-osobowego, profile, lokalne nazwy graczy, instalacja PWA i przejścia turniejowe.
- Statyczny serwer: MIME, CSP, `X-Frame-Options`, GET/HEAD, path traversal i symlink guard.
- Silniki: nielegalne akcje nie mutują stanu wejściowego; testy specjalnych reguł obejmują roszadę, en-passant, promocję w warcabach i maksymalne użycie kości w tryktraku.
- Storage: walidacja schematów zapisów, odrzucanie krytycznie uszkodzonych danych i bezpieczna obsługa niedostępnego localStorage.
- Turnieje: 4- i 8-osobowa drabinka, awans po ukończonym meczu, odrzucanie podrobionych wyników i zduplikowanych nazw.

## Symulacja losowych partii
Źródło danych: `SIMULATION_REPORT.json`; seed `20261218`, 12 partii na każdą z 12 gier, limit 800 akcji na partię.
- Partie: 144; zakończone: 131; zatrzymane na limicie: 13.
- Akcje: 26 302; nieprawidłowe przejścia: 0.
- Limitu dotknęło 6 partii Chińczyka i 7 partii szachów. To limit testu odporności, nie wynik rozstrzygnięcia tych gier.

## Przeglądarkowy UI
`BROWSER_VERIFICATION.md` opisuje przebieg Chromium/Playwright: karty i okładki 12 gier, hero, brak poziomego overflow przy 390 px i 1365 px, utworzenie turnieju i awans zwycięzcy, brak błędów strony/konsoli.

## Benchmark
`BENCHMARK_REFERENCE.json` zawiera surowy JSON z p50/p95/p99 dla `createGame + legalMoves`, heap i RSS Node. To pomiar środowiska linux-x64, nie pomiar Android/WebView.

## Otwarte bramki wydania
- Brak natywnego APK i testu na fizycznym Androidzie.
- Brak online multiplayera, kont, ELO, globalnych rankingów, synchronizacji chmurowej i serwera autorytatywnego.
- Brak pomiarów Android p50/p95/p99, FPS, pamięci WebView, termiki i baterii.
- Brak pełnego pipeline'u 3D AAA (modele, rigging, animacje postaci, authored VFX i miks dźwiękowy).
- Brak niezależnej certyfikacji wszystkich wariantów reguł; ograniczenia szachów i tryktraka opisano w README.

52/52 PASS nie jest dowodem turniejowej poprawności wszystkich wariantów zasad ani gotowości do publikacji w sklepie.
