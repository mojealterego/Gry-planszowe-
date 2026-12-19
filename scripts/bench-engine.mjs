import { performance } from 'node:perf_hooks';
import { GAME_IDS, createGame, legalMoves } from '../src/game-engine.js';

const sampleCount = Math.max(50, Math.min(5000, Number(process.env.SAMPLES || 500)));
const percentile = (values, p) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)] ?? 0;
};

const results = [];
for (const id of GAME_IDS) {
  const samples = [];
  for (let i = 0; i < sampleCount; i++) {
    const start = performance.now();
    const state = createGame(id, { players: 2 });
    legalMoves(state);
    samples.push(performance.now() - start);
  }
  results.push({
    game: id,
    samples: sampleCount,
    p50_ms: Number(percentile(samples, 0.50).toFixed(4)),
    p95_ms: Number(percentile(samples, 0.95).toFixed(4)),
    p99_ms: Number(percentile(samples, 0.99).toFixed(4))
  });
}

const memory = process.memoryUsage();
console.log(JSON.stringify({
  benchmark: 'BoardVerse engine createGame + initial legalMoves',
  runtime: process.version,
  platform: `${process.platform}-${process.arch}`,
  note: 'Node reference measurement, not an Android device performance certification.',
  memory: {
    heapUsedMB: Number((memory.heapUsed / 1024 / 1024).toFixed(2)),
    rssMB: Number((memory.rss / 1024 / 1024).toFixed(2))
  },
  results
}, null, 2));
