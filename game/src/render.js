import { HINT_COST, ROUND_COUNT, ROUND_MS, canHint, canSubmit, inactivePair, isReverseRound, multiplier, rankFor, remaining } from './state.js';
import { flameIcon, rankBadge, seamArt } from './forge-art.js';

const two = n => String(n).padStart(2, '0');
const points = n => n.toLocaleString('en-US');
const key = name => `<kbd>${name}</kbd>`;

export function startScreen() {
  return `<div class="title-grid">
    <section class="title-bay" aria-labelledby="title">
      <div class="eyebrow"><span class="pip"></span> THE COMPOUND WORD GAME</div>
      <h1 id="title">WORD<span>WELD</span></h1>
      <p class="tagline">Fuse the pair.</p>
      <p class="intro">One half is on the bench. Build the other before the clock runs out.</p>
      <div class="start-actions"><button class="primary" data-action="start">Start shift <span aria-hidden="true">↗</span></button><span>${key('Enter')} to start</span></div>
      <div class="shift-spec"><span><b>10</b> ROUNDS</span><span><b>25s</b> PER ROUND</span><span><b>3</b> REVERSE WELDS</span></div>
    </section>
    <section class="plate howto" aria-labelledby="howto">
      <div class="eyebrow panel-kicker">OPERATOR’S GUIDE <span>01 / 03</span></div>
      <h2 id="howto">How to play</h2>
      <div class="example">
        <div class="example-label">CLUE / A GOLDEN BLOOM THAT TRACKS THE DAYLIGHT.</div>
        <div class="example-pair"><b>SUN</b><i>+</i><b>FLOWER</b>${seamArt()}</div>
      </div>
      <ol class="guide-list">
        <li><span>01</span><div><strong>Build the missing half.</strong><p>Use tiles to make FLOWER and weld it to SUN.</p></div></li>
        <li><span>02</span><div><strong>Then work backwards.</strong><p>Every third round, pick the two halves of a finished word.</p></div></li>
        <li><span>03</span><div><strong>Keep the streak hot.</strong><p>Quick welds score more. A crack costs 3s; a hint costs 25 points on a weld. A pass breaks your streak.</p></div></li>
      </ol>
      <div class="controls-note">Click or ${key('A–Z')} to build · ${key('⌫')} undo · ${key('Enter')} weld<br>Reverse weld: click or ${key('1–3')} to choose a pair</div>
    </section>
  </div>`;
}

export function workbench(shift) {
  return `<div class="play-grid">
    <section class="plate bench" id="bench" aria-label="Round puzzle"></section>
    <aside class="rack" aria-label="Shift progress">
      <section class="plate clock" aria-label="Round timer">
        <div class="eyebrow panel-kicker">TIME LEFT <span>◴</span></div>
        <div id="time-readout" class="digits" role="timer"></div>
        <div class="time-track" aria-hidden="true"><i id="time-fill"></i></div>
      </section>
      <section class="plate gauges" aria-label="Shift score and streak">
        <div class="eyebrow panel-kicker">SHIFT SCORE <span>PTS</span></div>
        <div class="gauge-number">${points(shift.score)}</div>
        <div class="heat"><div class="heat-icon">${flameIcon()}</div><div><small>STREAK</small><b>${shift.streak} in a row</b></div><strong>×${multiplier(shift.streak)}</strong></div>
      </section>
      <section class="plate route" aria-label="Round map">
        <div class="eyebrow panel-kicker">WELD LOG <span>${two(shift.log.length)} / ${ROUND_COUNT}</span></div>
        ${roundMap(shift)}
        <div class="route-caption"><span><i></i> Weld</span><span><i></i> Reverse</span></div>
      </section>
    </aside>
  </div>`;
}

function roundMap(shift) {
  return `<ol class="round-map">${shift.deck.map((puzzle, index) => {
    const result = shift.log[index];
    const current = index === shift.index && !result;
    const status = result?.outcome ?? (current ? 'current' : 'upcoming');
    return `<li class="${puzzle.reverse ? 'reverse-cell' : ''} ${status}" aria-label="Round ${index + 1}, ${puzzle.reverse ? 'reverse' : 'weld'}, ${status}">${result ? (result.outcome === 'welded' ? '✓' : '–') : index + 1}</li>`;
  }).join('')}</ol>`;
}

