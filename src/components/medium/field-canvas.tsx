"use client";

import { useEffect, useRef } from "react";
import type { FieldSource } from "@/data/field";
import type { FieldEngine } from "./field-engine";
import { createScore, HZ } from "./field-score";

const TICK_MS = 1000 / HZ;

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
  let factory: typeof import("./field-engine")["createFieldEngine"] | undefined;
  let engine: FieldEngine | undefined;
  let frame = 0;
  let previousTime = 0;
  let accumulator = 0;
  let tick = 0;
  let resizeTimer: number | undefined;
  let resized = true;
  let stillPending = true;
  let resetPending = false;

  dataset.field = "pending";
  dataset.fieldRunning = "0";

  function eligible() {
    return visible && !document.hidden && !lost && !events.signal.aborted;
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    accumulator = 0;
    dataset.fieldRunning = "0";
  }

  function fallback() {
    stop();
    canvas.hidden = true;
    dataset.field = "css";
  }

  function show(current: FieldEngine) {
    if (current.draw(score.voices, tick / HZ)) {
      if (canvas.hidden) canvas.hidden = false;
      if (dataset.field !== current.mode) dataset.field = current.mode;
    } else {
      fallback();
    }
  }

  function renderStill(current: FieldEngine) {
    current.clear();
    score = createScore(settings);
    for (tick = 0; tick < 55; tick++) {
      const time = tick / HZ;
      if (tick % 11 === 0 && tick < 33) score.seed(tick / 11, time);
      current.advance(score.voices, time);
    }
    stillPending = false;
    show(current);
  }

  function animate(now: number) {
    // Drop time after a stall or pause. Each processed tick has the same step size.
    accumulator += Math.min(TICK_MS * 2, now - (previousTime || now));
    previousTime = now;
    try {
      const current = engine;
      if (!current || !eligible() || motion.matches) {
        stop();
        return;
      }

      const before = tick;
      while (accumulator + 0.001 >= TICK_MS) {
        accumulator -= TICK_MS;
        const time = tick++ / HZ;
        score.tick(time);
        current.advance(score.voices, time);
      }
      if (before !== tick && tick >= 12) show(current);
      if (frame) frame = requestAnimationFrame(animate);
    } catch {
      fallback();
    }
  }

  async function initialise() {
    if (!factory || lost || compiling) return;
    let candidate: FieldEngine | undefined;
    try {
      candidate = factory(canvas);
      compiling = candidate;
      if (motion.matches) await document.fonts.ready;
      if (compiling !== candidate) return;
      candidate.resize();
      resized = false;
      await candidate.compile();
      if (compiling !== candidate) return;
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
        if (resetPending) engine.clear();
        resetPending = false;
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
    if (!motion.matches) score.select(source, tick / HZ);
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
    score.select(source, tick / HZ);
    score.select(selected, tick / HZ + 0.25);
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
    tick = 0;
    score = createScore(settings);
    if (!motion.matches) score.select(selected, 0);
    stillPending = true;
    resetPending = !motion.matches;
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
    import("./field-engine").then(({ createFieldEngine }) => {
      if (events.signal.aborted) return;
      factory = createFieldEngine;
      update();
    }).catch(() => {
      if (!events.signal.aborted) fallback();
    });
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
