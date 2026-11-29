import React from 'react';
import { notFound } from 'next/navigation';
import { getBlogPostBySlug } from '@/lib/mdx';
import { BlogArticleClient } from '@/components/blog-article-client';

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getBlogPostBySlug(slug);
  if (!article) {
    notFound();
  }

  return (
    <BlogArticleClient
      meta={article.meta}
      content={article.content}
      headings={article.headings}
    />
  );
}
