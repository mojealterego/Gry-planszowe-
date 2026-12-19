import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, applyAction, runAiTurn, GAME_IDS } from '../src/game-engine.js';

test('bounded simulation keeps legal game state for every CPU game', () => {
  for (const id of GAME_IDS) {
    let state = createGame(id, { players: 2 });
    if (id === 'ludo') state = applyAction(state, { type: 'ROLL', value: 6 });
    if (id === 'backgammon') state = applyAction(state, { type: 'ROLL', value: 2, value2: 4 });
    for (let i = 0; i < 10 && state.status === 'playing'; i++) {
      if (state.turn === 2) {
        state = runAiTurn(state);
      } else {
        break;
      }
    }
    assert.ok(['playing', 'finished'].includes(state.status), `invalid status for ${id}`);
    assert.ok(Number.isInteger(state.turn) && state.turn >= 1 && state.turn <= state.players, `invalid turn for ${id}`);
  }
});

test('bad actions do not advance move counter or corrupt original state', () => {
  for (const id of ['tic-tac-toe', 'connect-four', 'reversi', 'chess']) {
    const state = createGame(id);
    const before = JSON.stringify(state);
    const bad = id === 'connect-four' ? { type: 'DROP', col: 99 } : id === 'chess' ? { type: 'MOVE', from: 0, to: 63 } : { type: id === 'tic-tac-toe' ? 'PLACE' : 'PLACE', to: 63 };
    const next = applyAction(state, bad);
    assert.equal(next.moves, 0, `${id}: bad input incremented moves`);
    assert.equal(JSON.stringify(state), before, `${id}: input state was mutated`);
  }
});
