"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

const batchSize = 32;
const lastListKey = "blog:last-list";
const historyEvent = "blog:list-history";

function subscribe(listener: () => void) {
  window.addEventListener(historyEvent, listener);
  return () => window.removeEventListener(historyEvent, listener);
}

function lastList() {
  return sessionStorage.getItem(lastListKey);
}

export function useListHistory(path: string) {
  const countKey = `blog:count:${path}`;
  const count = useSyncExternalStore(
    subscribe,
    () => lastList() === path ? Number(sessionStorage.getItem(countKey)) || batchSize : batchSize,
    () => batchSize,
  );

  useEffect(() => {
    if (lastList() === path) return;
    sessionStorage.removeItem(countKey);
    sessionStorage.setItem(lastListKey, path);
  }, [path, countKey]);

  function showMore() {
    sessionStorage.setItem(countKey, String(count + batchSize));
    window.dispatchEvent(new Event(historyEvent));
  }

  return { count, showMore };
}

export function BackToBlog() {
  const href = useSyncExternalStore(
    subscribe,
    () => {
      const path = lastList();
      return path && /^\/blog\/tag\/[^/]+$/.test(path) ? path : "/blog";
    },
    () => "/blog",
  );

  return <Link href={href} className="bf-back">← Blog</Link>;
}
