import { addTile, finishRound, newShift, nextRound, selectPair, submitWeld } from './state.js';

function build(round, count = round.second.length) {
  for (const char of round.second.slice(0, count)) {
    addTile(round, round.bank.findIndex((letter, index) => letter === char && !round.tiles.includes(index)));
  }
}

// Play the same rules on a fixed clock. No separate screenshot renderer or artificial scores.
export function stageShot(name) {
  if (!['play', 'reverse', 'end'].includes(name)) return { screen: 'start' };
  const shift = newShift(26579, true);
  const split = round => round.options.findIndex(pair => pair[0] === round.first && pair[1] === round.second);
  const total = name === 'play' ? 4 : name === 'reverse' ? 2 : 10;
  for (let index = 0; index < total; index++) {
    const start = 30_000 * index;
    const at = start + 4500 + (index % 3) * 1000;
    nextRound(shift, start);
    if (name === 'end' && index === 7) {
      finishRound(shift, 'pass', at);
    } else {
      if (shift.round.reverse) selectPair(shift.round, split(shift.round));
      else build(shift.round);
      submitWeld(shift, at);
    }
  }
  const start = 30_000 * total;
  nextRound(shift, start);
  if (!shift.round) return { screen: 'end', shift };
  if (name === 'play') build(shift.round, 3);
  else selectPair(shift.round, split(shift.round));
  return { screen: 'play', shift, now: start + (name === 'play' ? 7600 : 5900) };
}
