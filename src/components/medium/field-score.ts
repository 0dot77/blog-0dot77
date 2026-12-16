import type { FieldSource } from "@/data/field";
import { BANK_SIZE } from "./field-shaders";

export const HZ = 30;
export const ATTACK = 0.25;
export const RELEASE = 0.5;
export const IDLE_LEVEL = 0.4;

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

export function amplitudeAt(voice: Voice, time: number) {
  const age = time - voice.start;
  const level = voice.automatic ? IDLE_LEVEL : 1 - 0.77 * smooth(1.6, 1.85, age);
  const release = time <= voice.end ? 1 : 1 - smooth(voice.end, voice.end + RELEASE, time);
  return level * smooth(0, ATTACK, age) * release;
}

export function createScore(sources: FieldSource[]) {
  const voices: Voice[] = [];
  let active: Voice | undefined;
  let nextIdle = 0;
  let nextWork = 0;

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
    return voice;
  }

  return {
    voices,
    select(source: FieldSource | undefined, time: number) {
      if (active?.source === source) return;
      if (active) active.end = time;
      for (const voice of voices) {
        if (voice.automatic) voice.end = Math.min(voice.end, time);
      }
      active = undefined;
      if (source) active = play(source, time, false);
      nextIdle = time + 3;
    },
    tick(time: number) {
      while (voices[0] && time - voices[0].end > 5.6) voices.shift();
      if (!active && sources.length && time >= nextIdle) {
        play(sources[nextWork], time, true);
        nextWork = (nextWork + 1) % sources.length;
        nextIdle = time + 3;
      }
    },
    seed(index: number, time: number) {
      if (sources[index]) play(sources[index], time, true);
    },
  };
}

export type FieldVoices = ReturnType<typeof createScore>["voices"];
