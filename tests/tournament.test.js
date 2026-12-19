import test from 'node:test';
import assert from 'node:assert/strict';
import { createTournament, isValidTournament, readyTournamentMatches, recordTournamentResult, TournamentError } from '../src/tournament.js';

const entrants = ['Andrzej', 'Kamil', 'Anna', 'Marta'];

test('creates a valid offline four-player knockout bracket', () => {
  const tournament = createTournament({ name: 'Wieczór gier', gameId: 'ludo', participants: entrants, now: '2026-12-18T12:00:00.000Z' });
  assert.equal(isValidTournament(tournament), true);
  assert.equal(tournament.rounds.length, 2);
  assert.equal(tournament.rounds[0].length, 2);
  assert.equal(tournament.rounds[1].length, 1);
  assert.equal(readyTournamentMatches(tournament).length, 2);
});

test('winner advances only after a recorded result and completes the final correctly', () => {
  let tournament = createTournament({ name: 'Puchar', gameId: 'chess', participants: entrants });
  tournament = recordTournamentResult(tournament, 'r1-m1', 'p1');
  assert.equal(tournament.rounds[1][0].status, 'waiting');
  assert.equal(tournament.rounds[1][0].player1, 'p1');
  tournament = recordTournamentResult(tournament, 'r1-m2', 'p4');
  assert.equal(tournament.rounds[1][0].status, 'ready');
  assert.equal(readyTournamentMatches(tournament).length, 1);
  tournament = recordTournamentResult(tournament, 'r2-m1', 'p4');
  assert.equal(tournament.status, 'completed');
  assert.equal(tournament.winnerId, 'p4');
  assert.equal(isValidTournament(tournament), true);
  assert.equal(readyTournamentMatches(tournament).length, 0);
});

test('supports eight players and advances semifinal/final slots without losing participants', () => {
  const players = Array.from({ length: 8 }, (_, index) => `Gracz ${index + 1}`);
  let tournament = createTournament({ name: 'Puchar 8', gameId: 'connect-four', participants: players });
  assert.equal(tournament.rounds.map(round => round.length).join(','), '4,2,1');
  for (const [matchId, winner] of [['r1-m1','p1'],['r1-m2','p3'],['r1-m3','p5'],['r1-m4','p7']]) {
    tournament = recordTournamentResult(tournament, matchId, winner);
  }
  assert.equal(readyTournamentMatches(tournament).length, 2);
  tournament = recordTournamentResult(tournament, 'r2-m1', 'p3');
  tournament = recordTournamentResult(tournament, 'r2-m2', 'p7');
  tournament = recordTournamentResult(tournament, 'r3-m1', 'p7');
  assert.equal(tournament.participants.find(player => player.id === tournament.winnerId).name, 'Gracz 7');
});

test('rejects invalid participants, duplicate names, invalid winners and forged results', () => {
  assert.throws(() => createTournament({ name: 'No', gameId: 'ludo', participants: entrants }), TournamentError);
  assert.throws(() => createTournament({ name: 'Puchar', gameId: 'ludo', participants: ['Ania','Ania','Kamil','Ola'] }), /inną nazwę/);
  assert.throws(() => createTournament({ name: 'Puchar', gameId: 'made-up', participants: entrants }), /Wybierz grę/);
  const tournament = createTournament({ name: 'Puchar', gameId: 'ludo', participants: entrants });
  assert.throws(() => recordTournamentResult(tournament, 'r1-m1', 'p3'), /jednym z uczestników/);
  const tampered = structuredClone(tournament);
  tampered.rounds[0][0].winnerId = 'p3';
  tampered.rounds[0][0].status = 'completed';
  assert.equal(isValidTournament(tampered), false);
});
