"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export default function Exposure({
  src,
  title,
  live,
}: {
  src: string;
  title: string;
  live: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !image || !live) return;

    // Sample the same centered image as the photograph underneath.
    const w = 288,
      h = 162;
    const scale = Math.min(w / image.naturalWidth, h / image.naturalHeight);
    const iw = image.naturalWidth * scale,
      ih = image.naturalHeight * scale;
    ctx.drawImage(image, (w - iw) / 2, (h - ih) / 2, iw, ih);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    ctx.setTransform(6, 0, 0, 6, 0, 0);
    let frame = 0,
      strength = 0,
      x = 0,
      y = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      const split = w / 2 + strength * (x - w / 2);
      ctx.fillStyle = "#080808";
      ctx.fillRect(0, 0, split, h);
      ctx.fillStyle = "#f5f6ed";
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < split; i++) {
          const k = (j * w + i) * 4;
          const luma = (pixels[k] + pixels[k + 1] * 2 + pixels[k + 2]) / 1020;
          if (luma < 0.035) continue;
          const radius = Math.max(0, 1 - ((i - x) ** 2 + (j - y) ** 2) / 1600);
          const spread = radius * radius * strength * 17;
          const size = Math.sqrt(luma) * 1.15;
          ctx.fillRect(
            i + spread * Math.sin(k * 32.7),
            j + spread * Math.cos(k * 5.3),
            size,
            size,
          );
        }
      }
      ctx.fillStyle = "#ccff47";
      ctx.fillRect(split, 0, 0.25, h);
      ctx.fillRect(split - 1.5, 0, 3, 1);
      ctx.fillRect(split - 1.5, h - 1, 3, 1);
    }

    function restore() {
      strength *= 0.86;
      if (strength < 0.01) strength = 0;
      draw();
      if (strength) frame = requestAnimationFrame(restore);
    }
    function move(event: PointerEvent) {
      if (!el || reduced) return;
      x = (event.offsetX / el.clientWidth) * w;
      y = (event.offsetY / el.clientHeight) * h;
      strength = 1;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    }
    function leave() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(restore);
    }
    draw();
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [image, live]);

  return (
    <>
      <Image
        src={src}
        alt={title}
        fill
        priority
        onLoad={(event) => setImage(event.currentTarget)}
      />
      {live && (
        <canvas ref={canvas} width={1728} height={972} aria-hidden="true" />
      )}
    </>
  );
}
