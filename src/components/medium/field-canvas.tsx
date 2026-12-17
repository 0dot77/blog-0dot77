"use client";

import { useEffect, useRef } from "react";
import type { FieldSource } from "@/data/field";
import { createFieldEngine, type FieldEngine } from "./field-engine";
import { createScore } from "./field-score";

function afterPaintAndIdle(load: () => void) {
  let idle: number | undefined;
  let timeout: number | undefined;
  let observer: PerformanceObserver | undefined;

  function queue() {
    observer?.disconnect();
    if (typeof requestIdleCallback === "function") idle = requestIdleCallback(load);
    else timeout = window.setTimeout(load, 0);
  }

  if (performance.getEntriesByName("first-contentful-paint").length ||
      !PerformanceObserver.supportedEntryTypes.includes("paint")) {
    queue();
  } else {
    observer = new PerformanceObserver((entries) => {
      if (entries.getEntries().some(({ name }) => name === "first-contentful-paint")) queue();
    });
    observer.observe({ type: "paint", buffered: true });
  }

  return () => {
    observer?.disconnect();
    if (idle !== undefined) cancelIdleCallback(idle);
    clearTimeout(timeout);
  };
}

function mountField(host: HTMLDivElement, band: HTMLElement, index: HTMLElement | null | undefined, bandSources?: FieldSource[]) {
  const canvas = document.createElement("canvas");
  canvas.hidden = true;
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  const sources = new Map<HTMLAnchorElement, FieldSource>();
  for (const link of index?.querySelectorAll<HTMLAnchorElement>("a[data-source]") ?? []) {
    sources.set(link, {
      x: Number(link.dataset.fx), y: Number(link.dataset.fy), wavelength: Number(link.dataset.fl),
    });
  }

  const settings = index ? [...sources.values()] : bandSources!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const { dataset } = document.documentElement;
  const events = new AbortController();
  const options = { signal: events.signal };
  let score = createScore(settings);
  let pointer: FieldSource | undefined;
  let focus: FieldSource | undefined;
  let selected: FieldSource | undefined;
  let visible = false;
  let lost = false;
  let compiling: FieldEngine | undefined;
  let ready = false;
  let presented = false;
  let engine: FieldEngine | undefined;
  let frame = 0;
  let pausedTime = 0;
  let startedAt = 0;
  let resizeTimer: number | undefined;
  let resized = true;
  let stillPending = true;

  dataset.field = "pending";
  dataset.fieldRunning = "0";

  function eligible() {
    return visible && !document.hidden && !lost && !events.signal.aborted;
  }

  function fieldTime(now: number) {
    return frame ? pausedTime + (now - startedAt) / 1000 : pausedTime;
  }

  function stop() {
    if (!frame) return;
    pausedTime = fieldTime(performance.now());
    cancelAnimationFrame(frame);
    frame = 0;
    dataset.fieldRunning = "0";
  }

  function fallback() {
    stop();
    canvas.hidden = true;
    presented = false;
    dataset.field = "css";
  }

  function show(current: FieldEngine, time: number) {
    if (!current.draw(time)) {
      fallback();
      return false;
    }
    if (!presented) {
      presented = true;
      canvas.hidden = false;
      dataset.field = current.mode;
    }
    return true;
  }

  function renderStill(current: FieldEngine) {
    const still = createScore(settings);
    for (let i = 0; i < 3; i++) still.seed(i, i * 11 / 30);
    current.setVoices(still.voices);
    stillPending = false;
    show(current, 55 / 30);
  }

  function animate(now: number) {
    const current = engine!;
    const time = fieldTime(now);
    if (time >= score.nextIdle) {
      score.tick(time);
      current.setVoices(score.voices);
    }
    if (show(current, time)) frame = requestAnimationFrame(animate);
  }

  async function initialise() {
    if (!ready || lost || compiling) return;
    let candidate: FieldEngine | undefined;
    try {
      candidate = createFieldEngine(canvas);
      compiling = candidate;
      if (motion.matches) await document.fonts.ready;
      if (compiling !== candidate) return;
      await candidate.compile();
      if (compiling !== candidate) return;
      candidate.resize();
      resized = false;
      if (!motion.matches) candidate.setVoices(score.voices);
      engine = candidate;
    } catch {
      if (candidate && compiling === candidate) candidate.dispose();
      if (!events.signal.aborted && !lost) fallback();
    } finally {
      if (compiling === candidate) compiling = undefined;
    }
    if (engine) update();
  }

  function update() {
    if (!eligible()) {
      stop();
      return;
    }
    if (!engine) {
      if (dataset.field === "css") return;
      void initialise();
      return;
    }
    if (dataset.field === "css") return;

    try {
      if (resized) {
        stillPending = engine.resize() || stillPending;
        resized = false;
      }
      if (motion.matches) {
        stop();
        if (stillPending) renderStill(engine);
      } else if (!frame) {
        startedAt = performance.now();
        frame = requestAnimationFrame(animate);
        dataset.fieldRunning = "1";
      }
    } catch {
      fallback();
    }
  }

  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resized = true;
      update();
    }, 100);
  }

  function sourceAt(target: EventTarget | null) {
    if (!(target instanceof Element)) return;
    const link = target.closest(".md-index-row")?.querySelector<HTMLAnchorElement>("a[data-source]");
    if (link) return sources.get(link);
  }

  function select(source: FieldSource | undefined) {
    selected = source;
    if (!motion.matches && score.select(source, fieldTime(performance.now()))) {
      engine?.setVoices(score.voices);
    }
  }

  index?.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const source = sourceAt(event.target);
    if (source && source !== pointer) {
      pointer = source;
      select(source);
    }
  }, options);
  index?.addEventListener("pointerout", (event) => {
    if (event.pointerType === "touch" || sourceAt(event.target) !== pointer) return;
    pointer = sourceAt(event.relatedTarget);
    select(pointer ?? focus);
  }, options);
  index?.addEventListener("focusin", (event) => {
    focus = sourceAt(event.target);
    select(focus ?? pointer);
  }, options);
  index?.addEventListener("focusout", (event) => {
    focus = sourceAt(event.relatedTarget);
    select(focus ?? pointer);
  }, options);
  index?.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") return;
    const source = sourceAt(event.target);
    if (!source || motion.matches) return;
    const time = fieldTime(performance.now());
    const pressed = score.select(source, time);
    const released = score.select(selected, time + 0.25);
    if (pressed || released) engine?.setVoices(score.voices);
  }, options);

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.1;
    update();
  }, { threshold: 0.1 });
  intersection.observe(band);

  const size = new ResizeObserver(onResize);
  size.observe(band);
  size.observe(band.querySelector(".md-statement")!);
  window.addEventListener("resize", onResize, options);
  document.addEventListener("visibilitychange", update, options);
  motion.addEventListener("change", () => {
    stop();
    pausedTime = 0;
    score = createScore(settings);
    if (!motion.matches) {
      score.select(selected, 0);
      engine?.setVoices(score.voices);
    }
    stillPending = true;
    update();
  }, options);
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    lost = true;
    fallback();
    compiling?.dispose();
    compiling = undefined;
    engine?.dispose();
    engine = undefined;
  }, options);
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    dataset.field = "pending";
    stillPending = true;
    update();
  }, options);

  const cancelLoad = afterPaintAndIdle(() => {
    ready = true;
    update();
  });

  return () => {
    events.abort();
    stop();
    cancelLoad();
    clearTimeout(resizeTimer);
    intersection.disconnect();
    size.disconnect();
    compiling?.dispose();
    compiling = undefined;
    engine?.dispose();
    canvas.remove();
    delete dataset.field;
    delete dataset.fieldRunning;
  };
}

export default function FieldCanvas({ sources }: { sources?: FieldSource[] }) {
  const host = useRef<HTMLDivElement>(null);
  const initialSources = useRef(sources);
  useEffect(() => {
    const element = host.current;
    const band = element?.closest<HTMLElement>(".md-band");
    const index = element?.closest(".md")?.querySelector<HTMLElement>("#index");
    if (element && band && (index || initialSources.current)) {
      return mountField(element, band, index, initialSources.current);
    }
  }, []);
  return <div className="md-field" ref={host} aria-hidden="true" />;
}
