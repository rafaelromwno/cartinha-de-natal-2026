const NOTES = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };

const JINGLE_BELLS =
  "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 " +
  "F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 " +
  "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 " +
  "F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4";

const BEAT_SECONDS = 0.28;

export function createMusic() {
  let audio;
  let timer;

  function bell(frequency, start, length) {
    [1, 2].forEach((harmonic) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.frequency.value = frequency * harmonic;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.07 / harmonic ** 2, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length + 0.25);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + length + 0.3);
    });
  }

  function playSong() {
    let time = audio.currentTime + 0.1;
    JINGLE_BELLS.split(" ").forEach((token) => {
      const length = Number(token.slice(1)) * BEAT_SECONDS;
      bell(NOTES[token[0]], time, length);
      time += length;
    });
    timer = setTimeout(playSong, (time - audio.currentTime + 1.5) * 1000);
  }

  return {
    play() {
      this.stop();
      audio = new AudioContext();
      playSong();
    },
    stop() {
      clearTimeout(timer);
      audio?.close();
      audio = undefined;
    },
  };
}
