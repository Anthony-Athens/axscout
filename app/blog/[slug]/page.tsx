import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import MarkdownArticle from "@/components/blog/MarkdownArticle";
import JsonLd from "@/components/seo/JsonLd";
import Badge from "@/components/ui/Badge";
import { getPublishedPostBySlug } from "@/lib/blog";
import { blogPostDescription } from "@/lib/blog-seo";
import { absoluteUrl } from "@/lib/metadata";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

function formatDate(value: string | null) {
  if (!value) {
    return "Publication date pending";
  }
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
  }).format(new Date(value));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }
  const description = blogPostDescription(post);
  const url = absoluteUrl(`/blog/${post.slug}`);

  return {
    title: post.title,
    description,
    keywords: post.tags ?? undefined,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description,
      siteName: "AXScout",
      type: "article",
      url,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: post.author_name ? [post.author_name] : undefined,
      tags: post.tags ?? undefined,
      images: post.cover_image_url ? [post.cover_image_url] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: post.cover_image_url ? [post.cover_image_url] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) {
    notFound();
  }
  const description = blogPostDescription(post);
  const url = absoluteUrl(`/blog/${post.slug}`);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description,
    url,
    mainEntityOfPage: url,
    image: post.cover_image_url || undefined,
    datePublished: post.published_at || undefined,
    dateModified: post.updated_at,
    author: {
      "@type": post.author_name ? "Person" : "Organization",
      name: post.author_name ?? "AXScout",
    },
    publisher: {
      "@type": "Organization",
      name: "AXScout",
      url: absoluteUrl("/"),
    },
    keywords: post.tags?.length ? post.tags.join(", ") : undefined,
    inLanguage: "en-US",
  };

  return (
    <article className="mx-auto max-w-4xl">
      <JsonLd data={structuredData} />
      <Link
        href="/blog"
        className="inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-accent transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span aria-hidden="true">←</span> All articles
      </Link>

      {post.cover_image_url ? (
        <div className="relative mt-6 overflow-hidden rounded-card border border-border">
          {/* Blog images are author-provided remote URLs from arbitrary hosts. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.cover_image_url}
            alt={`${post.title} cover`}
            className="aspect-[16/9] w-full object-cover sm:aspect-[21/9]"
          />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-bg via-bg/50 to-transparent" />
        </div>
      ) : null}

      <header className={`relative mx-auto max-w-[70ch] border-b border-border pb-8 ${post.cover_image_url ? "-mt-16 sm:-mt-24" : "mt-8"}`}>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">AXScout Analysis</p>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-fg sm:text-4xl md:text-5xl">
          {post.title}
        </h1>
        {post.subtitle ? (
          <p className="mt-4 text-lg leading-8 text-fg-muted sm:text-xl">{post.subtitle}</p>
        ) : null}
        <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm text-fg-subtle">
          <span>By {post.author_name ?? "AXScout"}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
        </div>
        {post.tags?.length ? (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Badge tone="accent">{tag}</Badge>
              </li>
            ))}
          </ul>
        ) : null}
      </header>

      <div className="mx-auto max-w-[70ch] pb-12 pt-4">
        <MarkdownArticle content={post.content} />
      </div>
    </article>
  );
}
