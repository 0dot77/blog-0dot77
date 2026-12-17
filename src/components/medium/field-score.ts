import type { FieldSource } from "@/data/field";
import { ATTACK, BANK_SIZE, RELEASE } from "./field-shaders";

export const IDLE_LEVEL = 0.4;
const IDLE_INTERVAL = 3;
const TAIL = 5.6;

type Voice = {
  source: FieldSource;
  start: number;
  end: number;
  automatic: boolean;
};

function smooth(lower: number, upper: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - lower) / (upper - lower)));
  return t * t * (3 - 2 * t);
}

function amplitudeAt(voice: Voice, time: number) {
  const age = time - voice.start;
  const level = voice.automatic ? IDLE_LEVEL : 1 - 0.77 * smooth(1.6, 1.85, age);
  const release = time <= voice.end ? 1 : 1 - smooth(voice.end, voice.end + RELEASE, time);
  return level * smooth(0, ATTACK, age) * release;
}

export function createScore(sources: FieldSource[]) {
  const voices: Voice[] = [];
  let active: Voice | undefined;
  let nextIdle = sources.length ? 0 : Infinity;
  let nextWork = 0;
  let nextRow = 0;
  let nextExpiry = Infinity;

  function expiry() {
    nextExpiry = Infinity;
    for (const voice of voices) nextExpiry = Math.min(nextExpiry, voice.end + TAIL);
  }

  function play(source: FieldSource, time: number, automatic: boolean) {
    if (voices.length === BANK_SIZE) {
      let quietest = -1;
      let lowest = Infinity;
      for (const [index, voice] of voices.entries()) {
        if (voice === active) continue;
        const level = amplitudeAt(voice, time);
        if (level < lowest) {
          lowest = level;
          quietest = index;
        }
      }
      voices.splice(quietest, 1);
    }
    const voice = { source, start: time, end: automatic ? time + 1 : Infinity, automatic };
    voices.push(voice);
    expiry();
    return voice;
  }

  function prune(time: number) {
    if (time < nextExpiry) return false;
    for (let i = voices.length - 1; i >= 0; i--) {
      if (voices[i].end + TAIL <= time) voices.splice(i, 1);
    }
    expiry();
    return true;
  }

  return {
    voices,
    prune,
    get nextIdle() { return nextIdle; },
    select(source: FieldSource | undefined, time: number) {
      if (active?.source === source) return false;
      prune(time);
      if (active) active.end = time;
      for (const voice of voices) {
        if (voice.automatic) voice.end = Math.min(voice.end, time);
      }
      active = undefined;
      if (source) active = play(source, time, false);
      nextIdle = active ? Infinity : time + IDLE_INTERVAL;
      expiry();
      return true;
    },
    pulse(source: FieldSource, time: number) {
      prune(time);
      for (const voice of voices) {
        if (voice.automatic) voice.end = Math.min(voice.end, time);
      }
      play(source, time, false).end = time + 0.25;
      if (!active) nextIdle = time + 0.25 + IDLE_INTERVAL;
      expiry();
    },
    tick(time: number, rows?: FieldSource[], first = 0, last = 0) {
      prune(time);
      if (rows) {
        if (nextRow < first || nextRow >= last) nextRow = first;
        play(rows[nextRow++], time, true);
      } else {
        play(sources[nextWork], time, true);
        nextWork = (nextWork + 1) % sources.length;
      }
      nextIdle = time + IDLE_INTERVAL;
    },
    enterStrip(source: FieldSource, time: number) {
      play(source, time, true);
      if (!active) nextIdle = time + IDLE_INTERVAL;
    },
    seed(index: number, time: number) {
      if (sources[index]) play(sources[index], time, true);
    },
  };
}

export type FieldVoices = ReturnType<typeof createScore>["voices"];
