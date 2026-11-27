export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

/**
 * Selects a random 5-letter solution word from WORD_LIST.
 */
export function getRandomWord() {
  const index = Math.floor(Math.random() * WORD_LIST.length);
  return WORD_LIST[index];
}

/**
 * Evaluates a 5-letter guess against the solution word using classic Wordle rules.
 * Returns an array of 5 statuses: 'correct' | 'present' | 'absent'.
 */
export function evaluateGuess(guess, solution) {
  const statuses = Array(WORD_LENGTH).fill('absent');
  const remainingCounts = {};

  // First pass: mark exact matches ('correct') and count remaining solution letters
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === solution[i]) {
      statuses[i] = 'correct';
    } else {
      const char = solution[i];
      remainingCounts[char] = (remainingCounts[char] || 0) + 1;
    }
  }

  // Second pass: mark misplaced matches ('present') only if unconsumed count remains
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (statuses[i] === 'correct') continue;
    const char = guess[i];
    if (remainingCounts[char] > 0) {
      statuses[i] = 'present';
      remainingCounts[char] -= 1;
    }
  }

  return statuses;
}

const STATUS_PRIORITY = {
  absent: 1,
  present: 2,
  correct: 3,
};

/**
 * Aggregates the highest-priority status for each guessed letter across all past guesses.
 * Priority order: 'correct' > 'present' > 'absent'.
 */
export function getKeyboardStatuses(pastGuesses, solution) {
  const keyStatuses = {};

  for (const guess of pastGuesses) {
    const rowStatuses = evaluateGuess(guess, solution);
    for (let i = 0; i < WORD_LENGTH; i++) {
      const letter = guess[i];
      const nextStatus = rowStatuses[i];
      const currentStatus = keyStatuses[letter];

      if (
        !currentStatus ||
        STATUS_PRIORITY[nextStatus] > STATUS_PRIORITY[currentStatus]
      ) {
        keyStatuses[letter] = nextStatus;
      }
    }
  }

  return keyStatuses;
}
