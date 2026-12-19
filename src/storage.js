import { GAME_CATALOG } from './game-engine.js';
import { isValidTournament } from './tournament.js';

export const STORAGE = Object.freeze({
  profile: 'boardverse.profile.v2',
  session: 'boardverse.session.v2',
  settings: 'boardverse.settings.v1',
  tournament: 'boardverse.tournament.v1'
});

export const DEFAULT_PROFILE = Object.freeze({ displayName: 'Gracz BoardVerse', playerNames: ['Gracz BoardVerse', 'Gracz 2', 'Gracz 3', 'Gracz 4'], xp: 0, games: 0, wins: 0, draws: 0, history: [], achievements: [] });
export const DEFAULT_SETTINGS = Object.freeze({ sound: true, reducedMotion: false, language: 'pl', difficulty: 'normal' });

export function safeRead(key, fallback) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function safeWrite(key, value) {
  try {
    if (!globalThis.localStorage) return false;
    globalThis.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function safeRemove(key) {
  try {
    globalThis.localStorage?.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function loadSettings() {
  const raw = safeRead(STORAGE.settings, {});
  const value = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    ...DEFAULT_SETTINGS,
    sound: typeof value.sound === 'boolean' ? value.sound : DEFAULT_SETTINGS.sound,
    reducedMotion: typeof value.reducedMotion === 'boolean' ? value.reducedMotion : DEFAULT_SETTINGS.reducedMotion,
    difficulty: ['easy', 'normal', 'hard'].includes(value.difficulty) ? value.difficulty : DEFAULT_SETTINGS.difficulty
  };
}

export function loadProfile() {
  const raw = safeRead(STORAGE.profile, DEFAULT_PROFILE);
  const value = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : DEFAULT_PROFILE;
  const number = candidate => Number.isSafeInteger(candidate) && candidate >= 0 ? candidate : 0;
  const displayName = typeof value.displayName === 'string' ? value.displayName.trim().replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 24) : '';
  const safeDisplayName = displayName || DEFAULT_PROFILE.displayName;
  const playerNames = Array.from({ length: 4 }, (_, index) => {
    const candidate = Array.isArray(value.playerNames) ? value.playerNames[index] : null;
    const clean = typeof candidate === 'string' ? candidate.trim().replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 24) : '';
    return index === 0 ? safeDisplayName : (clean || `Gracz ${index + 1}`);
  });
  return {
    displayName: safeDisplayName,
    playerNames,
    xp: number(value.xp),
    games: number(value.games),
    wins: number(value.wins),
    draws: number(value.draws),
    achievements: Array.isArray(value.achievements) ? value.achievements.filter(x => typeof x === 'string').slice(0, 100) : [],
    history: Array.isArray(value.history)
      ? value.history.filter(x => x && typeof x === 'object' && typeof x.game === 'string' && typeof x.result === 'string' && typeof x.date === 'string').slice(0, 100)
      : []
  };
}

function integerBetween(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}

function validGrid(grid, rows, columns, predicate) {
  return Array.isArray(grid) && grid.length === rows && grid.every(row => Array.isArray(row) && row.length === columns && row.every(predicate));
}

function validDominoTile(tile) {
  return tile && typeof tile === 'object' && integerBetween(tile.a, 0, 6) && integerBetween(tile.b, 0, 6);
}

export function validSavedSession(raw) {
  if (!raw || typeof raw !== 'object' || !GAME_CATALOG.some(game => game.id === raw.game)) return false;
  if (!['local', 'ai'].includes(raw.mode)) return false;
  if (Object.hasOwn(raw, 'tournamentMatchId') && (raw.mode !== 'local' || typeof raw.tournamentMatchId !== 'string' || !/^r[1-3]-m[1-4]$/.test(raw.tournamentMatchId))) return false;
  const state = raw.state;
  if (!state || state.id !== raw.game || state.status !== 'playing' || !state.board) return false;
  if (!Number.isInteger(state.players) || state.players < 1 || state.players > 4) return false;
  if (raw.mode === 'ai' && state.players !== 2) return false;
  if (!Array.isArray(state.names) || state.names.length !== state.players || !state.names.every(name => typeof name === 'string' && name.length <= 40)) return false;
  if (!Number.isInteger(state.turn) || state.turn < 1 || state.turn > state.players || !Number.isSafeInteger(state.moves) || state.moves < 0) return false;
  const board = state.board;
  switch (state.id) {
    case 'ludo':
      return Array.isArray(board.tokens) && board.tokens.length === state.players
        && board.tokens.every(row => Array.isArray(row) && row.length === 4 && row.every(value => integerBetween(value, -1, 57)))
        && (board.dice === null || integerBetween(board.dice, 1, 6));
    case 'snakes':
      return Array.isArray(board.positions) && board.positions.length === state.players && board.positions.every(value => integerBetween(value, 1, 100));
    case 'tic-tac-toe':
      return Array.isArray(board.cells) && board.cells.length === 9 && board.cells.every(value => [0, 1, 2].includes(value));
    case 'checkers':
      return Array.isArray(board.cells) && board.cells.length === 64 && board.cells.every(value => [0, 1, 2, 3, 4].includes(value))
        && (board.forcedFrom === null || integerBetween(board.forcedFrom, 0, 63));
    case 'backgammon':
      return Array.isArray(board.points) && board.points.length === 24 && board.points.every(value => integerBetween(value, -15, 15))
        && Array.isArray(board.bar) && board.bar.length === 2 && board.bar.every(value => integerBetween(value, 0, 15))
        && Array.isArray(board.off) && board.off.length === 2 && board.off.every(value => integerBetween(value, 0, 15))
        && Array.isArray(board.dice) && board.dice.length <= 4 && board.dice.every(value => integerBetween(value, 1, 6))
        && Array.isArray(board.usedDice) && board.usedDice.length <= 4 && board.usedDice.every(value => integerBetween(value, 1, 6));
    case 'connect-four':
      return Array.isArray(board.cells) && board.cells.length === 42 && board.cells.every(value => [0, 1, 2].includes(value));
    case 'mancala':
      return Array.isArray(board.pits) && board.pits.length === 14 && board.pits.every(value => integerBetween(value, 0, 48))
        && board.pits.reduce((sum, value) => sum + value, 0) <= 48;
    case 'dots-and-boxes':
      return validGrid(board.horizontal, 4, 3, value => typeof value === 'boolean')
        && validGrid(board.vertical, 3, 4, value => typeof value === 'boolean')
        && validGrid(board.owners, 3, 3, value => [0, 1, 2].includes(value))
        && Array.isArray(board.scores) && board.scores.length === state.players && board.scores.every(value => integerBetween(value, 0, 9));
    case 'chess':
      return Array.isArray(board.cells) && board.cells.length === 64
        && board.cells.every(value => ['', 'wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'].includes(value))
        && typeof board.castling === 'string' && /^[KQkq]*$/.test(board.castling)
        && integerBetween(board.enPassant, -1, 63) && integerBetween(board.halfmove, 0, 10000) && integerBetween(board.fullmove, 1, 100000);
    case 'reversi':
      return Array.isArray(board.cells) && board.cells.length === 64 && board.cells.every(value => [0, 1, 2].includes(value));
    case 'dominoes':
      return Array.isArray(board.hands) && board.hands.length === state.players && board.hands.every(hand => Array.isArray(hand) && hand.every(validDominoTile))
        && Array.isArray(board.stock) && board.stock.every(validDominoTile) && Array.isArray(board.chain) && board.chain.every(validDominoTile)
        && (board.left === null || integerBetween(board.left, 0, 6)) && (board.right === null || integerBetween(board.right, 0, 6))
        && integerBetween(board.passes, 0, state.players);
    case 'memory': {
      const deckValid = Array.isArray(board.deck) && board.deck.length === 16 && board.deck.every(value => integerBetween(value, 1, 8))
        && Array.from({ length: 8 }, (_, index) => board.deck.filter(value => value === index + 1).length).every(count => count === 2);
      const indicesValid = values => Array.isArray(values) && values.every(value => integerBetween(value, 0, 15)) && new Set(values).size === values.length;
      return deckValid && indicesValid(board.flipped) && board.flipped.length <= 2 && indicesValid(board.matched)
        && board.matched.length % 2 === 0 && !board.flipped.some(index => board.matched.includes(index))
        && Array.isArray(board.scores) && board.scores.length === state.players && board.scores.every(value => integerBetween(value, 0, 8))
        && Array.isArray(board.knowledge) && board.knowledge.length === state.players
        && board.knowledge.every(knowledge => knowledge && typeof knowledge === 'object' && !Array.isArray(knowledge))
        && typeof board.mismatchPending === 'boolean' && (board.mismatchPending ? board.flipped.length === 2 : board.flipped.length < 2);
    }
    default: return false;
  }
}

export function loadSavedSession() {
  const raw = safeRead(STORAGE.session, null);
  if (validSavedSession(raw)) return raw;
  if (raw !== null) safeRemove(STORAGE.session);
  return null;
}

export function loadTournament() {
  const raw = safeRead(STORAGE.tournament, null);
  if (isValidTournament(raw)) return raw;
  if (raw !== null) safeRemove(STORAGE.tournament);
  return null;
}
