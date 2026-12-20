// Original paper rustle, synthesized only inside the guest's click gesture.
export function playOpeningSound() {
  try {
    const context = new AudioContext();
    void context.resume();

    const duration = 1.15;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i += 1) {
      channel[i] = (Math.random() * 2 - 1) * (0.55 + Math.random() * 0.45);
    }

    const paper = context.createBufferSource();
    const highpass = context.createBiquadFilter();
    const lowpass = context.createBiquadFilter();
    const gain = context.createGain();
    const now = context.currentTime;

    paper.buffer = buffer;
    paper.playbackRate.setValueAtTime(0.92, now);
    highpass.type = "highpass";
    highpass.frequency.setValueAtTime(650, now);
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(2400, now);
    lowpass.frequency.exponentialRampToValueAtTime(5200, now + 0.38);
    lowpass.frequency.exponentialRampToValueAtTime(1500, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.16);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.34);
    gain.gain.exponentialRampToValueAtTime(0.018, now + 0.58);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    paper.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(context.destination);
    paper.start(now);
    paper.stop(now + duration);
    window.setTimeout(() => { void context.close(); }, 1400);
  } catch {
    // Opening remains available when a device does not support Web Audio.
  }
}
