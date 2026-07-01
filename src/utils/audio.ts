/**
 * Root-mean-square amplitude from time-domain audio samples.
 * Values typically range from 0 (silence) to ~0.3+ (loud speech).
 */
export function calculateRMS(samples: Float32Array): number {
  if (samples.length === 0) return 0;

  let sumSquares = 0;
  for (let i = 0; i < samples.length; i++) {
    sumSquares += samples[i] * samples[i];
  }

  return Math.sqrt(sumSquares / samples.length);
}

/** Map RMS to 0-1 for visualizers, with a soft ceiling. */
export function normalizeRMS(rms: number, ceiling = 0.25): number {
  return Math.min(1, rms / ceiling);
}

export function isSilentBlob(blob: Blob, minBytes = 1024): boolean {
  return blob.size < minBytes;
}
