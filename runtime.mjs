import { buildDemo } from './simulator.mjs';
import { live, sampled } from './replay-data.mjs';
export { recording } from './replay-data.mjs';

export const staticReplay = true;

export function loadRecordings() {
  return { reason: 'staticReady', live, sampled };
}

export function testRule(settings) {
  return buildDemo(settings);
}
