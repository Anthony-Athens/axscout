"use client";

import { useState } from "react";

import {
  buildScoutingReport,
  type GeneratedScoutingReport,
  type ReportBlock,
  type ScoutingReportData,
} from "@/lib/scouting-report-export";

function ReportBlockPreview({ block }: { block: ReportBlock }) {
  if (block.type === "paragraph") {
    return <p className="text-sm leading-6 text-fg-muted">{block.text}</p>;
  }

  if (block.type === "list") {
    return (
      <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-fg-muted">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="bg-surface-raised text-fg-subtle">
          <tr>
            {block.headers.map((header) => (
              <th key={header} className="whitespace-nowrap px-3 py-2 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {block.rows.map((row, rowIndex) => (
            <tr key={`${row.join("-")}-${rowIndex}`}>
              {row.map((cell, cellIndex) => (
                <td
                  key={`${cell}-${cellIndex}`}
                  className="whitespace-nowrap px-3 py-2 tabular-nums text-fg-muted"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ExportableScoutingReport({
  data,
}: {
  data: ScoutingReportData;
}) {
  const [report, setReport] = useState<GeneratedScoutingReport | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  function generateReport() {
    setReport(buildScoutingReport(data, new Date()));
    setCopyStatus(null);
  }

  function fallbackCopy(content: string) {
    const textArea = document.createElement("textarea");
    textArea.value = content;
    textArea.setAttribute("readonly", "");
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textArea);

    if (!copied) {
      throw new Error("Clipboard copy was rejected.");
    }
  }

  async function copyReport(
    label: string,
    content: string | undefined
  ) {
    if (!content) {
      return;
    }

    try {
      try {
        await navigator.clipboard.writeText(content);
      } catch {
        fallbackCopy(content);
      }
      setCopyStatus(`${label} copied.`);
    } catch {
      setCopyStatus(`Unable to copy ${label.toLowerCase()}.`);
    }
  }

  return (
    <section className="mt-8" aria-labelledby="export-report-heading">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="export-report-heading"
              className="text-xl font-semibold text-fg"
            >
              Exportable Scouting Report
            </h2>
            <span className="rounded-full bg-accent/10 px-2 py-1 text-xs font-semibold text-accent ring-1 ring-inset ring-accent/30">
              Beta
            </span>
          </div>
          <p className="mt-1 text-sm text-fg-muted">
            Deterministic matchup analysis generated from the data above.
          </p>
        </div>
        <button
          type="button"
          onClick={generateReport}
          className="rounded-lg bg-accent-strong px-5 py-3 font-semibold text-white transition-colors hover:bg-accent-strong-hover"
        >
          Generate Report
        </button>
      </div>

      {report && (
        <div className="mt-6 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-raised px-5 py-4">
            <p className="font-semibold text-fg">Report Preview</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyReport("Markdown", report.markdown)}
                className="rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm font-medium text-fg-muted transition-colors hover:border-accent/60 hover:text-fg"
              >
                Copy Markdown
              </button>
              <button
                type="button"
                onClick={() => copyReport("HTML", report.html)}
                className="rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm font-medium text-fg-muted transition-colors hover:border-accent/60 hover:text-fg"
              >
                Copy HTML
              </button>
              <button
                type="button"
                onClick={() => copyReport("Plain text", report.plainText)}
                className="rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm font-medium text-fg-muted transition-colors hover:border-accent/60 hover:text-fg"
              >
                Copy Plain Text
              </button>
            </div>
          </div>

          <article className="px-5 py-6 sm:px-7">
            <h2 className="text-2xl font-bold text-fg">{report.title}</h2>
            {report.staleWarning && (
              <div
                role="status"
                className="mt-5 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm font-medium text-warning"
              >
                {report.staleWarning}
              </div>
            )}

            <div className="mt-6 divide-y divide-border">
              {report.sections.map((section) => (
                <section key={section.heading} className="py-6 first:pt-0">
                  <h3 className="text-lg font-semibold text-fg">
                    {section.heading}
                  </h3>
                  <div className="mt-3 space-y-4">
                    {section.blocks.map((block, index) => (
                      <ReportBlockPreview
                        key={`${section.heading}-${block.type}-${index}`}
                        block={block}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </article>
        </div>
      )}

      <p aria-live="polite" className="mt-3 min-h-5 text-sm text-fg-muted">
        {copyStatus}
      </p>
    </section>
  );
}
