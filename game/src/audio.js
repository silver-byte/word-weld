const motifs = {
  tile: [[370, 0, .055, 'triangle']],
  hint: [[480, 0, .10, 'sine'], [720, .07, .13, 'sine']],
  cracked: [[150, 0, .14, 'triangle'], [96, .07, .17, 'triangle']],
  welded: [[440, 0, .10, 'triangle'], [660, .06, .13, 'triangle'], [880, .13, .19, 'sine']],
  timeout: [[240, 0, .13, 'sine'], [140, .10, .17, 'sine']],
  start: [[262, 0, .10, 'triangle'], [392, .075, .12, 'triangle']],
};

export function workshopAudio() {
  let context;
  let muted = false;
  return {
    toggle() { muted = !muted; return muted; },
    play(name) {
      if (muted || !motifs[name] || !window.AudioContext) return;
      try {
        context ??= new AudioContext();
        if (context.state === 'suspended') context.resume().catch(() => {});
        const start = context.currentTime + .01;
        for (const [pitch, delay, duration, shape] of motifs[name]) {
          const tone = context.createOscillator();
          const volume = context.createGain();
          const at = start + delay;
          tone.type = shape;
          tone.frequency.value = pitch;
          volume.gain.setValueAtTime(.001, at);
          volume.gain.exponentialRampToValueAtTime(name === 'tile' ? .024 : .050, at + .012);
          volume.gain.exponentialRampToValueAtTime(.001, at + duration);
          tone.connect(volume).connect(context.destination);
          tone.start(at);
          tone.stop(at + duration);
        }
      } catch {
        // Audio is an enhancement; the text and animation always give the feedback.
      }
    },
  };
}
