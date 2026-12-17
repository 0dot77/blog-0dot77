import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import remarkMark from "./remark-mark";
import remarkLinkCard from "./remark-link-card";
import { visit } from "unist-util-visit";
import type { Root } from "hast";

const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "mark"],
  attributes: {
    ...defaultSchema.attributes,
    a: [...(defaultSchema.attributes?.a ?? []), "className", "target", "rel"],
    img: [...(defaultSchema.attributes?.img ?? []), "className"],
    span: [...(defaultSchema.attributes?.span ?? []), "className"],
  },
};

export type Lang = "ko" | "en";

function blogDir(lang: Lang = "ko") {
  return path.join(process.cwd(), "content/blog", lang);
}

export interface PostMeta {
  slug: string;
  lang: Lang;
  title: string;
  date: string;
  description: string;
  thumbnail?: string;
}

export interface Post extends PostMeta {
  content: string; // raw markdown
  html: string;    // rendered HTML
}

export function getAllPosts(lang: Lang = "ko"): PostMeta[] {
  const dir = blogDir(lang);
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));

  const posts = files.map((filename) => {
    const slug = filename.replace(/\.md$/, "");
    const raw = fs.readFileSync(path.join(dir, filename), "utf-8");
    const { data } = matter(raw);

    return {
      slug,
      lang,
      title: data.title ?? slug,
      date: data.date ?? "",
      description: data.description ?? "",
      thumbnail: data.thumbnail,
    };
  });

  return posts.sort((a, b) => (a.date > b.date ? -1 : 1));
}

export function buildMarkdown(frontmatter: { title: string; date: string; description: string }, content: string): string {
  const escape = (s: string) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return `---\ntitle: "${escape(frontmatter.title)}"\ndate: "${escape(frontmatter.date)}"\ndescription: "${escape(frontmatter.description)}"\n---\n\n${content}`;
}

export async function renderPostBody(content: string, imageBase?: string): Promise<string> {
  const result = await unified()
    .use(remarkParse)
    .use(remarkMark)
    .use(remarkLinkCard)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(() => (tree: Root) => {
      if (!imageBase) return;
      visit(tree, "element", ({ tagName, properties }) => {
        const src = properties.src;
        if (tagName === "img" && typeof src === "string" && src && !/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(src)) {
          properties.src = `${imageBase}/${src}`;
        }
      });
    })
    .use(rehypeSanitize, sanitizeSchema)
    .use(rehypeStringify)
    .process(content);

  return String(result);
}

export async function getPostBySlug(slug: string, lang: Lang = "ko"): Promise<Post | null> {
  const filePath = path.join(blogDir(lang), `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);

  return {
    slug,
    lang,
    title: data.title ?? slug,
    date: data.date ?? "",
    description: data.description ?? "",
    thumbnail: data.thumbnail,
    content,
    html: await renderPostBody(content),
  };
}
