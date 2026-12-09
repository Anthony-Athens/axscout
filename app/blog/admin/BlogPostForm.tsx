"use client";

import { useActionState } from "react";

import type { BlogFormState, BlogPost } from "@/lib/blog-types";
import { createBlogPost, updateBlogPost } from "./actions";

type BlogPostFormProps = {
  post?: BlogPost;
};

type BlogAction = (
  previousState: BlogFormState,
  formData: FormData
) => Promise<BlogFormState>;

const fieldClass =
  "w-full rounded-lg border border-border-strong bg-surface-raised px-4 py-3 text-fg outline-none placeholder:text-fg-subtle focus:border-accent focus:ring-2 focus:ring-accent/30";

export default function BlogPostForm({ post }: BlogPostFormProps) {
  const action: BlogAction = post
    ? updateBlogPost.bind(null, post.id)
    : createBlogPost;
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <label
            htmlFor="title"
            className="mb-2 block text-sm font-medium text-fg-muted"
          >
            Title
          </label>
          <input
            id="title"
            name="title"
            defaultValue={post?.title ?? ""}
            required
            maxLength={160}
            className={fieldClass}
          />
          {state.fieldErrors?.title ? (
            <p className="mt-2 text-sm text-negative">
              {state.fieldErrors.title}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="slug"
            className="mb-2 block text-sm font-medium text-fg-muted"
          >
            Slug
          </label>
          <input
            id="slug"
            name="slug"
            defaultValue={post?.slug ?? ""}
            maxLength={180}
            placeholder="Generated from title when blank"
            className={fieldClass}
          />
          {state.fieldErrors?.slug ? (
            <p className="mt-2 text-sm text-negative">
              {state.fieldErrors.slug}
            </p>
          ) : (
            <p className="mt-2 text-xs text-fg-subtle">
              Lowercase letters, numbers, and hyphens only.
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="subtitle"
          className="mb-2 block text-sm font-medium text-fg-muted"
        >
          Subtitle
        </label>
        <input
          id="subtitle"
          name="subtitle"
          defaultValue={post?.subtitle ?? ""}
          className={fieldClass}
        />
      </div>

      <div>
        <label
          htmlFor="excerpt"
          className="mb-2 block text-sm font-medium text-fg-muted"
        >
          Excerpt
        </label>
        <textarea
          id="excerpt"
          name="excerpt"
          defaultValue={post?.excerpt ?? ""}
          rows={3}
          className={fieldClass}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <label
            htmlFor="coverImageUrl"
            className="mb-2 block text-sm font-medium text-fg-muted"
          >
            Cover Image URL
          </label>
          <input
            id="coverImageUrl"
            name="coverImageUrl"
            type="url"
            defaultValue={post?.cover_image_url ?? ""}
            placeholder="https://example.com/image.jpg"
            className={fieldClass}
          />
          {state.fieldErrors?.coverImageUrl ? (
            <p className="mt-2 text-sm text-negative">
              {state.fieldErrors.coverImageUrl}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="tags"
            className="mb-2 block text-sm font-medium text-fg-muted"
          >
            Tags
          </label>
          <input
            id="tags"
            name="tags"
            defaultValue={post?.tags?.join(", ") ?? ""}
            placeholder="Statcast, Team Trends, Scouting"
            className={fieldClass}
          />
          <p className="mt-2 text-xs text-fg-subtle">
            Separate tags with commas.
          </p>
        </div>
      </div>

      <div>
        <label
          htmlFor="content"
          className="mb-2 block text-sm font-medium text-fg-muted"
        >
          Article Content (Markdown)
        </label>
        <textarea
          id="content"
          name="content"
          defaultValue={post?.content ?? ""}
          rows={24}
          required
          className={`${fieldClass} font-mono text-sm leading-6`}
        />
        <p className="mt-2 text-sm leading-6 text-fg-muted">
          Add visual aids by pasting image URLs into the content using Markdown
          syntax: ![description](https://image-url.com/chart.png).
        </p>
        {state.fieldErrors?.content ? (
          <p className="mt-2 text-sm text-negative">
            {state.fieldErrors.content}
          </p>
        ) : null}
      </div>

      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-negative/30 bg-negative/10 px-4 py-3 text-sm text-negative"
        >
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3 border-t border-border pt-6">
        <button
          type="submit"
          name="intent"
          value="draft"
          disabled={pending}
          className="rounded-lg border border-border-strong bg-surface px-5 py-3 font-semibold text-fg transition-colors hover:bg-surface-raised disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save Draft"}
        </button>
        <button
          type="submit"
          name="intent"
          value="publish"
          disabled={pending}
          className="rounded-lg bg-accent-strong px-5 py-3 font-semibold text-white transition-colors hover:bg-accent-strong-hover disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Saving..." : "Publish"}
        </button>
      </div>
    </form>
  );
}
