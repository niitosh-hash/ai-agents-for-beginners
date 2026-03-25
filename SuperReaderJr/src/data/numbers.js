// Emoji objects used for counting
export const COUNT_EMOJI = ['🍎', '⭐', '🔵', '🟣', '🌸', '🎈', '🍭', '🐝'];

// Numbers 1-20 with display info
export const NUMBERS = Array.from({ length: 20 }, (_, i) => ({
  value: i + 1,
  word: [
    'one', 'two', 'three', 'four', 'five',
    'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen',
    'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
  ][i],
}));

/**
 * Generate age-appropriate questions.
 * age 3-4: counting/recognition up to 5
 * age 5:   counting/recognition up to 10, simple addition within 10
 * age 6+:  harder addition within 20
 */
export function generateNumberQuestions(age) {
  const questions = [];
  const maxNum = age <= 4 ? 5 : 10;
  const emoji = COUNT_EMOJI[0]; // 🍎

  // Sub-type 1: counting dots
  for (let n = 1; n <= maxNum; n++) {
    questions.push({
      type: 'countDots',
      prompt: `How many ${emoji} do you see?`,
      emoji,
      count: n,
      answer: n,
      choices: makeChoices(n, maxNum),
    });
  }

  // Sub-type 2: number recognition
  for (let n = 1; n <= maxNum; n++) {
    const wrongChoices = makeChoices(n, maxNum).filter((c) => c !== n);
    questions.push({
      type: 'recognition',
      prompt: `Which number is this?`,
      displayNumber: n,
      answer: n,
      choices: makeChoices(n, maxNum),
    });
  }

  // Sub-type 3: simple addition
  if (age >= 5) {
    const limit = age >= 6 ? 20 : 10;
    for (let a = 1; a <= Math.min(maxNum - 1, 5); a++) {
      for (let b = 1; a + b <= limit && b <= 5; b++) {
        const answer = a + b;
        questions.push({
          type: 'addition',
          prompt: `${a} + ${b} = ?`,
          emojiA: emoji,
          emojiB: COUNT_EMOJI[1],
          countA: a,
          countB: b,
          answer,
          choices: makeChoices(answer, limit),
        });
      }
    }
  }

  // Sub-type 4: match number to quantity
  for (let n = 1; n <= maxNum; n++) {
    questions.push({
      type: 'matchQuantity',
      prompt: `Tap the group that shows ${n}`,
      answer: n,
      emoji,
      choices: makeChoices(n, maxNum),
    });
  }

  return questions;
}

function makeChoices(correct, max) {
  const set = new Set([correct]);
  while (set.size < 4) {
    const v = Math.floor(Math.random() * max) + 1;
    set.add(v);
  }
  return shuffle([...set]);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
