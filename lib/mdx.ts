import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import type { BlogPostMeta, TocHeading } from './types';

const BLOG_DIR = path.resolve(process.cwd(), 'content', 'blog');

function estimateReadingMinutes(content: string): number {
  const words = content
    .replace(/[#*`>_[\]()-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 180));
}

export function extractHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const lines = markdown.split('\n');
  for (const line of lines) {
    const match = /^(#{2,3})\s+(.+?)(?:\s+\{#([a-zA-Z0-9_-]+)\})?\s*$/.exec(line.trim());
    if (match) {
      const level = match[1].length;
      const rawText = match[2].trim();
      const explicitId = match[3];
      const fallbackId = rawText
        .toLowerCase()
        .replace(/[^\w\u0600-\u06FF\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
      headings.push({
        id: explicitId || fallbackId || `section-${headings.length + 1}`,
        text: rawText,
        level,
      });
    }
  }
  return headings;
}

export function stripHeadingAnchors(markdown: string): string {
  return markdown.replace(/^(#{2,3}\s+.+?)\s+\{#[a-zA-Z0-9_-]+\}\s*$/gm, '$1');
}

export function getAllBlogPosts(): BlogPostMeta[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.mdx') || f.endsWith('.md'));

  const posts: BlogPostMeta[] = files.map((file) => {
    const resolved = path.resolve(BLOG_DIR, file);
    if (!resolved.startsWith(BLOG_DIR + path.sep)) {
      throw new Error('Invalid blog path');
    }
    const raw = fs.readFileSync(resolved, 'utf8');
    const { data, content } = matter(raw);
    const slug = String(data.slug || file.replace(/\.mdx?$/, ''));

    return {
      slug,
      titleAr: String(data.titleAr || ''),
      titleEn: String(data.titleEn || ''),
      excerptAr: String(data.excerptAr || ''),
      excerptEn: String(data.excerptEn || ''),
      categoryAr: String(data.categoryAr || ''),
      categoryEn: String(data.categoryEn || ''),
      categorySlug: String(data.categorySlug || 'general'),
      authorAr: String(data.authorAr || ''),
      authorEn: String(data.authorEn || ''),
      authorRoleAr: String(data.authorRoleAr || ''),
      authorRoleEn: String(data.authorRoleEn || ''),
      publishedAt: String(data.publishedAt || '2026-11-01'),
      coverImage: String(data.coverImage || '/images/blog-digital-health.jpg'),
      readingTimeMin: estimateReadingMinutes(content),
    };
  });

  return posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getBlogPostBySlug(
  slug: string
): { meta: BlogPostMeta; content: string; headings: TocHeading[] } | null {
  if (!/^[a-z0-9-]+$/i.test(slug)) return null;
  const candidate = path.resolve(BLOG_DIR, `${slug}.mdx`);
  if (!candidate.startsWith(BLOG_DIR + path.sep)) {
    return null;
  }
  if (!fs.existsSync(candidate)) {
    return null;
  }

  const raw = fs.readFileSync(candidate, 'utf8');
  const { data, content } = matter(raw);
  const headings = extractHeadings(content);

  return {
    meta: {
      slug,
      titleAr: String(data.titleAr || ''),
      titleEn: String(data.titleEn || ''),
      excerptAr: String(data.excerptAr || ''),
      excerptEn: String(data.excerptEn || ''),
      categoryAr: String(data.categoryAr || ''),
      categoryEn: String(data.categoryEn || ''),
      categorySlug: String(data.categorySlug || 'general'),
      authorAr: String(data.authorAr || ''),
      authorEn: String(data.authorEn || ''),
      authorRoleAr: String(data.authorRoleAr || ''),
      authorRoleEn: String(data.authorRoleEn || ''),
      publishedAt: String(data.publishedAt || '2026-11-01'),
      coverImage: String(data.coverImage || '/images/blog-digital-health.jpg'),
      readingTimeMin: estimateReadingMinutes(content),
    },
    content: stripHeadingAnchors(content),
    headings,
  };
}
