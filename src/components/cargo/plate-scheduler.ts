import type { PlateData } from "@/data/plates";
import type { createPlateEngine } from "./plate-engine";

type Engine = ReturnType<typeof createPlateEngine>;
type Mode = "pending" | "webgl" | "css";
type Entry = {
  plate: PlateData;
  canvas: HTMLCanvasElement;
  target: CanvasRenderingContext2D;
  cover: boolean;
  near: boolean;
  coverVisible: boolean;
  size: { width: number; height: number };
  dirty: boolean;
  time: number;
  hovered: boolean;
  pointerInside: boolean;
  focused: boolean;
  pointerX: number;
  pointerY: number;
  strength: number;
};

let engine: Engine | undefined;
let mode: Mode = "pending";
let contextLost = false;
let loading = false;
let runtime: ReturnType<typeof createRuntime> | undefined;

function loadEngine() {
  if (loading) return;
  loading = true;
  import("./plate-engine").then(({ createPlateEngine }) => {
    engine = createPlateEngine(
      () => {
        contextLost = true;
        runtime?.update();
      },
      () => {
        contextLost = false;
        runtime?.restore();
      },
    );
    mode = "webgl";
    runtime?.update();
  }).catch(showFallback);
}

function showFallback() {
  mode = "css";
  runtime?.update();
}

function publish(name: "plates" | "platesActive", value: string) {
  const { dataset } = document.documentElement;
  if (dataset[name] !== value) dataset[name] = value;
}

function afterFirstPaint(callback: () => void) {
  if (performance.getEntriesByName("first-contentful-paint").length) {
    callback();
  } else if (PerformanceObserver.supportedEntryTypes.includes("paint")) {
    const observer = new PerformanceObserver((list) => {
      if (list.getEntriesByName("first-contentful-paint").length) {
        observer.disconnect();
        callback();
      }
    });
    observer.observe({ type: "paint", buffered: true });
  } else {
    requestAnimationFrame(() => setTimeout(callback, 0));
  }
}

function backingSize(entry: Entry) {
  const rect = entry.canvas.getBoundingClientRect();
  const pixels = Math.min(devicePixelRatio, 1.5);
  let width = Math.max(1, Math.floor(rect.width * pixels));
  let height = Math.max(1, Math.floor(rect.height * pixels));
  if (entry.cover && width * height > 1_400_000) {
    const scale = Math.sqrt(1_400_000 / (width * height));
    width = Math.floor(width * scale);
    height = Math.floor(height * scale);
  }
  entry.size = { width, height };
}

