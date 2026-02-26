/**
 * Bulls and Cows game logic utilities
 */

/**
 * Validate a secret number:
 * - Must be 3 or 4 digits
 * - Each digit 1-9
 * - No repeating digits
 */
export function validateNumber(numStr) {
  if (typeof numStr !== 'string') return false;
  if (numStr.length !== 3 && numStr.length !== 4) return false;
  if (!/^[1-9]+$/.test(numStr)) return false;
  const digits = numStr.split('');
  return new Set(digits).size === digits.length;
}

/**
 * Calculate bulls and cows for a guess against a secret.
 * Bull = correct digit in correct position
 * Cow  = correct digit in wrong position
 */
export function calculateBullsAndCows(secret, guess) {
  let bulls = 0;
  let cows = 0;

  for (let i = 0; i < guess.length; i++) {
    if (guess[i] === secret[i]) {
      bulls++;
    } else if (secret.includes(guess[i])) {
      cows++;
    }
  }

  return { bulls, cows };
}

/**
 * Get score multiplier based on the round number (1-indexed).
 *   Round 1 → x1
 *   Round 2 → x1.5
 *   Round 3 → x2
 *   Round 4+ → x3
 */
export function getMultiplier(round) {
  if (round <= 1) return 1;
  if (round === 2) return 1.5;
  if (round === 3) return 2;
  return 3;
}

/**
 * Calculate score for a single guess.
 * score = (bulls * 10 + cows * 3) * multiplier
 */
export function calculateScore(bulls, cows, round) {
  const multiplier = getMultiplier(round);
  return Math.round((bulls * 10 + cows * 3) * multiplier);
}

/**
 * Generate a random 6-character room code.
 */
export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}