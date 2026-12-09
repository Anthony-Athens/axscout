#!/usr/bin/env node
/**
 * Flags raw Tailwind palette color classes in app/ and components/.
 * The design system uses semantic tokens instead (see app/globals.css and
 * docs/dark-mode-redesign-plan.md).
 *
 *   npm run check:colors            -> report only (exit 0)
 *   npm run check:colors -- --strict -> exit 1 when any are found
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const SCAN_DIRS = ["app", "components"];
const EXTENSIONS = [".ts", ".tsx"];
const STRICT = process.argv.includes("--strict");

// Files allowed to use raw colors (e.g. light-themed export output).
const ALLOWED_FILES = new Set([]);
// Individual classes allowed everywhere (white text on accent-strong buttons).
const ALLOWED_CLASSES = new Set(["text-white"]);

const PALETTE =
  "white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const PATTERN = new RegExp(
  String.raw`(?<![\w-])(?:[a-z-]+:)*(?:bg|text|border(?:-[trblxy])?|ring(?:-offset)?|divide|outline|fill|stroke|from|via|to|placeholder|decoration|shadow|accent|caret)-(?:${PALETTE})(?:-\d{2,3})?(?:\/\d{1,3})?(?![\w-])`,
  "g"
);

function walk(dir) {
  const results = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      results.push(...walk(path));
    } else if (EXTENSIONS.some((ext) => name.endsWith(ext))) {
      results.push(path);
    }
  }
  return results;
}

// Quoted hex literals ("#5b9dff"). Chart and brand colors belong in
// lib/chart-theme.ts / lib/team-colors.ts; these files are the only exceptions
// (image generation and the browser theme-color meta can't read CSS tokens).
const HEX_PATTERN = /(?<=["'`])#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?=["'`])/g;
const HEX_ALLOWED_FILES = new Set(["app/apple-icon.tsx", "app/layout.tsx"]);

const findings = new Map();
let total = 0;

function record(rel, message) {
  if (!findings.has(rel)) findings.set(rel, []);
  findings.get(rel).push(message);
  total += 1;
}

for (const dir of SCAN_DIRS) {
  for (const file of walk(join(ROOT, dir))) {
    const rel = relative(ROOT, file).replaceAll("\\", "/");
    if (ALLOWED_FILES.has(rel)) continue;
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const match of line.matchAll(PATTERN)) {
        const className = match[0].split(":").pop();
        if (ALLOWED_CLASSES.has(className)) continue;
        record(rel, `  ${index + 1}: ${match[0]}`);
      }
      if (!HEX_ALLOWED_FILES.has(rel)) {
        for (const match of line.matchAll(HEX_PATTERN)) {
          record(rel, `  ${index + 1}: ${match[0]} (hex literal — use lib/chart-theme.ts)`);
        }
      }
    });
  }
}

if (!total) {
  console.log("check:colors — no raw palette color classes or hex literals found.");
  process.exit(0);
}

const files = [...findings.keys()].sort();
for (const file of files) {
  const hits = findings.get(file);
  console.log(`${file} (${hits.length})`);
  if (STRICT) console.log(hits.join("\n"));
}
console.log(
  `\ncheck:colors — ${total} raw color(s) in ${files.length} file(s). Use semantic tokens (bg-surface, text-fg-muted, border-border, text-accent, ...) or lib/chart-theme.ts.`
);
process.exit(STRICT ? 1 : 0);