function createRuntime() {
  const entries = new Map<Element, Entry>();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let active: Entry[] = [];
  let frame = 0;
  let previousFrame = 0;
  let stillTimer: number | undefined;
  let resizeTimer: number | undefined;
  let armed = false;
  let viewportHeight = innerHeight;

  function draw(entry: Entry) {
    if (!engine || contextLost || mode !== "webgl") return;
    const { target, plate, size, time, pointerX, pointerY, strength } = entry;
    const eased = strength * strength * (3 - 2 * strength);
    try {
      if (engine.draw(target, plate, size.width, size.height, time, pointerX, pointerY, eased)) {
        entry.dirty = false;
        if (!entry.canvas.hasAttribute("data-ready")) entry.canvas.setAttribute("data-ready", "");
      }
    } catch {
      showFallback();
    }
  }

  function pickActive() {
    if (reduced.matches || document.hidden || mode !== "webgl" || contextLost) return [];
    const visible: { entry: Entry; distance: number }[] = [];
    for (const entry of entries.values()) {
      if (!entry.near) continue;
      if (entry.cover) {
        if (entry.coverVisible) visible.push({ entry, distance: 0 });
      } else {
        const rect = entry.canvas.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < viewportHeight) {
          visible.push({ entry, distance: Math.abs((rect.top + rect.bottom - viewportHeight) / 2) });
        }
      }
    }
    const cover = visible.find(({ entry }) => entry.cover)?.entry;
    const tiles = visible.filter(({ entry }) => !entry.cover);
    const primary = fine.matches
      ? (tiles.find(({ entry }) => entry.hovered) ?? tiles.find(({ entry }) => entry.focused))?.entry
      : tiles.reduce<(typeof tiles)[number] | undefined>(
          (closest, tile) => !closest || tile.distance < closest.distance ? tile : closest, undefined,
        )?.entry;
    const selected = [cover, primary].filter((entry): entry is Entry => !!entry);
    for (const { entry } of tiles) {
      if (selected.includes(entry) || !entry.strength) continue;
      if (selected.length < 2) selected.push(entry);
      else {
        entry.strength = 0;
        entry.dirty = true;
      }
    }
    return selected;
  }

  function tick(now: number) {
    frame = 0;
    const seconds = previousFrame ? Math.min((now - previousFrame) / 1000, 0.05) : 0;
    previousFrame = now;
    let fadeEnded = false;
    for (const entry of active) {
      const responding = entry.pointerInside && fine.matches;
      const wasFading = !responding && entry.strength > 0;
      entry.strength = responding
        ? Math.min(1, entry.strength + seconds / 0.25)
        : Math.max(0, entry.strength - seconds / 0.6);
      if (entry.cover || !fine.matches || entry.hovered || entry.focused) entry.time += seconds;
      draw(entry);
      fadeEnded ||= wasFading && entry.strength === 0;
    }
    if (fadeEnded) update();
    else if (active.length && !frame) frame = requestAnimationFrame(tick);
  }

  function queueStills() {
    if (stillTimer !== undefined || document.hidden || mode !== "webgl" || contextLost) return;
    const entry = [...entries.values()].find((item) => item.near && item.dirty && !active.includes(item));
    if (!entry) return;
    stillTimer = window.setTimeout(() => {
      stillTimer = undefined;
      if (!document.hidden && entry.near && entries.has(entry.canvas) && !active.includes(entry)) draw(entry);
      queueStills();
    }, 0);
  }

  function update() {
    publish("plates", mode);
    if (mode === "css") {
      for (const entry of entries.values()) entry.canvas.removeAttribute("data-ready");
    }
    active = pickActive();
    publish("platesActive", String(active.length));
    if (active.length && !frame) frame = requestAnimationFrame(tick);
    if (!active.length) {
      cancelAnimationFrame(frame);
      frame = 0;
      previousFrame = 0;
    }
    queueStills();
  }

  function restore() {
    for (const entry of entries.values()) entry.dirty = true;
    update();
  }

  const proximity = new IntersectionObserver((changes) => {
    for (const change of changes) {
      const entry = entries.get(change.target);
      if (entry) entry.near = change.isIntersecting;
    }
    update();
  }, { rootMargin: "300px" });

  const coverVisibility = new IntersectionObserver((changes) => {
    for (const change of changes) {
      const entry = entries.get(change.target);
      if (entry) entry.coverVisible = change.intersectionRatio >= 0.25;
    }
    update();
  }, { threshold: [0, 0.25] });

  function observeImport() {
    return new IntersectionObserver((changes) => {
      if (armed || mode !== "pending" || !changes.some(({ isIntersecting }) => isIntersecting)) return;
      armed = true;
      importProximity.disconnect();
      afterFirstPaint(() => {
        const start = () => { if (entries.size) loadEngine(); };
        if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(start);
        else window.setTimeout(start, 0);
      });
    }, { rootMargin: `${viewportHeight}px 0px` });
  }
  let importProximity = observeImport();

  const resized = new Set<Entry>();
  const resize = new ResizeObserver((changes) => {
    for (const { target } of changes) {
      const entry = entries.get(target);
      if (entry) resized.add(entry);
    }
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      for (const entry of resized) {
        backingSize(entry);
        entry.dirty = true;
      }
      resized.clear();
      update();
    }, 80);
  });

  function viewportChanged() {
    viewportHeight = innerHeight;
    if (!armed && mode === "pending") {
      importProximity.disconnect();
      importProximity = observeImport();
      for (const entry of entries.values()) importProximity.observe(entry.canvas);
    }
    update();
  }

  function pointerModeChanged() {
    if (reduced.matches || !fine.matches) {
      for (const entry of entries.values()) {
        if (entry.strength) entry.dirty = true;
        entry.strength = 0;
      }
    }
    update();
  }

  addEventListener("resize", viewportChanged);
  addEventListener("scroll", update, { passive: true });
  document.addEventListener("visibilitychange", update);
  fine.addEventListener("change", pointerModeChanged);
  reduced.addEventListener("change", pointerModeChanged);

  return {
    update,
    restore,
    register(entry: Entry) {
      const { canvas } = entry;
      entries.set(canvas, entry);
      backingSize(entry);
      if (!armed && mode === "pending") importProximity.observe(canvas);
      proximity.observe(canvas);
      if (entry.cover) coverVisibility.observe(canvas);
      resize.observe(canvas);
      update();
      return () => {
        entries.delete(canvas);
        resized.delete(entry);
        proximity.unobserve(canvas);
        importProximity.unobserve(canvas);
        coverVisibility.unobserve(canvas);
        resize.unobserve(canvas);
        if (entries.size) {
          update();
          return;
        }
        cancelAnimationFrame(frame);
        clearTimeout(stillTimer);
        clearTimeout(resizeTimer);
        removeEventListener("resize", viewportChanged);
        removeEventListener("scroll", update);
        document.removeEventListener("visibilitychange", update);
        fine.removeEventListener("change", pointerModeChanged);
        reduced.removeEventListener("change", pointerModeChanged);
        delete document.documentElement.dataset.plates;
        delete document.documentElement.dataset.platesActive;
        runtime = undefined;
      };
    },
  };
}

