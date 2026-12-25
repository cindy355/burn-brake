import { buildDemo } from './simulator.mjs';
import { live } from './replay-data.mjs';
export { recording } from './replay-data.mjs';

export const staticReplay = true;

export function loadRecordings() {
  return { reason: 'staticReady', live };
}

export function testRule(settings) {
  return buildDemo(settings);
}
