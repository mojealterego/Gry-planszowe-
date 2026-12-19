import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_IDS, createGame, applyAction } from '../src/game-engine.js';
import { validSavedSession, loadProfile, loadSettings, loadTournament, STORAGE, safeRead, safeWrite, safeRemove } from '../src/storage.js';
import { createTournament } from '../src/tournament.js';

const sessionFor = (id, players = 2, mode = 'local') => ({
  game: id,
  mode,
  state: createGame(id, { players }),
  createdAt: new Date().toISOString()
});

test('all twelve initial game sessions pass the persistence schema', () => {
  for (const id of GAME_IDS) {
    const players = ['ludo', 'snakes', 'dominoes', 'memory'].includes(id) ? 4 : 2;
    assert.equal(validSavedSession(sessionFor(id, players)), true, id);
  }
});

test('tournament-bound sessions require a local two-player match identifier', () => {
  const session = { ...sessionFor('chess'), tournamentMatchId: 'r1-m1' };
  assert.equal(validSavedSession(session), true);
  assert.equal(validSavedSession({ ...session, mode: 'ai' }), false);
  assert.equal(validSavedSession({ ...session, tournamentMatchId: '../profile' }), false);
});

test('AI sessions are restricted to a two-player game state', () => {
  assert.equal(validSavedSession(sessionFor('tic-tac-toe', 2, 'ai')), true);
  assert.equal(validSavedSession(sessionFor('ludo', 4, 'ai')), false);
});

test('saved state validator rejects malformed or tampered critical board data', () => {
  const invalidChess = sessionFor('chess');
  invalidChess.state.board.cells[0] = '<script>';
  assert.equal(validSavedSession(invalidChess), false);

  const invalidMancala = sessionFor('mancala');
  invalidMancala.state.board.pits[0] = 900;
  assert.equal(validSavedSession(invalidMancala), false);

  const invalidMemory = sessionFor('memory');
  invalidMemory.state.board.deck[0] = 99;
  assert.equal(validSavedSession(invalidMemory), false);

  const invalidLudo = sessionFor('ludo');
  invalidLudo.state.board.tokens[0][0] = 999;
  assert.equal(validSavedSession(invalidLudo), false);
});

test('legitimate mid-game special states survive validation', () => {
  let memory = createGame('memory');
  const first = memory.board.deck[0];
  const mismatch = memory.board.deck.findIndex((value, index) => index > 0 && value !== first);
  memory = applyAction(memory, { type: 'REVEAL', to: 0 });
  memory = applyAction(memory, { type: 'REVEAL', to: mismatch });
  assert.equal(validSavedSession({ game: 'memory', mode: 'local', state: memory }), true);

  let backgammon = createGame('backgammon');
  backgammon = applyAction(backgammon, { type: 'ROLL', value: 3, value2: 5 });
  assert.equal(validSavedSession({ game: 'backgammon', mode: 'local', state: backgammon }), true);

  const dominoes = createGame('dominoes');
  dominoes.board.chain = [{ a: 6, b: 4 }];
  dominoes.board.left = 6;
  dominoes.board.right = 4;
  assert.equal(validSavedSession({ game: 'dominoes', mode: 'local', state: dominoes }), true);
});

test('local storage adapter handles malformed and unavailable storage safely', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const memory = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => memory.get(key) ?? null,
      setItem: (key, value) => memory.set(key, String(value)),
      removeItem: key => memory.delete(key)
    }
  });
  try {
    assert.equal(safeRead('missing', { safe: true }).safe, true);
    memory.set('bad-json', '{');
    assert.equal(safeRead('bad-json', 'fallback'), 'fallback');
    assert.equal(safeWrite('profile', { xp: 3 }), true);
    assert.deepEqual(safeRead('profile', null), { xp: 3 });
    assert.equal(safeRemove('profile'), true);
    assert.equal(safeRead('profile', null), null);
    memory.set('boardverse.profile.v2', JSON.stringify({ xp: -1, wins: 9, history: ['bad'], achievements: ['ok'] }));
    assert.deepEqual(loadProfile(), { displayName: 'Gracz BoardVerse', playerNames: ['Gracz BoardVerse', 'Gracz 2', 'Gracz 3', 'Gracz 4'], xp: 0, games: 0, wins: 9, draws: 0, history: [], achievements: ['ok'] });
    memory.set('boardverse.profile.v2', JSON.stringify({ displayName: '  Ania\u0000<script>  ', xp: 15 }));
    assert.equal(loadProfile().displayName, 'Ania<script>');
    assert.deepEqual(loadProfile().playerNames, ['Ania<script>', 'Gracz 2', 'Gracz 3', 'Gracz 4']);
    const tournament = createTournament({ name: 'Test Cup', gameId: 'ludo', participants: ['Ania','Bartek','Celina','Darek'] });
    memory.set(STORAGE.tournament, JSON.stringify(tournament));
    assert.deepEqual(loadTournament(), tournament);
    memory.set(STORAGE.tournament, JSON.stringify({ ...tournament, rounds: [] }));
    assert.equal(loadTournament(), null);
    assert.equal(memory.has(STORAGE.tournament), false);
    memory.set('boardverse.settings.v1', JSON.stringify({ sound: 'yes', reducedMotion: true, difficulty: 'ultra' }));
    const settings = loadSettings();
    assert.equal(settings.sound, true);
    assert.equal(settings.reducedMotion, true);
    assert.equal(settings.difficulty, 'normal');
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  }
});