export function mountPlate(canvas: HTMLCanvasElement, plate: PlateData, cover: boolean) {
  const target = canvas.getContext("2d");
  if (!target) return;
  const entry: Entry = {
    canvas, target, plate, cover, near: false, coverVisible: false,
    size: { width: 1, height: 1 }, dirty: true, time: 0,
    hovered: false, pointerInside: false, focused: false, pointerX: 0.5, pointerY: 0.5, strength: 0,
  };
  const manager = runtime ??= createRuntime();
  const dispose = manager.register(entry);
  const surface = cover ? canvas.parentElement : canvas.closest("a");
  if (!surface) return dispose;

  function onPointer(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (rect.bottom - event.clientY) / rect.height;
    const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
    entry.pointerInside = inside;
    if (inside) {
      entry.pointerX = x;
      entry.pointerY = y;
    }
    if (entry.hovered !== (inside || !cover)) {
      entry.hovered = inside || !cover;
      manager.update();
    }
  }

  function onLeave() {
    entry.hovered = false;
    entry.pointerInside = false;
    manager.update();
  }

  function onFocus() {
    entry.focused = !!surface?.matches(":focus-visible");
    manager.update();
  }

  function onBlur() {
    entry.focused = false;
    manager.update();
  }

  surface.addEventListener("pointerenter", onPointer as EventListener);
  surface.addEventListener("pointermove", onPointer as EventListener);
  surface.addEventListener("pointerleave", onLeave);
  surface.addEventListener("focus", onFocus);
  surface.addEventListener("blur", onBlur);
  return () => {
    surface.removeEventListener("pointerenter", onPointer as EventListener);
    surface.removeEventListener("pointermove", onPointer as EventListener);
    surface.removeEventListener("pointerleave", onLeave);
    surface.removeEventListener("focus", onFocus);
    surface.removeEventListener("blur", onBlur);
    dispose();
  };
}
