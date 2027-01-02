"use client";

import Link from "next/link";
import Exposure from "./Exposure";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "@/app/home.module.css";

const pieces = [
  {
    id: "ankle",
    title: "Ankle 발목",
    year: 2023,
    medium: "Interactive Performance",
    role: "Interactive Developer",
    detail:
      "콘텐츠문화광장 스테이지66에서 파프리(이광현 · 유태양 · 임민재)와 함께 무대에 반응하는 영상을 구현했습니다.",
    tools: "TouchDesigner, MIDI–OSC",
  },
  {
    id: "tapssaki",
    title: "탑쌓기",
    year: 2026,
    medium: "Sound Installation",
    role: "Co-artist",
    detail:
      "김영일, 한광우와 함께 만든 참여형 사운드 설치입니다. 50개의 블록으로 구성한 작품을 성남아트센터 큐브미술관 반달갤러리에서 선보였습니다.",
  },
  {
    id: "trpg-2024",
    title: "TRPG:TRPG",
    year: 2024,
    medium: "Interactive Media Wall",
    role: "Interactive Developer",
    detail:
      "한국예술종합학교 아트콜라이더랩 미디어월에서 관객 참여에 따라 달라지는 영상과 상호작용을 개발했습니다.",
    tools: "Unity, TouchDesigner, StreamDiffusion AI",
  },
  {
    id: "the-cafe",
    title: "The Cafe",
    year: 2025,
    medium: "Virtual Reality",
    role: "Technical Director",
    detail:
      "파프리 스튜디오에서 이도현 작가와 협업해 공간을 라이다로 스캔하고 VR 인터랙션을 개발했습니다.",
    tools: "Unity, LiDAR Scanning, Meta SDK",
  },
  {
    id: "a-person-inside-the-box",
    title: "A Person Inside The Box",
    year: 2024,
    medium: "Mixed Reality",
    role: "XR Developer",
    detail:
      "아트코리아랩 〈수퍼 테스트베드〉 XR 메타버스 LAB에서 가상현실과 혼합현실을 활용한 경험을 구현했습니다.",
    tools: "Unity, Meta SDK",
  },
  {
    id: "decisionscape",
    title: "디시전스케이프",
    year: 2026,
    medium: "Interactive Simulation",
    role: "Unity Developer",
    detail: "관객이 참여하는 도시 시뮬레이션을 Unity로 개발했습니다.",
  },
];

const number = (n: number) => String(n).padStart(2, "0");

function subscribeMotion(update: () => void) {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

type Experiment = { slug: string; title: string; date: string; src: string };

export default function Portfolio({ experiments, children }: {
  experiments: Experiment[];
  children: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [grid, setGrid] = useState(true);
  const [selected, setSelected] = useState(pieces[0]);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = experiments[index];
  const count = experiments.length;
  const [live, setLive] = useState(true);

  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
  const [autoplay, setAutoplay] = useState<boolean>();
  const playing = autoplay ?? !reduced;
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = stage.current;
    const modal = dialog.current;
    if (count < 2 || !playing || !panel || !modal) return;

    let timer: number;
    function schedule() {
      window.clearTimeout(timer);
      if (!document.hidden && !modal?.open) {
        timer = window.setTimeout(() => {
          if (!modal?.open) setIndex(i => (i + 1) % count);
        }, 6000);
      }
    }
    schedule();
    panel.addEventListener("pointermove", schedule);
    panel.addEventListener("focusin", schedule);
    modal.addEventListener("close", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      panel.removeEventListener("pointermove", schedule);
      panel.removeEventListener("focusin", schedule);
      modal.removeEventListener("close", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [playing, index, live, count]);

  function open(piece: (typeof pieces)[number]) {
    setSelected(piece);
    dialog.current?.showModal();
  }

  return (
    <>
      <section className={styles.intro}>
        <div className={styles.bio}>
          <h1>
            Taeyang
            <br />
            Yoo
          </h1>
          <p>
            <a href="#works">Creative Technologist</a>
            <br />&amp; <a href="#teaching">Educator</a>
          </p>
          <div className={styles.summary}>
            <p>I build interactive systems for performance and XR.</p>
            <Link href="/blog/tag/daily-immersive">Daily Immersive ({count}) ↗</Link>
          </div>
        </div>
        {current && <div ref={stage}>
          <div className={styles.stage}>
            <Link href={`/blog/ko/${current.slug}`} prefetch={false}>
              <Exposure key={current.slug} src={current.src} title={current.title} live={live} />
            </Link>
            <button
              className={styles.play}
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              onClick={() => setAutoplay(!playing)}
            >
              <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d={playing ? "M3 2h3v12H3z M10 2h3v12h-3z" : "M3 1l11 7-11 7z"} />
              </svg>
            </button>
            <div className={styles.mode}>
              <button aria-pressed={live} onClick={() => setLive(true)}>
                Live
              </button>
              <button aria-pressed={!live} onClick={() => setLive(false)}>
                Original
              </button>
            </div>
          </div>
          <div className={styles.controls}>
            <Link href={`/blog/ko/${current.slug}`} prefetch={false} aria-live={playing ? "off" : "polite"}>
              {current.title} ↗
              <span>{current.date}</span>
            </Link>
            <button
              aria-label="Previous experiment"
              onClick={() =>
                setIndex((index + count - 1) % count)
              }
            >
              ←
            </button>
            <span>
              {number(index + 1)} / {number(count)}
            </span>
            <button
              aria-label="Next experiment"
              onClick={() => setIndex((index + 1) % count)}
            >
              →
            </button>
          </div>
        </div>}
      </section>
      <section id="works">
        <div className={styles.heading}>
          <h2>Works</h2>
          <button aria-pressed={grid} onClick={() => setGrid(true)}>
            Grid
          </button>
          <button aria-pressed={!grid} onClick={() => setGrid(false)}>
            Index
          </button>
        </div>
        {grid ? (
          <div className={styles.grid}>
            {[...pieces]
              .sort((a, b) => b.year - a.year)
              .map((piece) => (
                <button key={piece.id} onClick={() => open(piece)}>
                  <Image
                    width={900}
                    height={600}
                    src={`/works/${piece.id}.webp`}
                    alt=""
                  />
                  <strong>{piece.title} ↗</strong>
                  <span>
                    {piece.role} · {piece.year}
                  </span>
                  <span>{piece.tools ?? piece.medium}</span>
                </button>
              ))}
          </div>
        ) : (
          children
        )}
      </section>
      <dialog ref={dialog} aria-labelledby="work-title">
        <button aria-label="Close" onClick={() => dialog.current?.close()}>
          ×
        </button>
        <Image
          width={1000}
          height={660}
          src={`/works/${selected.id}.webp`}
          alt={selected.title}
        />
        <div>
          <h2 id="work-title">{selected.title}</h2>
          <strong>
            {selected.year} · {selected.medium} · {selected.role}
          </strong>
          <p>{selected.detail}</p>
          <span>{selected.tools}</span>
        </div>
      </dialog>
    </>
  );
}
