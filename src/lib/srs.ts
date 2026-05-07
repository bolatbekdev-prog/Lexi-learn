/**
 * SuperMemo-2 (SM-2) Algorithm implementation for Lexi-Learn
 */

export interface SRSResult {
  interval: number;
  repetition: number;
  ease: number;
}

/**
 * Calculates updated SRS values based on quality of recall
 * @param quality 0-5 (0: total blackout, 5: perfect response)
 * @param prevRepetition number of successful repetitions
 * @param prevInterval current interval in days
 * @param prevEase current easiness factor
 */
export function calculateSRS(
  quality: number,
  prevRepetition: number,
  prevInterval: number,
  prevEase: number
): SRSResult {
  let repetition = prevRepetition;
  let interval = prevInterval;
  let ease = prevEase;

  if (quality >= 3) {
    // Correct response
    if (repetition === 0) {
      interval = 1;
    } else if (repetition === 1) {
      interval = 6;
    } else {
      interval = Math.ceil(prevInterval * prevEase);
    }
    repetition += 1;
  } else {
    // Incorrect response
    repetition = 0;
    interval = 1;
  }

  // Update easiness factor
  ease = prevEase + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  
  // MIN ease factor 1.3
  if (ease < 1.3) {
    ease = 1.3;
  }

  return { interval, repetition, ease };
}

/**
 * Maps quiz performance to SRS quality
 */
export function getQualityFromPerformance(errors: number, timeSpentSec: number): number {
  if (errors === 0) {
    return timeSpentSec < 10 ? 5 : 4;
  }
  if (errors === 1) return 3;
  if (errors === 2) return 2;
  return 1;
}
