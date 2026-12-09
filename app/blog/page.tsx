import Link from "next/link";

import AxMark from "@/components/brand/AxMark";
import PageHeader from "@/components/layout/PageHeader";
import Badge from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { getPublishedPosts } from "@/lib/blog";
import { createPageMetadata } from "@/lib/metadata";
import { createClient } from "@/lib/supabase/server";

export const metadata = createPageMetadata({
  title: "Blog",
  description:
    "Read AXScout updates, MLB analytics articles, scouting report examples, prediction notes, and baseball intelligence product updates.",
  path: "/blog",
});

function formatDate(value: string | null) {
  if (!value) {
    return "Publication date pending";
  }
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export default async function BlogPage() {
  const supabase = await createClient();
  const [{ data: { user } }, posts] = await Promise.all([
    supabase.auth.getUser(),
    getPublishedPosts(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <PageHeader
          label="AXScout Analysis"
          title="Blog"
          description="Baseball analysis, Statcast research, scouting ideas, and a closer look at the data powering AXScout."
        />
        {user ? (
          <ButtonLink href="/blog/admin" variant="secondary" size="sm">
            Manage Posts
          </ButtonLink>
        ) : null}
      </div>

      {posts.length ? (
        <section
          aria-label="Published articles"
          className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
          {posts.map((post) => (
            <article
              key={post.id}
              className="group relative flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card transition-colors duration-150 hover:border-accent/50"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-surface-raised">
                {post.cover_image_url ? (
                  // Blog images are author-provided remote URLs from arbitrary hosts.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.cover_image_url}
                    alt=""
                    className="h-full w-full object-cover opacity-90 transition-opacity duration-150 group-hover:opacity-100"
                    loading="lazy"
                  />
                ) : (
                  <div aria-hidden="true" className="flex h-full items-center justify-center bg-linear-to-br from-accent/15 to-highlight/5">
                    <AxMark className="h-16 w-16 opacity-40" />
                  </div>
                )}
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-surface to-transparent" />
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-fg-subtle">
                  <time dateTime={post.published_at ?? undefined}>
                    {formatDate(post.published_at)}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span>{post.author_name ?? "AXScout"}</span>
                </div>
                <h2 className="mt-2 text-xl font-bold leading-snug text-fg">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="transition-colors after:absolute after:inset-0 after:rounded-card hover:text-accent focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent"
                  >
                    {post.title}
                  </Link>
                </h2>
                {post.subtitle || post.excerpt ? (
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-fg-muted">
                    {post.subtitle ?? post.excerpt}
                  </p>
                ) : null}
                {post.tags?.length ? (
                  <ul className="mt-auto flex flex-wrap gap-1.5 pt-5" aria-label="Tags">
                    {post.tags.map((tag) => (
                      <li key={tag}>
                        <Badge tone="accent">{tag}</Badge>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <EmptyState
          icon="file"
          title="Articles are coming soon."
          description="AXScout analysis and research will appear here as it is published."
          action={{ label: "Explore predictions", href: "/predictions" }}
        />
      )}
    </div>
  );
}
