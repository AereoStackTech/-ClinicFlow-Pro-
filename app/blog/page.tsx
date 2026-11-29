import React from 'react';
import { getAllBlogPosts } from '@/lib/mdx';
import { BlogListClient } from '@/components/blog-list-client';

export default function BlogIndexPage() {
  const posts = getAllBlogPosts();
  return <BlogListClient posts={posts} />;
}
