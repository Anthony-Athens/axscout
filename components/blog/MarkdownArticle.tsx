/* eslint-disable @next/next/no-img-element */

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function MarkdownArticle({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => (
          <h2 className="mt-12 text-3xl font-bold tracking-tight text-fg first:mt-0">
            {children}
          </h2>
        ),
        h2: ({ children }) => (
          <h2 className="mt-12 text-2xl font-bold tracking-tight text-fg">
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3 className="mt-8 text-xl font-semibold text-fg">
            {children}
          </h3>
        ),
        p: ({ children }) => (
          <p className="mt-5 text-base leading-8 text-fg-muted sm:text-[1.0625rem]">{children}</p>
        ),
        h4: ({ children }) => (
          <h4 className="mt-6 text-base font-semibold text-fg">{children}</h4>
        ),
        a: ({ href, children }) => {
          const external = href?.startsWith("http");
          return (
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
              className="font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:text-fg hover:decoration-accent"
            >
              {children}
            </a>
          );
        },
        strong: ({ children }) => (
          <strong className="font-semibold text-fg">{children}</strong>
        ),
        em: ({ children }) => <em className="text-fg-muted">{children}</em>,
        ul: ({ children }) => (
          <ul className="mt-5 list-disc space-y-2 pl-6 text-fg-muted marker:text-accent">
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol className="mt-5 list-decimal space-y-2 pl-6 text-fg-muted marker:text-fg-subtle">
            {children}
          </ol>
        ),
        li: ({ children }) => <li className="pl-1 leading-7">{children}</li>,
        blockquote: ({ children }) => (
          <blockquote className="mt-6 rounded-r-lg border-l-4 border-accent/60 bg-accent/5 px-5 py-3 text-fg-muted">
            {children}
          </blockquote>
        ),
        pre: ({ children }) => (
          <pre className="code-block mt-6 overflow-x-auto rounded-lg border border-border bg-bg font-mono text-[13px] leading-6 text-fg shadow-card">
            {children}
          </pre>
        ),
        code: ({ children, className }) => {
          const language = /language-([\w-]+)/.exec(className ?? "")?.[1];
          if (className) {
            // Fenced block: a header strip with the language, then the code.
            return (
              <code className={`${className} block`} data-language={language}>
                {children}
              </code>
            );
          }
          return (
            <code className="rounded bg-surface-raised px-1.5 py-0.5 font-mono text-[0.875em] text-highlight ring-1 ring-inset ring-border">
              {children}
            </code>
          );
        },
        img: ({ src, alt }) => (
          <img
            src={src}
            alt={alt ?? "Article visual"}
            loading="lazy"
            className="mt-8 max-h-[620px] w-full rounded-lg border border-border bg-surface object-contain"
          />
        ),
        hr: () => <hr className="my-10 border-border" />,
        table: ({ children }) => (
          <div className="mt-6 overflow-x-auto rounded-lg border border-border">
            <table className="min-w-full border-collapse text-left text-sm">
              {children}
            </table>
          </div>
        ),
        th: ({ children }) => (
          <th className="border-b border-border-strong bg-surface-raised px-4 py-3 font-semibold text-fg">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="border-b border-border px-4 py-3 tabular-nums text-fg-muted">
            {children}
          </td>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