function forwardPuzzle(round) {
  return `<div class="joint" aria-label="${round.first} plus a ${round.second.length}-letter word">
    <div class="given">${round.first}</div><span class="joint-plus" aria-hidden="true">+</span>
    <div class="slots" aria-label="Your letters">${[...round.second].map((_, i) => {
      const letter = round.bank[round.tiles[i]];
      const label = `Position ${i + 1}: ${letter ?? 'empty'}`;
      if (!letter || i < round.locked) return `<span class="slot${letter ? ' locked' : ''}" aria-label="${label}${letter ? ', locked hint' : ''}">${letter ?? ''}</span>`;
      return `<button data-action="remove" data-index="${i}" class="slot filled" aria-label="${label}; remove">${letter}</button>`;
    }).join('')}</div>
  </div>
  <div class="bank-head eyebrow"><span>LETTER BANK</span><span>${round.second.length} LETTERS TO FIT</span></div>
  <div class="bank">${round.bank.map((char, i) => {
    const used = round.tiles.includes(i);
    return `<button class="tile" data-action="tile" data-index="${i}" aria-label="${char}${used ? ', used' : ''}" aria-disabled="${used}">${char}</button>`;
  }).join('')}</div>`;
}

function reversePuzzle(round) {
  return `<div class="reverse-prompt"><div class="compound">${round.first + round.second}</div><p>Which two words were welded together?</p></div>
  <div class="pairs" role="group" aria-label="Possible pairs">${round.options.map(([first, second], i) => {
    const removed = inactivePair(round, i);
    const status = round.rejected.includes(i) ? 'Cracked' : removed ? 'Ruled out by hint' : '';
    return `<button data-action="pair" data-index="${i}" class="pair${status === 'Cracked' ? ' rejected' : ''}" aria-pressed="${round.choice === i}" ${removed ? 'disabled' : ''}><kbd>${i + 1}</kbd><span>${first} <i>+</i> ${second}</span>${status ? `<small class="pair-status">${status}</small>` : `<span class="pair-indicator" aria-hidden="true">${round.choice === i ? '●' : '○'}</span>`}</button>`;
  }).join('')}</div>`;
}

function feedbackLine(round) {
  if (round.feedback === 'cracked') return round.reverse
    ? 'Cracked weld · −3s. That pair is ruled out.'
    : 'Cracked weld · −3s. Swap out letters and try again.';
  if (round.feedback === 'hint') return round.reverse
    ? 'One wrong pair removed · −25 points if welded.'
    : 'Hint locked in the prefix · −25 points if welded.';
  return round.reverse ? 'Choose a pair, then confirm the split.' : 'Click a placed letter to lift it, or press Backspace.';
}

export function drawRound(bench, shift) {
  const round = shift.round;
  const num = shift.index + 1;
  const result = round.result;
  const mode = round.reverse ? 'Reverse weld' : 'Forward weld';
  bench.classList.toggle('reverse', round.reverse);
  bench.innerHTML = `<div class="eyebrow panel-kicker bench-head"><span class="mode"><i></i>${mode}</span><span>ROUND ${two(num)} / ${ROUND_COUNT}</span></div>
    ${result ? resultPanel(shift) : `<h1 class="puzzle-title" tabindex="-1">${round.reverse ? 'Find the seam.' : 'Build the second half.'}</h1>
    ${round.reverse ? reversePuzzle(round) : `<p class="clue"><b>CLUE</b> ${round.clue}</p>${forwardPuzzle(round)}`}
    <div class="feedback ${round.feedback ?? ''}">${feedbackLine(round)}</div>
    <div class="bench-actions">
      <button class="primary weld" data-action="weld" ${canSubmit(round) ? '' : 'disabled'}>${round.reverse ? 'Confirm split' : 'Weld'} <span aria-hidden="true">↵</span></button>
      <button class="secondary" data-action="hint" ${canHint(round) ? '' : 'disabled'}>${round.hint ? `Hint used <small>−${HINT_COST} PTS</small>` : `Hint <small>−${HINT_COST} PTS</small>`}</button>
      <button class="quiet" data-action="pass">Pass <span aria-hidden="true">→</span></button>
    </div>`}`;
}

