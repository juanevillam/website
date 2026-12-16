// COPIED from sound-shaper/src/lib/envelope.ts. Do not edit it here: change
// it there, then run `npm run shaper` (website AGENTS.md, Songs).

/**
 * Compressor-shaped envelope (~120 ms attack, ~420 ms release).
 * Prevents transient strobing (docs/rejected-experiments.md).
 */
export function stepEnvelope(
  current: number,
  target: number,
  dtSeconds: number,
  attackS = 0.12,
  releaseS = 0.42,
): number {
  const tau = target > current ? attackS : releaseS;
  const alpha = 1 - Math.exp(-Math.max(0, dtSeconds) / tau);
  return current + (target - current) * alpha;
}
