// COPIED from sound-shaper/web/src/analyser.ts. Do not edit it here: change
// it there, then run `npm run shaper` (website AGENTS.md, Songs).

export { sampleAudio, type AudioSample } from '@app/lib/analyser';
export { stepEnvelope } from '@app/lib/envelope';

export const prefersReducedMotion = (): boolean =>
  typeof matchMedia === 'function' &&
  matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isTabHidden = (): boolean =>
  typeof document !== 'undefined' && document.hidden;
