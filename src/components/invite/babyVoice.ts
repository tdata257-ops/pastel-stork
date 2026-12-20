// Voz de bebé: usa la síntesis de voz del propio navegador, así no hace falta un archivo de audio.
// La misma frase se muestra escrita en la pantalla, por si el navegador bloquea el sonido.

let started = false;

const pickSpanishVoice = () => {
  const voices = window.speechSynthesis.getVoices();
  const spanish = voices.filter((v) => (v.lang || "").toLowerCase().startsWith("es"));
  const female = spanish.find((v) => /mujer|female|monica|paulina|sabina|helena|laura|dalia|esperanza/i.test(v.name));
  return female || spanish[0];
};

const speak = (text: string) => {
  const synth = window.speechSynthesis;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "es-ES";
  const voice = pickSpanishVoice();
  if (voice) utter.voice = voice;
  utter.pitch = 1.9; // agudo, como voz de bebé
  utter.rate = 0.9;
  utter.volume = 1;
  utter.onstart = () => {
    started = true;
  };
  synth.cancel();
  synth.speak(utter);
};

export function babyLineStarted() {
  return started;
}

/** Habla la frase. Puede quedarse en pausa si el navegador aún no permite sonido. */
export function speakBabyLine(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  if (synth.getVoices().length) {
    speak(text);
    return;
  }
  // En algunos navegadores las voces se cargan después de unos instantes.
  let done = false;
  const onVoices = () => {
    if (done) return;
    done = true;
    speak(text);
  };
  if (typeof synth.addEventListener === "function") synth.addEventListener("voiceschanged", onVoices, { once: true });
  window.setTimeout(() => {
    if (done) return;
    done = true;
    speak(text);
  }, 500);
}

/** Repite la frase si todavía no se escuchó (por ejemplo, al primer toque del invitado). */
export function ensureBabyLine(text: string) {
  if (started) return;
  speakBabyLine(text);
}

/** Vuelve a decir la frase, siempre. */
export function replayBabyLine(text: string) {
  speakBabyLine(text);
}
