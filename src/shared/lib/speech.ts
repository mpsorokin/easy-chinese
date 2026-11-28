// Chinese pronunciation through the browser's built-in speech synthesis (no audio files):
// the voice and the speaking rate come from the browser and the system.

export const canSpeak = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window;

// A Mandarin voice if the system has one, preferring voices installed on the device: they
// work offline and start sooner than network voices (Chrome's "Google" voices also stop
// long utterances after about 15 seconds). Otherwise the browser picks by `lang`.
function chineseVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.replace('_', '-').startsWith('zh'));
  const mainland = voices.filter((v) => /^zh-(CN|Hans)/i.test(v.lang));
  return (
    mainland.find((v) => v.localService) ??
    mainland[0] ??
    voices.find((v) => v.localService) ??
    voices[0]
  );
}

// 'no-voice': the browser has voices, but none for Chinese (Firefox only uses the voices
// installed in the system, and on Windows a Chinese one is not there by default).
export type SpeechFailure = 'failed' | 'no-voice';

export type SpeakOptions = {
  rate?: number; // SpeechSynthesisUtterance.rate: 1 is the voice's normal speed
  onEnd?: () => void;
  // Called when the speech was cancelled or interrupted by other speech.
  onStop?: () => void;
  onError?: (failure: SpeechFailure) => void;
};

// Chrome can garbage-collect an utterance that nothing references while it is still
// speaking, and then never fires its events. Keep the current one alive.
let current: SpeechSynthesisUtterance | undefined;

// Speaks `text` in Mandarin and returns a stop function for this utterance.
export function speakChinese(
  text: string,
  { rate = 0.8, onEnd, onStop, onError }: SpeakOptions = {},
): (() => void) | undefined {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  const voice = chineseVoice();
  // Without a Chinese voice the browser falls back to its default one, which skips the
  // characters in silence. An empty list only means the voices have not loaded yet.
  if (!voice && synth.getVoices().length > 0) {
    onError?.('no-voice');
    return;
  }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  u.rate = rate;
  if (voice) u.voice = voice;
  // Chrome and Safari sometimes accept speak() and then never start: the engine is stuck
  // (left paused, or hung after an earlier utterance) and only cancel() wakes it up. If
  // the utterance has not started after a while, restart the engine once, then give up.
  let started = false;
  let retried = false;
  let watchdog: ReturnType<typeof setTimeout> | undefined;
  const done = () => {
    clearTimeout(watchdog);
    if (current === u) current = undefined;
  };
  const watch = () => {
    watchdog = setTimeout(() => {
      if (started || current !== u) return;
      if (!retried) {
        retried = true;
        synth.cancel();
        current = u;
        synth.speak(u);
        if (synth.paused) synth.resume();
        watch();
      } else {
        // Ignore the 'canceled' event of this cancel(): the failure is reported instead.
        u.onerror = null;
        u.onend = null;
        done();
        synth.cancel();
        onError?.('failed');
      }
    }, START_TIMEOUT_MS);
  };
  u.onstart = () => {
    started = true;
    clearTimeout(watchdog);
  };
  u.onend = () => {
    done();
    onEnd?.();
  };
  u.onerror = (event) => {
    if (retried && !started && current === u && isStop(event.error)) return; // our restart
    done();
    if (isStop(event.error)) onStop?.();
    else onError?.('failed');
  };
  // Clear whatever the engine still holds, including a paused state, before queueing.
  if (synth.speaking || synth.pending || synth.paused) synth.cancel();
  current = u;
  synth.speak(u);
  if (synth.paused) synth.resume();
  watch();
  return () => {
    if (current === u) stopSpeaking();
  };
}

const START_TIMEOUT_MS = 2500;

const isStop = (error: string) =>
  error === 'canceled' || error === 'interrupted';

// Ask for the voice list early: Chrome loads it asynchronously on the first call, and an
// utterance spoken before it arrives gets no Chinese voice.
if (canSpeak()) {
  window.speechSynthesis.getVoices?.();
  window.speechSynthesis.addEventListener?.('voiceschanged', () =>
    window.speechSynthesis.getVoices(),
  );
}

export function stopSpeaking(): void {
  if (!canSpeak()) return;
  current = undefined;
  window.speechSynthesis.cancel();
}
