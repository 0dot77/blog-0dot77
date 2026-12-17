import "server-only";

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import { publicWorks, type Work } from "@/data/works";
import { renderPostBody, type Lang } from "./blog";

export const blogLanguages: Lang[] = ["ko", "en"];

export type Filter = { key: string; label: string };

const daily: Filter = { key: "daily-immersive", label: "Daily Immersive" };
const sprint: Filter = { key: "sprint", label: "Sprint" };
const writing: Filter = { key: "writing", label: "Writing" };

export type BlogMedia =
  | { type: "image"; src: string; alt?: string }
  | { type: "video"; src: string; poster?: string }
  | { type: "youtube"; id: string; src: string; poster?: string };

export type BlogEntry = {
  slug: string;
  lang: Lang;
  kind: "demo" | "essay";
  title: string;
  date: string;
  publishedTime: string;
  description: string;
  tags: Filter[];
  series?: Filter;
  media: BlogMedia[];
  work?: Work;
};

type SourceEntry = { entry: BlogEntry; body: string; imageBase?: string };

const videoPattern = /\.(?:mp4|webm|mov)(?:[?#]|$)/i;
const imagePattern = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;

function youtubeId(src: string) {
  const url = URL.canParse(src) ? new URL(src) : undefined;
  if (!url || !["https:", "http:"].includes(url.protocol)) return;
  const host = url.hostname.replace(/^www\./, "");
  const [, route, id] = url.pathname.split("/");
  let candidate: string | null | undefined;
  if (host === "youtu.be") candidate = route;
  if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)) {
    if (route === "watch") candidate = url.searchParams.get("v");
    if (["embed", "shorts", "live"].includes(route)) candidate = id;
  }
  if (candidate && /^[\w-]{11}$/.test(candidate)) return candidate;
}

function parseMedia(items: (string | { src: string; poster?: string })[] = []): BlogMedia[] {
  return items.map((item) => {
    const { src, poster } = typeof item === "string" ? { src: item, poster: undefined } : item;
    const id = youtubeId(src);
    if (id) return { type: "youtube", id, src: `https://www.youtube.com/watch?v=${id}`, poster };
    if (videoPattern.test(src)) return { type: "video", src, poster };
    return { type: "image", src };
  });
}

function restoredMedia(folder: string, imageBase: string, name: string, alt: string, body: string): BlogMedia[] {
  const covers = fs.readdirSync(folder).filter((file) => imagePattern.test(file)).sort();
  const cover = name ? [name, `${name}.jpeg`].find((file) => covers.includes(file)) : covers[0];
  if (!cover) throw new Error(`Missing cover in ${imageBase}`);

  const src = `${imageBase}/${encodeURIComponent(cover)}`;
  const id = body.match(/https:\/\/youtu\.be\/([\w-]{11})(?![\w-])/)?.[1];
  if (id) return [{ type: "youtube", id, src: `https://www.youtube.com/watch?v=${id}`, poster: src }];
  return [{ type: "image", src, alt }];
}

function readEntry(root: string, lang: Lang, slug: string, legacy?: "daily" | "sprint"): SourceEntry {
  const file = legacy ? path.join(root, legacy, slug, "index.md") : path.join(root, "blog", lang, `${slug}.md`);
  const { data, content: body } = matter(fs.readFileSync(file, "utf8"));
  const imageBase = legacy ? `/blog/${legacy}/${slug}` : undefined;
  const media = imageBase
    ? restoredMedia(path.join(process.cwd(), "public", imageBase), imageBase, data.cover?.image ?? "", data.cover?.alt ?? "", body)
    : parseMedia(data.media);
  const tags = ((data.tags as string[] | undefined) ?? [])
    .map((label) => ({ key: label.toLowerCase(), label }))
    .filter(({ key }) => key !== "dailyimmersive");
  const series = legacy === "daily" || data.series === daily.label ? daily :
    legacy === "sprint" || data.series === "작심삼일" || data.series === sprint.label ? sprint : undefined;
  const href = `/blog/${lang}/${slug}`;
  const work = data.work != null
    ? publicWorks.find((work) => work.slug === data.work)
    : publicWorks.find((work) => work.links?.some((link) => link.href === href));
  const iso = new Date(data.date).toISOString();

  return {
    body,
    imageBase,
    entry: {
      slug, lang, media, tags, series, work,
      kind: media.length ? "demo" : "essay",
      title: data.title ?? slug,
      date: iso.slice(0, 10),
      publishedTime: typeof data.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.date) ? data.date : iso,
      description: data.description ?? data.summary ?? "",
    },
  };
}

const getFeed = cache((lang: Lang) => {
  const root = path.join(process.cwd(), "content");
  const essays = path.join(root, "blog", lang);
  const sources = fs.existsSync(essays)
    ? fs.readdirSync(essays).filter((file) => file.endsWith(".md"))
        .map((file) => readEntry(root, lang, file.slice(0, -3)))
    : [];

  if (lang === "ko") {
    for (const legacy of ["daily", "sprint"] as const) {
      for (const folder of fs.readdirSync(path.join(root, legacy), { withFileTypes: true })) {
        if (folder.isDirectory() && fs.existsSync(path.join(root, legacy, folder.name, "index.md"))) {
          sources.push(readEntry(root, lang, folder.name, legacy));
        }
      }
    }
  }

  sources.sort(({ entry: a }, { entry: b }) => Date.parse(b.publishedTime) - Date.parse(a.publishedTime) ||
    (a.slug === b.slug ? 0 : a.slug < b.slug ? 1 : -1));

  const byKey = new Map<string, Map<string, number>>();
  for (const { entry: { tags } } of sources) {
    for (const { key, label } of tags) {
      const spellings = byKey.get(key) ?? new Map<string, number>();
      spellings.set(label, (spellings.get(label) ?? 0) + 1);
      byKey.set(key, spellings);
    }
  }

  const byFrequency = [...byKey].map(([key, spellings]) => ({
    key,
    label: [...spellings].sort((a, b) => b[1] - a[1])[0][0],
    count: [...spellings.values()].reduce((total, count) => total + count, 0),
  })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key, "en"));
  const labels = new Map(byFrequency.map(({ key, label }) => [key, label]));
  const tech = byFrequency.map(({ key, label }) => ({ key, label }));
  const filters = [...tech.slice(0, 8), daily, sprint, writing, ...tech.slice(8)];
  const entries = sources.map(({ entry }) => ({
    ...entry,
    tags: [...new Set(entry.tags.map(({ key }) => key))].map((key) => ({ key, label: labels.get(key)! })),
  }));

  return { entries, sources, filters };
});

export function getBlogEntries(lang: Lang) {
  return getFeed(lang).entries;
}

export function getBlogFilters(lang: Lang) {
  return getFeed(lang).filters;
}

export function entryFilters(entry: BlogEntry) {
  return [
    ...(entry.series ? [entry.series] : []),
    ...entry.tags,
    ...(entry.kind === "essay" ? [writing] : []),
  ];
}

export async function getBlogEntry(lang: Lang, slug: string) {
  const { entries, sources } = getFeed(lang);
  const index = entries.findIndex((entry) => entry.slug === slug);
  if (index === -1) return null;

  const { body, imageBase } = sources[index];
  return {
    entry: entries[index],
    previous: entries[index - 1],
    next: entries[index + 1],
    html: await renderPostBody(body, imageBase),
  };
}
