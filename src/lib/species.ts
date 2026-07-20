/**
 * species.ts — single source of truth for every animal class the AI detects.
 *
 * The Python model (ai_detector.py) reports: Human, Elephant, Big Cat, Wild Boar.
 * The vocabulary is wildlife-only by design — everyday-item classes were
 * removed because they competed with (and weakened) the animal detections.
 * Add a species here once and every screen (Prediction, Guard console, Home
 * feed, Live camera) picks it up — no more hardcoded `=== 'Elephant'` checks.
 */
export interface SpeciesInfo {
  emoji: string;
  kn: string;       // Kannada name for SMS/alert text
  threat: boolean;  // does this class alone justify a village alert?
}

export const SPECIES: Record<string, SpeciesInfo> = {
  Elephant: { emoji: '🐘', kn: 'ಆನೆ', threat: true },
  'Big Cat': { emoji: '🐆', kn: 'ಚಿರತೆ', threat: true },
  'Wild Boar': { emoji: '🐗', kn: 'ಕಾಡುಹಂದಿ', threat: true },
  Leopard: { emoji: '🐆', kn: 'ಚಿರತೆ', threat: true },
  Deer: { emoji: '🦌', kn: 'ಜಿಂಕೆ', threat: false },
  Human: { emoji: '🧍', kn: 'ಮಾನವ ಚಟುವಟಿಕೆ', threat: false },
};

/** Emoji for a prediction label; unknown animals get a generic paw. */
export const speciesEmoji = (prediction?: string): string =>
  SPECIES[prediction ?? '']?.emoji ?? '🐾';

/** True when this detection alone is a village-level threat. */
export const isThreat = (prediction?: string): boolean =>
  SPECIES[prediction ?? '']?.threat ?? false;

/** Kannada display name; unknown animals fall back to "wildlife". */
export const speciesKn = (prediction?: string): string =>
  SPECIES[prediction ?? '']?.kn ?? 'ವನ್ಯಜೀವಿ';
