'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { useApp } from './providers';
import type { BlogPostMeta } from '@/lib/types';

export function BlogListClient({ posts }: { posts: BlogPostMeta[] }) {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const [category, setCategory] = useState<string>('all');

  const categories = useMemo(() => {
    const map = new Map<string, { slug: string; ar: string; en: string }>();
    for (const post of posts) {
      map.set(post.categorySlug, {
        slug: post.categorySlug,
        ar: post.categoryAr,
        en: post.categoryEn,
      });
    }
    return Array.from(map.values());
  }, [posts]);

  const visiblePosts = useMemo(() => {
    if (category === 'all') return posts;
    return posts.filter((p) => p.categorySlug === category);
  }, [posts, category]);

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {isAr ? 'المدونة الطبية وإدارة العيادات' : 'Medical Operations Blog'}
              </h1>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
                {isAr
                  ? 'مقالات MDX تقنية وتشغيلية حول تجربة المريض، منع تضارب المواعيد، وحوكمة الصلاحيات في المراكز الصحية.'
                  : 'MDX editorial guides covering conflict-free scheduling, QR front-desk workflows, and multi-role clinic security.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 p-1.5 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`h-9 rounded-lg px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  category === 'all'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {isAr ? 'الكل' : 'All'}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setCategory(cat.slug)}
                  className={`h-9 rounded-lg px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    category === cat.slug
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {isAr ? cat.ar : cat.en}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {visiblePosts.map((post) => (
              <article
                key={post.slug}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
              >
                <Link href={`/blog/${post.slug}`} prefetch={true} className="relative h-48 w-full block overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <Image
                    src={post.coverImage}
                    alt={isAr ? post.titleAr : post.titleEn}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-sky-700 dark:text-sky-400">
                        {isAr ? post.categoryAr : post.categoryEn}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{post.publishedAt}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {post.readingTimeMin} {isAr ? 'دقائق قراءة' : 'min read'}
                      </span>
                    </div>

                    <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                      <Link href={`/blog/${post.slug}`} prefetch={true}>
                        {isAr ? post.titleAr : post.titleEn}
                      </Link>
                    </h2>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {isAr ? post.excerptAr : post.excerptEn}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4 text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {isAr ? post.authorAr : post.authorEn}
                    </span>
                    <Link
                      href={`/blog/${post.slug}`}
                      prefetch={true}
                      className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      <span>{isAr ? 'اقرأ المقال' : 'Read Article'}</span>
                      <ArrowIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
