import { stockWords, reverseWords } from './words.js';

export const ROUND_COUNT = 10;
export const ROUND_MS = 25_000;
export const HINT_COST = 25;
export const WRONG_MS = 3_000;
export const isReverseRound = number => number % 3 === 0;
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function seededRandom(seed) {
  let value = (seed >>> 0) || 0x11497e;
  return () => {
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    return (value >>> 0) / 4294967296;
  };
}

function shuffled(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function newShift(seed, showcase = false) {
  const random = seededRandom(seed);
  const normal = shuffled(stockWords, random);
  const reverse = shuffled(reverseWords, random);
  if (showcase) {
    const examples = ['SUNFLOWER', 'HONEYCOMB', 'SANDCASTLE', 'CAMPFIRE', 'WHEELBARROW', 'FOOTPRINT', 'NIGHTFALL'];
    normal.splice(0, examples.length, ...examples.map(word => stockWords.find(w => w.first + w.second === word)));
    reverse.splice(0, 3, ...['BUTTERFLY', 'LIGHTHOUSE', 'FIREWORK'].map(word => reverseWords.find(w => w.first + w.second === word)));
  }
  const deck = Array.from({ length: ROUND_COUNT }, (_, index) => {
    if (isReverseRound(index + 1)) {
      const word = reverse.shift();
      return { ...word, reverse: true, options: shuffled([[word.first, word.second], ...word.decoys], random) };
    }
    const word = normal.shift();
    const extras = shuffled([...alphabet].filter(char => !word.second.includes(char)), random).slice(0, 3 + Math.floor(index / 4));
    return { ...word, reverse: false, bank: shuffled([...word.second, ...extras], random) };
  });
  return { deck, index: -1, round: null, score: 0, streak: 0, best: 0, log: [] };
}

export function nextRound(shift, now) {
  shift.index++;
  const puzzle = shift.deck[shift.index];
  shift.round = puzzle ? {
    ...puzzle, deadline: now + ROUND_MS, tiles: [], locked: 0, choice: null, rejected: [], hintedPair: null, hint: false,
    result: null, feedback: null,
  } : null;
}

export const remaining = (round, now) => Math.max(0, round.deadline - now);
export const multiplier = streak => 1 + Math.min(4, Math.max(0, streak - 1)) * 0.25;
export const canSubmit = round => round.reverse ? round.choice !== null : round.tiles.length === round.second.length;
export const readTiles = round => round.tiles.map(index => round.bank[index]).join('');
const correctPair = (round, index) => round.options[index][0] === round.first && round.options[index][1] === round.second;
export const inactivePair = (round, index) => round.hintedPair === index || round.rejected.includes(index);

function hintCandidate(round) {
  return round.options.findIndex((_, index) => !correctPair(round, index) && !inactivePair(round, index));
}

export function canHint(round) {
  if (round.hint || round.result) return false;
  return round.reverse ? hintCandidate(round) >= 0 : readTiles(round) !== round.second;
}

export function addTile(round, index) {
  if (round.reverse || round.result || !round.bank[index] || round.tiles.includes(index) || round.tiles.length >= round.second.length) return false;
  round.tiles.push(index);
  round.feedback = null;
  return true;
}

export function removeTile(round, position = round.tiles.length - 1) {
  if (round.reverse || round.result || position < round.locked || position >= round.tiles.length) return false;
  round.tiles.splice(position, 1);
  round.feedback = null;
  return true;
}

export function selectPair(round, index) {
  if (!round.reverse || round.result || !round.options[index] || inactivePair(round, index)) return false;
  round.choice = index;
  round.feedback = null;
  return true;
}

export function useHint(round) {
  if (!canHint(round)) return false;
  if (round.reverse) {
    const index = hintCandidate(round);
    round.hintedPair = index;
    if (round.choice === index) round.choice = null;
  } else {
    let position = 0;
    const guess = readTiles(round);
    while (position < guess.length && guess[position] === round.second[position]) position++;
    round.tiles.length = position;
    round.tiles.push(round.bank.findIndex((char, i) => char === round.second[position] && !round.tiles.includes(i)));
    round.locked = round.tiles.length;
  }
  round.hint = true;
  round.feedback = 'hint';
  return true;
}

export function finishRound(shift, outcome, now) {
  const round = shift.round;
  if (round.result) return round.result;
  let points = 0;
  let timeBonus = 0;
  let heatBonus = 0;
  if (outcome === 'welded') {
    shift.streak++;
    shift.best = Math.max(shift.best, shift.streak);
    timeBonus = 4 * Math.ceil(remaining(round, now) / 1000);
    heatBonus = Math.round((100 + timeBonus) * (multiplier(shift.streak) - 1));
    points = 100 + timeBonus + heatBonus - (round.hint ? HINT_COST : 0);
    shift.score += points;
  } else {
    shift.streak = 0;
  }
  const result = { outcome, points, timeBonus, heatBonus, first: round.first, second: round.second, reverse: round.reverse };
  round.result = result;
  shift.log.push(result);
  return result;
}

export function submitWeld(shift, now) {
  const round = shift.round;
  if (round.result || !canSubmit(round)) return null;
  if (!remaining(round, now)) return finishRound(shift, 'timeout', now).outcome;
  const correct = round.reverse
    ? correctPair(round, round.choice)
    : readTiles(round) === round.second;
  if (correct) return finishRound(shift, 'welded', now).outcome;
  round.deadline -= WRONG_MS;
  if (round.reverse) {
    round.rejected.push(round.choice);
    round.choice = null;
  }
  round.feedback = 'cracked';
  if (!remaining(round, now)) return finishRound(shift, 'timeout', now).outcome;
  return 'cracked';
}

export function rankFor(score) {
  if (score >= 2750) return { title: 'Grand Welder', tier: 'IV', note: 'You kept the seam hot from start to finish.' };
  if (score >= 1750) return { title: 'Master Wordsmith', tier: 'III', note: 'You make two words fit like they were forged together.' };
  if (score >= 750) return { title: 'Journeyman', tier: 'II', note: 'Good work on the bench. Keep that streak burning.' };
  return { title: 'Apprentice Welder', tier: 'I', note: 'Every great weld starts with a little practice.' };
}
