# Kontrakt przyszłego multiplayera — projekt, nie wdrożona usługa

Ten dokument opisuje granicę integracji. Endpointy poniżej są propozycją kontraktu i **nie istnieją w dostarczonym kliencie**.

## Wymagane komponenty serwera
1. Tożsamość i sesje: krótkotrwałe access tokeny, rotacja refresh tokenów, unieważnianie sesji i rate limiting.
2. Rejestracja pokoi: host, gra, wariant zasad, liczba miejsc, status, TTL i wersja protokołu.
3. Autorytatywny silnik: serwer tworzy stan początkowy, waliduje wszystkie ruchy i losuje kości po stronie serwera.
4. Transport czasu rzeczywistego: WSS, heartbeat, reconnect, numerowanie sekwencji i resynchronizacja stanu.
5. Historia: niezmienny dziennik zdarzeń, wynik końcowy, wersja reguł i audyt rozłączeń.
6. Ochrona: idempotency key, limity częstotliwości, walidacja rozmiaru wiadomości, ochrona przed replay i arbitralną modyfikacją wyniku.

## Proponowane HTTP API
| Metoda | Ścieżka | Cel |
|---|---|---|
| POST | `/v1/rooms` | Utworzenie pokoju z grą, wariantem zasad, widocznością i limitem graczy |
| GET | `/v1/rooms/{roomId}` | Podgląd pokoju bez prywatnych danych uczestników |
| POST | `/v1/rooms/{roomId}/join` | Dołączenie z tokenem zaproszenia i idempotency key |
| POST | `/v1/rooms/{roomId}/ready` | Potwierdzenie gotowości |
| POST | `/v1/rooms/{roomId}/leave` | Opuszczenie pokoju |
| GET | `/v1/games/{gameId}/rulesets` | Pobranie wersjonowanych reguł |

## Proponowane zdarzenia WebSocket
- `room.snapshot`: autorytatywny stan z sekwencją, wersją reguł i graczami.
- `game.action`: intencja gracza, clientActionId, expectedSeq i akcja domenowa. Klient nie wysyła nowego stanu planszy.
- `game.accepted`: przyjęta akcja, nowa sekwencja i hash stanu.
- `game.rejected`: kod błędu domenowego i aktualna sekwencja.
- `room.presence`: obecność, gotowość, reconnect i timeout.
- `game.finished`: zwycięzca/remis, wynik, podpisany identyfikator partii i wersja reguł.

## Współbieżność i idempotencja
Serwer serializuje ruchy w ramach pokoju. Akcja jest akceptowana wyłącznie, gdy expectedSeq zgadza się z aktualną sekwencją, gracz jest właścicielem aktywnej tury, a clientActionId nie został już przetworzony. Powtórzenie identyfikatora zwraca zapisany rezultat zamiast wykonać ruch ponownie. Przy rozbieżności klient pobiera snapshot i odtwarza stan.

## Bramki produkcyjne
- Testy integracyjne konkurencyjnych ruchów i reconnectów.
- Fuzzing payloadów i rozmiarów wiadomości.
- Testy odtwarzania dziennika zdarzeń.
- Niezależna weryfikacja reguł i rozstrzygania wyniku.
- Rate limits, monitoring błędów i procedura cofania wdrożenia.
- Polityka prywatności, usuwania kont i retencji danych.
