"use client";

import { useEffect, useRef } from "react";
import type { FieldSource } from "@/data/field";
import { createFieldEngine, isRibbonPhone, type FieldEngine } from "./field-engine";
import { createScore } from "./field-score";

const STRIP_FRACTION = 0.3;
const SCROLL_SPEED_LIMIT = 800;
const STRIP_SPACING = 0.5;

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
  const page = Boolean(index);
  const homeNav = band.matches(".md-home") ? band.querySelector("nav") : null;
  const canvas = document.createElement("canvas");
  canvas.hidden = true;
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  const sources = new Map<HTMLAnchorElement, { row: HTMLElement; hero: FieldSource; anchor: FieldSource }>();
  for (const link of index?.querySelectorAll<HTMLAnchorElement>("a[data-source]") ?? []) {
    const wavelength = Number(link.dataset.fl);
    sources.set(link, {
      row: link.closest<HTMLElement>(".md-index-row")!,
      hero: { x: 0, y: 0, wavelength },
      anchor: { x: 0, y: 0, wavelength },
    });
  }

  const links = new Map<HTMLAnchorElement, FieldSource>();
  for (const link of homeNav?.querySelectorAll("a") ?? []) {
    links.set(link, { x: 0, y: 0, wavelength: 16 });
  }
  const settings = homeNav ? bandSources!.map((source) => ({ ...source })) :
    bandSources ?? [...sources.values()].map(({ hero }) => hero);
  const anchors = [...sources.values()].map(({ anchor }) => anchor);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const noHover = matchMedia("(hover: none)");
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
  let needsDraw = true;
  let running = false;
  let wakeTimer: number | undefined;
  let lastY = scrollY;
  let lastFrame = performance.now();
  let viewportHeight = innerHeight;
  let stripY = NaN;
  let first = 0;
  let last = 0;
  let nextStrip = 0;
  let stripSource: FieldSource | undefined;
  let lastPulse = -Infinity;
  const heard = new Set<FieldSource>();

  dataset.field = "pending";
  dataset.fieldRunning = "0";

  function eligible() {
    return (page || visible) && !document.hidden && !lost && !events.signal.aborted;
  }

  function fieldTime(now: number) {
    return page ? now / 1000 : frame ? pausedTime + (now - startedAt) / 1000 : pausedTime;
  }

  function setRunning(next: boolean) {
    if (running === next) return;
    running = next;
    dataset.fieldRunning = next ? "1" : "0";
  }

  function stop() {
    clearTimeout(wakeTimer);
    if (frame) {
      pausedTime = fieldTime(performance.now());
      cancelAnimationFrame(frame);
      frame = 0;
    }
    setRunning(false);
  }

  function fallback() {
    stop();
    canvas.hidden = true;
    presented = false;
    dataset.field = "css";
  }

  function show(current: FieldEngine, time: number, x?: number, y?: number) {
    current.draw(time, x, y);
    needsDraw = false;
    if (!presented) {
      presented = true;
      canvas.hidden = false;
      dataset.field = current.mode;
    }
  }

  function renderStill(current: FieldEngine, x?: number, y?: number) {
    if (stillPending) {
      const still = createScore(settings);
      if (!homeNav) {
        for (let i = 0; i < 3; i++) still.seed(i, i * 11 / 30);
      }
      current.setVoices(still.voices);
      stillPending = false;
    }
    show(current, homeNav ? 0 : 55 / 30, x, y);
  }

  function findStripSource() {
    stripSource = undefined;
    if (noHover.matches) {
      for (let i = first; i < last; i++) {
        if (heard.has(anchors[i])) continue;
        stripSource = anchors[i];
        break;
      }
    }
  }

  function measure(current: FieldEngine) {
    const bounds = (homeNav ? host : band).getBoundingClientRect();
    let moved = false;
    if (page) {
      const x = scrollX, y = scrollY;
      for (const [link, { row, hero, anchor }] of sources) {
        hero.x = bounds.left + x + Number(link.dataset.fx) * bounds.width;
        hero.y = bounds.top + y + Number(link.dataset.fy) * bounds.height;
        const left = Math.max(6, link.getBoundingClientRect().left + x - 16);
        const rect = row.getBoundingClientRect();
        const center = rect.top + y + rect.height / 2;
        moved ||= anchor.x !== left || anchor.y !== center;
        anchor.x = left;
        anchor.y = center;
      }
      viewportHeight = innerHeight;
      stripY = NaN;
    }
    if (homeNav) {
      const phone = isRibbonPhone(bounds);
      bandSources!.forEach(({ x, y }, i) => {
        settings[i].x = (phone ? 1 - y : x) * bounds.width;
        settings[i].y = (phone ? x : y) * bounds.height;
      });
      for (const [link, source] of links) {
        const rect = link.getBoundingClientRect();
        source.x = rect.left + rect.width / 2;
        source.y = rect.top + rect.height / 2;
      }
      moved = true;
    }
    const changed = current.resize(bounds);
    if (!motion.matches && (moved || changed)) current.setVoices(score.voices);
    stillPending ||= changed;
    needsDraw ||= changed;
    resized = false;
  }

  function queueFrame() {
    if (!frame && engine && eligible() && dataset.field !== "css") {
      clearTimeout(wakeTimer);
      frame = requestAnimationFrame(animate);
    }
  }

  function animatePage(current: FieldEngine, now: number) {
    frame = 0;
    const x = scrollX, y = scrollY;
    if (motion.matches) {
      renderStill(current, x, y);
      return;
    }

    // A wake after a long idle still samples the first scroll step at frame scale.
    const fast = Math.abs(y - lastY) * 1000 > SCROLL_SPEED_LIMIT * Math.min(34, now - lastFrame);
    lastY = y;
    lastFrame = now;

    if (!visible && stripY !== y) {
      stripY = y;
      const top = y + viewportHeight * (1 - STRIP_FRACTION) / 2;
      const bottom = top + viewportHeight * STRIP_FRACTION;
      first = 0;
      while (first < anchors.length && anchors[first].y < top) first++;
      last = first;
      while (last < anchors.length && anchors[last].y <= bottom) last++;
      for (const source of heard) {
        if (source.y < top || source.y > bottom) heard.delete(source);
      }
      findStripSource();
    }

    const time = fieldTime(now);
    const canIdle = visible ? settings.length > 0 : first < last;
    const canEnter = !visible && stripSource !== undefined;
    let changed = score.prune(time);
    if (!fast) {
      if (canEnter && time >= nextStrip) {
        score.enterStrip(stripSource!, time);
        heard.add(stripSource!);
        nextStrip = time + STRIP_SPACING;
        findStripSource();
        changed = true;
      } else if (canIdle && time >= score.nextIdle) {
        score.tick(time, visible ? undefined : anchors, first, last);
        changed = true;
      }
    }
    if (changed) current.setVoices(score.voices);

    const alive = score.voices.length > 0;
    if (alive || running || changed || needsDraw) show(current, time, x, y);
    setRunning(alive);
    if (alive || fast) {
      frame = requestAnimationFrame(animate);
    } else {
      const due = Math.min(canIdle ? score.nextIdle : Infinity, canEnter ? nextStrip : Infinity);
      if (Number.isFinite(due)) wakeTimer = window.setTimeout(queueFrame, Math.max(0, (due - time) * 1000));
    }
  }

  function animate(now: number) {
    const current = engine!;
    if (page) {
      animatePage(current, now);
      return;
    }
    const time = fieldTime(now);
    let changed = !!homeNav && score.prune(time);
    if (time >= score.nextIdle) {
      score.tick(time);
      changed = true;
    }
    if (changed) current.setVoices(score.voices);
    show(current, time);
    frame = requestAnimationFrame(animate);
  }

  async function initialise() {
    if (!ready || lost || compiling) return;
    let candidate: FieldEngine | undefined;
    try {
      candidate = createFieldEngine(canvas, band, homeNav ? "ribbon" : page ? "page" : "band");
      compiling = candidate;
      if (motion.matches) await document.fonts.ready;
      if (compiling !== candidate) return;
      await candidate.compile();
      if (compiling !== candidate) return;
      measure(candidate);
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
      if (resized) measure(engine);
      if (page) {
        if (!motion.matches || stillPending) queueFrame();
      } else if (motion.matches) {
        stop();
        if (stillPending) renderStill(engine);
      } else if (!frame) {
        startedAt = performance.now();
        frame = requestAnimationFrame(animate);
        setRunning(true);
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
    if (homeNav) {
      const link = target.closest<HTMLAnchorElement>("a");
      return link ? links.get(link) : undefined;
    }
    const link = target.closest(".md-index-row")?.querySelector<HTMLAnchorElement>("a[data-source]");
    if (link) return sources.get(link)?.anchor;
  }

  function select(source: FieldSource | undefined) {
    selected = source;
    if (!motion.matches && score.select(source, fieldTime(performance.now()))) {
      engine?.setVoices(score.voices);
      queueFrame();
    }
  }

  const controls = homeNav ?? index;
  controls?.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const source = sourceAt(event.target);
    if (source && source !== pointer) {
      pointer = source;
      select(source);
    }
  }, options);
  controls?.addEventListener("pointerout", (event) => {
    if (event.pointerType === "touch" || sourceAt(event.target) !== pointer) return;
    pointer = sourceAt(event.relatedTarget);
    select(pointer ?? focus);
  }, options);
  controls?.addEventListener("focusin", (event) => {
    focus = sourceAt(event.target);
    select(focus ?? pointer);
  }, options);
  controls?.addEventListener("focusout", (event) => {
    focus = sourceAt(event.relatedTarget);
    select(focus ?? pointer);
  }, options);
  index?.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") return;
    const source = sourceAt(event.target);
    if (!source || motion.matches) return;
    score.pulse(source, fieldTime(performance.now()));
    engine?.setVoices(score.voices);
    queueFrame();
  }, options);
  if (homeNav) {
    const pulse = (event: PointerEvent) => {
      if (motion.matches) return;
      lastPulse = performance.now();
      score.pulse({ x: event.clientX, y: event.clientY, wavelength: 16 }, fieldTime(lastPulse));
      engine?.setVoices(score.voices);
    };
    band.addEventListener("pointerdown", pulse, options);
    band.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse" && event.buttons === 0 && performance.now() - lastPulse >= 1400) pulse(event);
    }, options);
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.1;
    if (page) {
      stripY = NaN;
      if (visible) heard.clear();
      if (!motion.matches) queueFrame();
    } else {
      update();
    }
  }, { threshold: 0.1 });
  intersection.observe(band);

  const size = new ResizeObserver(onResize);
  size.observe(band);
  size.observe(homeNav ?? band.querySelector(".md-statement")!);
  if (index) {
    size.observe(index);
    void document.fonts.ready.then(() => {
      if (!events.signal.aborted) onResize();
    });
    window.addEventListener("scroll", queueFrame, { ...options, passive: true });
    noHover.addEventListener("change", () => {
      stripY = NaN;
      heard.clear();
      if (!motion.matches) queueFrame();
    }, options);
  }
  window.addEventListener("resize", onResize, options);
  document.addEventListener("visibilitychange", update, options);
  motion.addEventListener("change", () => {
    stop();
    pausedTime = 0;
    score = createScore(settings);
    if (!motion.matches) {
      score.select(selected, fieldTime(performance.now()));
      engine?.setVoices(score.voices);
    }
    stillPending = true;
    needsDraw = true;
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
    const band = element?.closest<HTMLElement>(".md-band, .md-home") ??
      element?.nextElementSibling as HTMLElement | undefined;
    const index = element?.closest(".md")?.querySelector<HTMLElement>("#index");
    if (element && band && (index || initialSources.current)) {
      return mountField(element, band, index, initialSources.current);
    }
  }, []);
  return <div className="md-field" ref={host} aria-hidden="true" />;
}
