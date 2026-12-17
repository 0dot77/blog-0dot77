"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { BlogEntry, BlogMedia } from "@/lib/blog-feed";
import { hasHangul } from "@/lib/english";
import { useListHistory } from "./list-history";

type Cell = Pick<BlogEntry, "slug" | "lang" | "kind" | "title" | "date" | "description" | "tags" | "media">;

function subscribeWidth(listener: () => void) {
  window.addEventListener("resize", listener);
  return () => window.removeEventListener("resize", listener);
}

function firstRow() {
  if (matchMedia("(min-width: 1200px)").matches) return 4;
  if (matchMedia("(min-width: 768px)").matches) return 3;
  return 2;
}

function VideoCover({ media }: { media: Extract<BlogMedia, { type: "video" }> }) {
  const [duration, setDuration] = useState<number>();

  return (
    <>
      <video
        ref={(video) => {
          if (video && video.readyState >= video.HAVE_METADATA) setDuration(video.duration);
        }}
        src={media.src}
        poster={media.poster}
        muted
        playsInline
        loop
        preload="metadata"
        onLoadedMetadata={({ currentTarget }) => setDuration(currentTarget.duration)}
        aria-hidden="true"
      />
      {duration !== undefined && Number.isFinite(duration) && (
        <span className="bf-overlay bf-duration">
          {Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, "0")}
        </span>
      )}
    </>
  );
}

export function ContactSheet({ entries, path }: { entries: Cell[]; path: string }) {
  const { count, showMore } = useListHistory(path);
  const eagerCount = useSyncExternalStore(subscribeWidth, firstRow, () => 2);

  if (!entries.length) return <p className="bf-empty">No posts with this tag yet.</p>;

  return (
    <>
      <div className="bf-grid">
        {entries.slice(0, count).map(({ slug, lang, kind, title, date, description, tags, media }, index) => {
          const [cover] = media;
          const memo = kind === "essay" ? description : title;
          const image = cover?.type === "image" ? cover.src : cover?.poster;
          const tagText = tags.slice(0, 3).map(({ label }) => label).join(" · ");
          return (
            <Link
              className="bf-cell"
              href={`/blog/${lang}/${slug}`}
              key={slug}
              prefetch={false}
              onPointerEnter={cover?.type === "video" ? (event) => {
                if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
                void event.currentTarget.querySelector("video")?.play().catch(() => {});
              } : undefined}
              onPointerLeave={cover?.type === "video" ? (event) => {
                const video = event.currentTarget.querySelector("video")!;
                video.pause();
                if (video.readyState) video.currentTime = 0;
              } : undefined}
            >
              <div className={`bf-frame${kind === "essay" || cover?.type === "video" ? " bf-frame-surface" : ""}`}>
                {kind === "essay" ? (
                  <>
                    <span className="bf-essay-label">Writing</span>
                    <span className="bf-essay-title" lang={hasHangul(title) ? "ko" : undefined}>{title}</span>
                  </>
                ) : cover.type === "video" ? <VideoCover media={cover} /> : image && (
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="(min-width: 1200px) 25vw, (min-width: 768px) 33vw, 50vw"
                    loading={index < eagerCount ? "eager" : "lazy"}
                    decoding={index < eagerCount ? "sync" : "async"}
                  />
                )}
                {media.length > 1 && <span className="bf-overlay bf-media-count">1/{media.length}</span>}
              </div>
              <time className="bf-cell-date" dateTime={date}>{date.replaceAll("-", ".")}</time>
              {memo && <span className="bf-memo" lang={hasHangul(memo) ? "ko" : undefined}>{memo}</span>}
              {tagText && <span className="bf-cell-tags" lang={hasHangul(tagText) ? "ko" : undefined}>{tagText}</span>}
            </Link>
          );
        })}
      </div>
      {count < entries.length && (
        <button type="button" className="bf-more" onClick={showMore}>More</button>
      )}
    </>
  );
}
