import { workshopAudio } from './audio.js';
import { connectControls } from './input.js';
import { drawRound, endScreen, startScreen, updateClock, workbench } from './render.js';
import { stageShot } from './shots.js';
import { addTile, finishRound, newShift, nextRound, remaining, removeTile, selectPair, submitWeld, useHint } from './state.js';

const game = document.getElementById('game');
const announcer = document.getElementById('announcer');
const audio = workshopAudio();
const params = new URLSearchParams(location.search);
const seed = Number.parseInt(params.get('seed') ?? '', 10);
let screen = 'start';
let shift;
let shiftNumber = 0;
let timer;
let stoppedAt;

function announce(text) { announcer.textContent = text; }

function paint(now, focus = false) {
  game.dataset.screen = screen;
  if (screen === 'start') game.innerHTML = startScreen();
  if (screen === 'play') {
    game.innerHTML = workbench(shift);
    drawRound(document.getElementById('bench'), shift);
    updateClock(shift.round, now);
  }
  if (screen === 'end') game.innerHTML = endScreen(shift);
  if (focus) game.querySelector('h1[tabindex]')?.focus({ preventScroll: true });
}

function refreshPuzzle() {
  const bench = document.getElementById('bench');
  const button = document.activeElement?.closest('button[data-action]');
  const selection = button && bench.contains(button) ? { ...button.dataset } : null;
  drawRound(bench, shift);
  if (selection) {
    const next = [...bench.querySelectorAll('button')].find(candidate => candidate.dataset.action === selection.action && candidate.dataset.index === selection.index);
    (next && !next.disabled ? next : bench.querySelector('h1')).focus({ preventScroll: true });
  }
}

function advance(now) {
  nextRound(shift, now);
  screen = shift.round ? 'play' : 'end';
  paint(now, true);
  if (!shift.round) announce(`Shift complete. ${shift.score} points. Best streak ${shift.best}.`);
}

function resolveRound(now) {
  stoppedAt = now;
  paint(now, true);
  const { outcome, first, second, points } = shift.round.result;
  audio.play(outcome);
  announce(`${outcome === 'welded' ? 'Strong weld' : outcome === 'pass' ? 'Passed' : 'Time is up'}. ${first} plus ${second}. ${points} points.`);
}

function checkTime(now) {
  if (screen !== 'play' || shift.round.result) return;
  if (remaining(shift.round, now)) updateClock(shift.round, now);
  else {
    finishRound(shift, 'timeout', now);
    resolveRound(now);
  }
}

function phase() {
  if (screen !== 'play') return screen;
  return shift.round.result ? 'result' : shift.round.reverse ? 'reverse' : 'forward';
}

function dispatch(action, value) {
  const now = performance.now();
  if (action === 'sound') {
    const muted = audio.toggle();
    const button = document.querySelector('.sound');
    button.setAttribute('aria-pressed', String(muted));
    button.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
    button.innerHTML = `<span aria-hidden="true">${muted ? '◖×' : '◖))'}</span> SOUND ${muted ? 'OFF' : 'ON'}`;
    if (!muted) audio.play('tile');
    return;
  }
  if (action === 'start' && (screen === 'start' || screen === 'end')) {
    shift = newShift(Number.isInteger(seed) ? seed + shiftNumber++ : Math.floor(Math.random() * 4294967296));
    audio.play('start');
    advance(now);
    timer ??= window.setInterval(() => checkTime(performance.now()), 50);
    return;
  }
  if (screen !== 'play') return;
  const round = shift.round;
  if (round.result) {
    if (action === 'next' && now - stoppedAt >= 200) advance(now);
    return;
  }
  if (!remaining(round, now)) { checkTime(now); return; }
  let changed = false;
  if (action === 'letter') changed = addTile(round, round.bank.findIndex((char, i) => char === value && !round.tiles.includes(i)));
  if (action === 'tile') changed = addTile(round, value);
  if (action === 'remove') changed = removeTile(round, value);
  if (action === 'pair') changed = selectPair(round, value);
  if (changed) {
    audio.play('tile');
    refreshPuzzle();
    return;
  }
  if (action === 'hint' && useHint(round)) {
    audio.play('hint');
    refreshPuzzle();
    announce(document.querySelector('.feedback').textContent);
  } else if (action === 'pass') {
    finishRound(shift, 'pass', now);
    resolveRound(now);
  } else if (action === 'weld') {
    const outcome = submitWeld(shift, now);
    if (round.result) resolveRound(now);
    else if (outcome === 'cracked') {
      audio.play('cracked');
      refreshPuzzle();
      updateClock(round, now);
      announce(round.reverse ? 'Cracked weld. Three seconds lost. That pair is ruled out.' : 'Cracked weld. Three seconds lost. Adjust your letters and try again.');
    }
  }
}

const shot = params.get('shot');
if (['start', 'play', 'reverse', 'end'].includes(shot)) {
  const scene = stageShot(shot);
  ({ screen, shift } = scene);
  document.documentElement.classList.add('still');
  paint(scene.now);
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
} else {
  paint();
  connectControls(dispatch, phase);
}