function resultPanel(shift) {
  const r = shift.round.result;
  const success = r.outcome === 'welded';
  const resultLabel = success ? 'Strong weld!' : r.outcome === 'timeout' ? 'Time’s up.' : 'Part set aside.';
  return `<div class="result ${success ? 'success' : 'missed'}">
    <h1 class="puzzle-title" tabindex="-1">${resultLabel}</h1>
    <div class="welded-joint" aria-label="${r.first} plus ${r.second}"><span>${r.first}</span><span>${r.second}</span>${success ? seamArt() : ''}</div>
    <p class="result-clue">${shift.round.clue}</p>
    ${success ? `<div class="point-slip"><b>+${r.points} pts</b><span>100 base · +${r.timeBonus} time · +${r.heatBonus} streak${shift.round.hint ? ' · −25 hint' : ''}</span></div>` : '<div class="point-slip"><b>0 pts</b><span>Streak cooled. Start a new one on the next round.</span></div>'}
    <div class="bench-actions"><button class="primary" data-action="next">${shift.index === ROUND_COUNT - 1 ? 'View shift report' : 'Next round'} <span aria-hidden="true">↵</span></button></div>
  </div>`;
}

export function updateClock(round, now) {
  const fill = document.getElementById('time-fill');
  const text = document.getElementById('time-readout');
  const ms = remaining(round, now);
  const seconds = Math.ceil(ms / 1000);
  const readout = `${two(seconds)}<small>s</small>`;
  if (text.innerHTML !== readout) text.innerHTML = readout;
  fill.style.transform = `scaleX(${ms / ROUND_MS})`;
  fill.parentElement.classList.toggle('urgent', seconds <= 7);
  text.classList.toggle('urgent', seconds <= 7);
}

export function endScreen(shift) {
  const rank = rankFor(shift.score);
  const welded = shift.log.filter(r => r.outcome === 'welded');
  return `<div class="end-grid">
    <section class="plate report" aria-labelledby="report-title">
      <div class="eyebrow panel-kicker">SHIFT COMPLETE <span>10 / 10</span></div>
      <div class="rank-row">${rankBadge(rank.tier)}<div><p class="eyebrow">RANK ${rank.tier} / IV</p><h1 id="report-title" tabindex="-1">${rank.title}</h1><p>${rank.note}</p></div></div>
      <dl class="report-stats"><div><dt>TOTAL SCORE</dt><dd>${points(shift.score)}</dd></div><div><dt>BEST STREAK</dt><dd>${shift.best}</dd></div><div><dt>WELDS MADE</dt><dd>${welded.length}<small>/10</small></dd></div></dl>
      <div class="start-actions"><button class="primary" data-action="start">Play again <span aria-hidden="true">↗</span></button><span>${key('Enter')} for a new shift</span></div>
    </section>
    <section class="plate inspector" aria-labelledby="inspect-title">
      <div class="eyebrow panel-kicker">INSPECTION SHEET <span>10 PARTS</span></div>
      <h2 id="inspect-title">Weld by weld.</h2>
      <ol class="inspection-list">${shift.log.map((r, index) => `<li class="${isReverseRound(index + 1) ? 'inspection-reverse' : ''}"><span>${two(index + 1)}</span><span><b>${r.first}</b><i>+</i><b>${r.second}</b></span><span aria-label="${r.points} points, ${r.outcome}" class="${r.outcome === 'welded' ? 'made' : ''}">${r.outcome === 'welded' ? `+${r.points}` : r.outcome === 'pass' ? 'Pass' : 'Time'}</span></li>`).join('')}</ol>
    </section>
  </div>`;
}
