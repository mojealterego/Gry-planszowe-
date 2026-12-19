import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GAME_IDS, createGame, applyAction, legalMoves } from '../src/game-engine.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runsPerGame = Math.max(1, Math.min(100, Number(process.env.RUNS_PER_GAME || 12)));
const maxActions = Math.max(100, Math.min(5000, Number(process.env.MAX_ACTIONS || 800)));
let seed = Number(process.env.SEED || 20261218) >>> 0;
const originalRandom = Math.random;
const random = () => {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 0x100000000;
};
const choose = values => values[Math.floor(random() * values.length)];

function nextAction(state) {
  const moves = legalMoves(state);
  switch (state.id) {
    case 'ludo':
      if (state.board.dice === null) return { type: 'ROLL' };
      return moves.length ? { type: 'MOVE_TOKEN', token: choose(moves).token } : { type: 'SKIP' };
    case 'snakes': return { type: 'ROLL' };
    case 'tic-tac-toe': return moves.length ? { type: 'PLACE', to: choose(moves).to } : null;
    case 'checkers': {
      const move = choose(moves);
      return move ? { type: 'MOVE', from: move.from, to: move.to } : null;
    }
    case 'backgammon':
      if (!state.board.dice.length) return { type: 'ROLL' };
      return moves.length ? { type: 'BACK_MOVE', ...choose(moves) } : null;
    case 'connect-four': return moves.length ? { type: 'DROP', col: choose(moves).col } : null;
    case 'mancala': return moves.length ? { type: 'PIT', from: choose(moves).from } : null;
    case 'dots-and-boxes': return moves.length ? { type: 'EDGE', ...choose(moves) } : null;
    case 'chess': {
      const move = choose(moves);
      return move ? { type: 'MOVE', from: move.from, to: move.to } : null;
    }
    case 'reversi': return moves.length ? { type: 'PLACE', to: choose(moves).to } : null;
    case 'dominoes':
      if (moves.length) return { type: 'DOMINO_PLACE', ...choose(moves) };
      return state.board.stock.length ? { type: 'DRAW' } : { type: 'PASS' };
    case 'memory':
      return state.board.mismatchPending
        ? { type: 'HIDE_MEMORY' }
        : moves.length ? { type: 'REVEAL', to: choose(moves).to } : null;
    default: return null;
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  seed: Number(process.env.SEED || 20261218) >>> 0,
  runsPerGame,
  maxActionsPerGame: maxActions,
  totals: { games: 0, finished: 0, capped: 0, invalidTransitions: 0, actions: 0 },
  games: []
};

try {
  Math.random = random;
  for (const id of GAME_IDS) {
    const players = ['ludo', 'snakes', 'dominoes', 'memory'].includes(id) ? 4 : 2;
    const result = { id, runs: runsPerGame, finished: 0, capped: 0, actions: 0, maxActionsObserved: 0 };
    for (let run = 0; run < runsPerGame; run++) {
      let state = createGame(id, { players });
      let actions = 0;
      while (state.status === 'playing' && actions < maxActions) {
        const action = nextAction(state);
        if (!action) break;
        const previous = state;
        const next = applyAction(previous, action);
        if (!next || !['playing', 'finished'].includes(next.status)
          || !Number.isInteger(next.turn) || next.turn < 1 || next.turn > next.players
          || !Number.isSafeInteger(next.moves) || next.moves < 0) {
          report.totals.invalidTransitions++;
          throw new Error(`Invalid transition in ${id}, run ${run + 1}, action ${actions + 1}`);
        }
        if (next === previous) throw new Error(`Engine returned same state reference in ${id}`);
        state = next;
        actions++;
      }
      result.actions += actions;
      result.maxActionsObserved = Math.max(result.maxActionsObserved, actions);
      if (state.status === 'finished') result.finished++;
      else result.capped++;
      report.totals.games++;
      report.totals.actions += actions;
    }
    report.totals.finished += result.finished;
    report.totals.capped += result.capped;
    result.averageActions = Number((result.actions / result.runs).toFixed(1));
    report.games.push(result);
  }
} finally {
  Math.random = originalRandom;
}

const output = path.join(root, 'docs', 'SIMULATION_REPORT.json');
await writeFile(output, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ output, totals: report.totals, games: report.games }, null, 2));
