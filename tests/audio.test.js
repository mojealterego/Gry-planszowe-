import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudioFeedback } from '../src/audio.js';

function createFakeAudioContext() {
  const events = [];
  const makeParam = () => ({
    setValueAtTime(value, time) { events.push(['set', value, time]); },
    exponentialRampToValueAtTime(value, time) { events.push(['ramp', value, time]); }
  });
  class FakeAudioContext {
    constructor() { this.state = 'running'; this.currentTime = 3; this.destination = {}; events.push(['context']); }
    createOscillator() {
      return {
        type: '', frequency: makeParam(), onended: null,
        connect() { events.push(['osc-connect']); },
        disconnect() { events.push(['osc-disconnect']); },
        start(time) { events.push(['start', time]); },
        stop(time) { events.push(['stop', time]); }
      };
    }
    createGain() {
      return { gain: makeParam(), connect() { events.push(['gain-connect']); }, disconnect() { events.push(['gain-disconnect']); } };
    }
    close() { events.push(['close']); return Promise.resolve(); }
  }
  return { FakeAudioContext, events };
}

test('audio feedback creates a short original tone only after an enabled user action', () => {
  const { FakeAudioContext, events } = createFakeAudioContext();
  const audio = createAudioFeedback({ AudioContextCtor: FakeAudioContext, isEnabled: () => true });
  assert.equal(audio.play('move'), true);
  assert.ok(events.some(event => event[0] === 'start'));
  assert.ok(events.some(event => event[0] === 'stop'));
  assert.ok(events.some(event => event[0] === 'ramp'));
  audio.destroy();
  assert.ok(events.some(event => event[0] === 'close'));
});

test('muted, unsupported and disposed audio feedback fails safely without throwing', () => {
  let constructions = 0;
  class FakeAudioContext { constructor() { constructions++; } }
  const muted = createAudioFeedback({ AudioContextCtor: FakeAudioContext, isEnabled: () => false });
  assert.equal(muted.play('tap'), false);
  assert.equal(constructions, 0);
  const unsupported = createAudioFeedback({ isEnabled: () => true, AudioContextCtor: null });
  assert.equal(unsupported.play('tap'), false);
  muted.destroy();
  assert.equal(muted.play('tap'), false);
});
