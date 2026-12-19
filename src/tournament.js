import { GAME_IDS } from './game-engine.js';

const clone = value => JSON.parse(JSON.stringify(value));
const allowedSizes = new Set([4, 8]);
const cleanText = (value, limit) => typeof value === 'string'
  ? value.trim().replace(/[\u0000-\u001f\u007f]/g, '').slice(0, limit)
  : '';

export class TournamentError extends Error {
  constructor(message, code = 'TOURNAMENT_INVALID') {
    super(message);
    this.name = 'TournamentError';
    this.code = code;
  }
}

export function createTournament({ name, gameId, participants, now = new Date().toISOString() } = {}) {
  const safeName = cleanText(name, 40);
  if (safeName.length < 3) throw new TournamentError('Nazwa turnieju musi mieć co najmniej 3 znaki.');
  if (!GAME_IDS.includes(gameId)) throw new TournamentError('Wybierz grę z dostępnej biblioteki.');
  if (!Array.isArray(participants) || !allowedSizes.has(participants.length)) {
    throw new TournamentError('Turniej wymaga dokładnie 4 albo 8 graczy.');
  }
  const normalized = participants.map((participant, index) => {
    const display = cleanText(participant, 24);
    if (display.length < 2) throw new TournamentError(`Nazwa gracza ${index + 1} musi mieć co najmniej 2 znaki.`);
    return { id: `p${index + 1}`, name: display };
  });
  const uniqueNames = normalized.map(player => player.name.toLocaleLowerCase('pl'));
  if (new Set(uniqueNames).size !== uniqueNames.length) {
    throw new TournamentError('Każdy uczestnik musi mieć inną nazwę.');
  }
  const rounds = [];
  let matchCount = normalized.length / 2;
  let round = 1;
  while (matchCount >= 1) {
    rounds.push(Array.from({ length: matchCount }, (_, index) => ({
      id: `r${round}-m${index + 1}`,
      round,
      index,
      player1: round === 1 ? normalized[index * 2].id : null,
      player2: round === 1 ? normalized[index * 2 + 1].id : null,
      winnerId: null,
      status: round === 1 ? 'ready' : 'waiting'
    })));
    if (matchCount === 1) break;
    matchCount /= 2;
    round++;
  }
  const tournament = {
    schemaVersion: 1,
    id: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name: safeName,
    gameId,
    createdAt: typeof now === 'string' ? now : new Date().toISOString(),
    participants: normalized,
    rounds,
    status: 'active',
    winnerId: null
  };
  return tournament;
}

export function readyTournamentMatches(tournament) {
  if (!isValidTournament(tournament) || tournament.status !== 'active') return [];
  return tournament.rounds.flat().filter(match => match.status === 'ready');
}

export function recordTournamentResult(tournament, matchId, winnerId) {
  if (!isValidTournament(tournament)) throw new TournamentError('Zapis turnieju jest nieprawidłowy.');
  if (tournament.status !== 'active') throw new TournamentError('Ten turniej jest już zakończony.', 'TOURNAMENT_FINISHED');
  const next = clone(tournament);
  const match = next.rounds.flat().find(item => item.id === matchId);
  if (!match || match.status !== 'ready') throw new TournamentError('Ten mecz nie jest gotowy do rozegrania.', 'MATCH_NOT_READY');
  if (![match.player1, match.player2].includes(winnerId)) throw new TournamentError('Zwycięzca musi być jednym z uczestników meczu.');
  match.winnerId = winnerId;
  match.status = 'completed';
  const nextRound = next.rounds[match.round];
  if (nextRound) {
    const nextMatch = nextRound[Math.floor(match.index / 2)];
    if (!nextMatch) throw new TournamentError('Brak kolejnego meczu w drabince.');
    if (match.index % 2 === 0) nextMatch.player1 = winnerId;
    else nextMatch.player2 = winnerId;
    if (nextMatch.player1 && nextMatch.player2) nextMatch.status = 'ready';
  } else {
    next.winnerId = winnerId;
    next.status = 'completed';
  }
  if (!isValidTournament(next)) throw new TournamentError('Aktualizacja drabinki naruszyła spójność turnieju.');
  return next;
}

export function isValidTournament(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (value.schemaVersion !== 1 || typeof value.id !== 'string' || value.id.length > 100) return false;
  if (typeof value.name !== 'string' || value.name.length < 3 || value.name.length > 40) return false;
  if (!GAME_IDS.includes(value.gameId) || typeof value.createdAt !== 'string') return false;
  if (!Array.isArray(value.participants) || !allowedSizes.has(value.participants.length)) return false;
  const ids = new Set();
  const names = new Set();
  for (const player of value.participants) {
    if (!player || typeof player.id !== 'string' || typeof player.name !== 'string' || player.name.length < 2 || player.name.length > 24) return false;
    if (ids.has(player.id) || names.has(player.name.toLocaleLowerCase('pl'))) return false;
    ids.add(player.id); names.add(player.name.toLocaleLowerCase('pl'));
  }
  if (!Array.isArray(value.rounds) || value.rounds.length !== Math.log2(value.participants.length)) return false;
  let expectedMatches = value.participants.length / 2;
  for (let r = 0; r < value.rounds.length; r++) {
    const round = value.rounds[r];
    if (!Array.isArray(round) || round.length !== expectedMatches) return false;
    for (let index = 0; index < round.length; index++) {
      const match = round[index];
      if (!match || match.id !== `r${r + 1}-m${index + 1}` || match.round !== r + 1 || match.index !== index) return false;
      if (![null, ...ids].includes(match.player1) || ![null, ...ids].includes(match.player2)) return false;
      if (![null, ...ids].includes(match.winnerId)) return false;
      if (!['ready', 'waiting', 'completed'].includes(match.status)) return false;
      if (match.status === 'ready' && (!match.player1 || !match.player2 || match.winnerId)) return false;
      if (match.status === 'waiting' && match.winnerId) return false;
      if (match.status === 'completed' && (!match.winnerId || ![match.player1, match.player2].includes(match.winnerId))) return false;
      if (r === 0 && (!match.player1 || !match.player2)) return false;
    }
    expectedMatches /= 2;
  }
  if (!['active', 'completed'].includes(value.status)) return false;
  if (value.winnerId !== null && !ids.has(value.winnerId)) return false;
  const finalMatch = value.rounds.at(-1)?.[0];
  if (value.status === 'completed' && (!value.winnerId || finalMatch?.status !== 'completed' || finalMatch.winnerId !== value.winnerId)) return false;
  if (value.status === 'active' && value.winnerId !== null) return false;
  return true;
}
