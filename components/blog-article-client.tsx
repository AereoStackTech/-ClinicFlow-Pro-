'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ArrowRight, List } from 'lucide-react';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { useApp } from './providers';
import type { BlogPostMeta, TocHeading } from '@/lib/types';

export function BlogArticleClient({
  meta,
  content,
  headings,
}: {
  meta: BlogPostMeta;
  content: string;
  headings: TocHeading[];
}) {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  const headingIdLookup = new Map<string, string>();
  headings.forEach((h) => {
    headingIdLookup.set(h.text.trim(), h.id);
  });

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/blog"
            prefetch={true}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 dark:text-sky-400 hover:underline"
          >
            <BackArrow className="h-4 w-4" aria-hidden="true" />
            <span>{isAr ? 'العودة إلى المدونة الطبية' : 'Back to Medical Blog'}</span>
          </Link>

          <div className="mt-6 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-sky-700 dark:text-sky-400">
                {isAr ? meta.categoryAr : meta.categoryEn}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{meta.publishedAt}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {meta.readingTimeMin} {isAr ? 'دقائق قراءة' : 'min read'}
              </span>
            </div>

            <h1
              className="mt-3 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {isAr ? meta.titleAr : meta.titleEn}
            </h1>

            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {isAr ? meta.authorAr : meta.authorEn}
              </span>{' '}
              — {isAr ? meta.authorRoleAr : meta.authorRoleEn}
            </p>
          </div>

          <div className="mt-8 relative h-64 sm:h-88 w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
            <Image
              src={meta.coverImage}
              alt={isAr ? meta.titleAr : meta.titleEn}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1100px"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            {/* Auto-Generated Table of Contents Sidebar */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <List className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <span>{isAr ? 'فهرس المحتويات' : 'Table of Contents'}</span>
              </div>
              <nav aria-label="Article table of contents" className="mt-4 space-y-2">
                {headings.map((heading) => (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    className={`block text-sm text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors leading-snug ${
                      heading.level === 3 ? 'ps-4 text-xs' : ''
                    }`}
                  >
                    {heading.text}
                  </a>
                ))}
              </nav>
            </aside>

            {/* MDX Rendered Prose */}
            <article className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10">
              <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:scroll-mt-24 prose-headings:font-bold prose-p:leading-relaxed prose-a:text-sky-600 dark:prose-a:text-sky-400">
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h2: ({ children }) => {
                      const text = String(children).trim();
                      const id = headingIdLookup.get(text) || undefined;
                      return (
                        <h2 id={id} className="text-xl sm:text-2xl font-bold mt-8 mb-3 text-slate-900 dark:text-slate-100">
                          {children}
                        </h2>
                      );
                    },
                    h3: ({ children }) => {
                      const text = String(children).trim();
                      const id = headingIdLookup.get(text) || undefined;
                      return (
                        <h3 id={id} className="text-lg font-semibold mt-6 mb-2 text-slate-900 dark:text-slate-100">
                          {children}
                        </h3>
                      );
                    },
                  }}
                >
                  {content}
                </Markdown>
              </div>
            </article>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
