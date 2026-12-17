"use client";

import { useEffect, useRef, useState } from "react";
import type { BlogMedia } from "@/lib/blog-feed";
import { hasHangul } from "@/lib/english";

const youtubeOrigin = "https://www.youtube-nocookie.com";

function youtubeCommand(frame: HTMLIFrameElement | null, play: boolean) {
  frame?.contentWindow?.postMessage(JSON.stringify({
    event: "command",
    func: play ? "playVideo" : "pauseVideo",
    args: [],
  }), youtubeOrigin);
}

function listenToYouTube(frame: HTMLIFrameElement) {
  frame.contentWindow?.postMessage('{"event":"listening","channel":"widget"}', youtubeOrigin);
  if (frame.parentElement?.dataset.playing === "false") youtubeCommand(frame, false);
}

function FileVideo({ media, title }: { media: Extract<BlogMedia, { type: "video" }>; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [tapped, setTapped] = useState(false);

  function togglePlayback() {
    const video = ref.current!;
    const item = video.parentElement!;
    if (!video.paused) {
      item.dataset.userPaused = "";
      video.pause();
    } else if (item.dataset.active === "true") {
      delete item.dataset.userPaused;
      void video.play().catch(() => {});
    }
  }

  return (
    <div className="bf-file-video" data-playable="" data-tapped={tapped || undefined}>
      <video
        ref={ref}
        src={media.src}
        poster={media.poster}
        preload="metadata"
        aria-label={title}
        lang={hasHangul(title) ? "ko" : undefined}
        muted={muted}
        loop
        playsInline
        onPointerDown={(event) => {
          if (event.pointerType === "touch") setTapped(true);
        }}
        onClick={togglePlayback}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <div className="bf-video-controls">
        <button type="button" onClick={togglePlayback}>{playing ? "Pause" : "Play"}</button>
        <button type="button" onClick={() => setMuted(!muted)}>{muted ? "Unmute" : "Mute"}</button>
        <button type="button" onClick={() => void ref.current?.requestFullscreen().catch(() => {})}>Full screen</button>
      </div>
    </div>
  );
}

export function Reel({ media, title }: { media: BlogMedia[]; title: string }) {
  const reel = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState<number[]>([]);

  useEffect(() => {
    const items = [...reel.current!.querySelectorAll<HTMLElement>("[data-playable]")];
    if (items.length === 0) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const visible = new Set<Element>();
    let active: HTMLElement | undefined;
    let frame = 0;

    function setPlayback(item: HTMLElement, play: boolean) {
      play = play && !("userPaused" in item.dataset);
      item.dataset.playing = String(play);
      const video = item.querySelector("video");
      if (video) {
        if (!play) video.pause();
        else void video.play().catch(() => {});
      } else {
        const iframe = item.querySelector("iframe");
        if (iframe) youtubeCommand(iframe, play);
        else if (play) {
          const index = Number(item.dataset.youtube);
          setMounted((current) => current.includes(index) ? current : [...current, index]);
        }
      }
    }

    function update() {
      frame = 0;
      const center = window.innerHeight / 2;
      let nearest: HTMLElement | undefined;
      let distance = Infinity;
      for (const item of items) {
        if (!visible.has(item)) continue;
        const bounds = item.getBoundingClientRect();
        if (bounds.bottom <= center * 0.4 || bounds.top >= center * 1.6) continue;
        const offset = Math.abs((bounds.top + bounds.bottom) / 2 - center);
        if (offset < distance) {
          nearest = item;
          distance = offset;
        }
      }
      if (nearest === active) return;
      if (active) {
        delete active.dataset.active;
        setPlayback(active, false);
      }
      active = nearest;
      if (active) {
        active.dataset.active = "true";
        setPlayback(active, !motion.matches);
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          visible.add(target);
        } else {
          visible.delete(target);
          delete (target as HTMLElement).dataset.userPaused;
        }
      }
      schedule();
    }, { rootMargin: "-20% 0px -20% 0px" });

    function updateMotion() {
      if (active) setPlayback(active, !motion.matches);
    }

    function onYouTubeMessage(event: MessageEvent) {
      if (event.origin !== youtubeOrigin || typeof event.data !== "string") return;
      const item = items.find((item) => item.querySelector("iframe")?.contentWindow === event.source);
      if (!item) return;

      let payload;
      try {
        payload = JSON.parse(event.data);
      } catch {
        return;
      }
      const state = payload?.info?.playerState;
      if (state === 2 && item.dataset.playing === "true") item.dataset.userPaused = "";
      if (state === 1) {
        if (item !== active) setPlayback(item, false);
        else {
          item.dataset.playing = "true";
          delete item.dataset.userPaused;
        }
      }
    }

    items.forEach((item) => observer.observe(item));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("message", onYouTubeMessage);
    motion.addEventListener("change", updateMotion);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("message", onYouTubeMessage);
      motion.removeEventListener("change", updateMotion);
      cancelAnimationFrame(frame);
      if (active) {
        delete active.dataset.active;
        setPlayback(active, false);
      }
    };
  }, []);

  return (
    <div className="bf-reel" ref={reel}>
      {media.map((item, index) => {
        const key = `${index}:${item.src}`;
        if (item.type === "video") return <FileVideo key={key} media={item} title={title} />;
        if (item.type === "youtube") {
          const showPlayer = mounted.includes(index);
          return (
            <div className="bf-youtube" key={key} data-playable="" data-youtube={index}>
              <a href={item.src} aria-label={title} lang={hasHangul(title) ? "ko" : undefined} tabIndex={showPlayer ? -1 : undefined} aria-hidden={showPlayer || undefined}>
                {item.poster ? (
                  /* The authored poster is served at its original resolution. */
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.poster} alt="" />
                ) : title}
              </a>
              {showPlayer && (
                <iframe
                  src={`${youtubeOrigin}/embed/${item.id}?autoplay=1&mute=1&loop=1&playlist=${item.id}&playsinline=1&rel=0&enablejsapi=1`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  title={title}
                  lang={hasHangul(title) ? "ko" : undefined}
                  onLoad={({ currentTarget }) => listenToYouTube(currentTarget)}
                />
              )}
            </div>
          );
        }
        return (
          <a key={key} href={item.src} target="_blank" rel="noopener noreferrer" aria-label={item.alt || title} lang={hasHangul(item.alt || title) ? "ko" : undefined}>
            {/* Keep the original image dimensions and aspect ratio. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.src} alt={item.alt ?? title} />
          </a>
        );
      })}
    </div>
  );
}
