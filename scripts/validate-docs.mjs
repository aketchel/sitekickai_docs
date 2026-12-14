#!/usr/bin/env node
// Zero-dependency documentation validator for sitekickai_docs.
//
// Validates both content roots (and any future top-level directory containing
// a SUMMARY.md) against the same parsing, link, anchor, image, and frontmatter
// conventions used by SitekickAI/scripts/sync-docs.mjs and shared/docs/paths.js.
//
// Usage:
//   node scripts/validate-docs.mjs
//   node scripts/validate-docs.mjs --base origin/main
//   node scripts/validate-docs.mjs --strict
//   node scripts/validate-docs.mjs --root /path/to/repo --json

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_REPO_ROOT = path.resolve(SCRIPT_DIR, "..");

const IGNORED_DIRS = new Set([".git", ".github", ".gitbook", "node_modules"]);

// Common UTF-8 decoded as Windows-1252 / Latin-1 mojibake sequences.
const MOJIBAKE_PATTERNS = [
  { label: "replacement character (U+FFFD)", regex: /\uFFFD/g },
  { label: "mojibake arrow/symbol (â†…)", regex: /â†[\u0080-\u00BF\u2018-\u203A\u2122\u0152-\u017E]/g },
  { label: "mojibake punctuation (â€…)", regex: /â€[\u0080-\u00BF\u2013-\u203A\u2122\u0152-\u017E™¢¦]/g },
  { label: "mojibake trademark/symbol (â„¢/âœ…/âŒ/âš)", regex: /â„¢|âœ[…\u0080-\u00BF]|âŒ[\u0080-\u00BF]?|âš[\u0080-\u00BF\s]/g },
  { label: "mojibake emoji (ðŸ…)", regex: /ðŸ[\u0080-\u00BF\u2018-\u203A\u0152-\u017E\u00A0-\u00FF]/g },
  { label: "mojibake Latin-1 NBSP/symbol (Â…)", regex: /Â[\u00A0©®°·»«]/g },
  { label: "mojibake UTF-8 accented char (Ã…)", regex: /Ã[\u0080-\u00BF]/g },
];

// ---------------------------------------------------------------------------
// Helpers matching SitekickAI/scripts/sync-docs.mjs & shared/docs/paths.js
// ---------------------------------------------------------------------------

/**
 * Parse a GitBook SUMMARY.md outline into a navigation tree with line numbers.
 * Matches SitekickAI/scripts/sync-docs.mjs:L61-L75.
 */
export function parseSummary(markdown) {
  const tree = [];
  const stack = [{ depth: -1, children: tree }];
  const lines = String(markdown || "").split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/\t/g, "  ");
    const match = /^(\s*)[-*]\s+\[([^\]]+)\]\(([^)\s]+)\)\s*$/.exec(line);
    if (!match) continue;
    const depth = Math.floor(match[1].length / 2);
    const entry = {
      title: match[2].trim(),
      path: match[3].trim(),
      line: i + 1,
      children: [],
    };
    while (stack.length > 1 && stack[stack.length - 1].depth >= depth) stack.pop();
    stack[stack.length - 1].children.push(entry);
    stack.push({ depth, children: entry.children });
  }
  return tree;
}

export function flattenSummaryPages(nav, out = []) {
  for (const entry of nav || []) {
    if (entry.path) out.push(entry);
    if (entry.children?.length) flattenSummaryPages(entry.children, out);
  }
  return out;
}

/**
 * Parse YAML frontmatter matching SitekickAI/scripts/sync-docs.mjs:L90-L126,
 * extended with strict syntax error reporting.
 */
export function parseFrontmatter(raw) {
  const source = String(raw || "");
  if (!/^---[ \t]*(\r?\n|$)/.test(source)) {
    return { data: {}, body: source, rawFrontmatter: null, hasFrontmatter: false, errors: [], bodyStartLine: 1 };
  }

  const lines = source.split(/\r?\n/);
  let closingIndex = -1;
  for (let i = 1; i < lines.length; i++) {
    if (/^---[ \t]*$/.test(lines[i])) {
      closingIndex = i;
      break;
    }
  }

  if (closingIndex === -1) {
    return {
      data: {},
      body: source,
      rawFrontmatter: null,
      hasFrontmatter: true,
      errors: [
        {
          line: 1,
          message: "Unclosed YAML frontmatter block (missing closing `---` delimiter).",
          hint: "Add a closing `---` line after the frontmatter fields.",
        },
      ],
      bodyStartLine: 1,
    };
  }

  const fmLines = lines.slice(1, closingIndex);
  const rawFrontmatter = fmLines.join("\n");
  const body = lines.slice(closingIndex + 1).join("\n");
  const bodyStartLine = closingIndex + 2;

  const data = {};
  const errors = [];
  let blockKey = null;
  let blockLines = [];
  let blockFolded = false;
  let nestedKey = null;

  const flushBlock = () => {
    if (blockKey) {
      data[blockKey] = blockFolded
        ? blockLines.join(" ").replace(/\s+/g, " ").trim()
        : blockLines.join("\n").trim();
      blockKey = null;
      blockLines = [];
    }
  };

  for (let i = 0; i < fmLines.length; i++) {
    const line = fmLines[i];
    const lineNum = i + 2; // 1-indexed; line 1 is opening ---

    if (blockKey) {
      if (/^\s/.test(line) || line.trim() === "") {
        blockLines.push(line.replace(/^\s/, ""));
        continue;
      }
      flushBlock();
    }

    if (line.trim() === "" || /^\s*#/.test(line)) {
      continue;
    }

    // Indented lines under a nested mapping or sequence (e.g. `layout:`)
    if (/^\s+/.test(line)) {
      if (nestedKey) {
        if (!/^\s+([A-Za-z0-9_-]+\s*:|-(\s+|$))/.test(line)) {
          errors.push({
            line: lineNum,
            message: `Invalid indented YAML line in frontmatter: \`${line.trim()}\`.`,
            hint: "Use valid `key: value` pairs or a folded block scalar (`description: >-`).",
          });
        }
        continue;
      }
      errors.push({
        line: lineNum,
        message: `Unexpected indented line in YAML frontmatter: \`${line.trim()}\`.`,
        hint: "Remove leading indentation or declare a parent key or block scalar (`>-`) above this line.",
      });
      continue;
    }

    const kv = /^([A-Za-z0-9_-]+):(.*)$/.exec(line);
    if (!kv) {
      errors.push({
        line: lineNum,
        message: `Malformed YAML frontmatter line: \`${line}\`.`,
        hint: "Frontmatter entries must use `key: value` syntax.",
      });
      nestedKey = null;
      continue;
    }

    const key = kv[1];
    const rest = kv[2];

    // Require space or end-of-line after colon (YAML mapping syntax)
    if (rest.length > 0 && !/^[ \t]/.test(rest)) {
      errors.push({
        line: lineNum,
        message: `Missing space after colon in YAML frontmatter key \`${key}:\`.`,
        hint: `Add a space after \`${key}:\`.`,
      });
      nestedKey = null;
      continue;
    }

    const trimmedValue = rest.trim();
    const block = /^([>|])([+-]?\d*)$/.exec(trimmedValue);
    if (block) {
      blockKey = key;
      blockFolded = block[1] === ">";
      nestedKey = null;
      continue;
    }

    if (trimmedValue === "") {
      data[key] = "";
      nestedKey = key;
      continue;
    }

    nestedKey = null;

    // Validate matched quotes if value starts with single or double quote
    if (trimmedValue.startsWith('"') || trimmedValue.startsWith("'")) {
      const quote = trimmedValue[0];
      if (trimmedValue.length < 2 || !trimmedValue.endsWith(quote)) {
        errors.push({
          line: lineNum,
          message: `Unclosed quoted string in YAML frontmatter for \`${key}\`.`,
          hint: `Close the ${quote === '"' ? "double" : "single"}-quoted string on line ${lineNum}.`,
        });
        continue;
      }
      data[key] = trimmedValue.slice(1, -1);
      continue;
    }

    // Disallow unquoted colon-space inside plain scalar (breaks standard YAML parsers)
    if (/:\s/.test(trimmedValue)) {
      errors.push({
        line: lineNum,
        message: `Unquoted colon in YAML frontmatter value for \`${key}\`.`,
        hint: `Wrap the value in quotes or use a folded block scalar (\`${key}: >-\`).`,
      });
      continue;
    }

    data[key] = trimmedValue;
  }

  flushBlock();
  return { data, body, rawFrontmatter, hasFrontmatter: true, errors, bodyStartLine };
}

export function stripTags(html) {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * GitHub-style heading slug matching SitekickAI/scripts/sync-docs.mjs:L142-L160.
 */
export function slugifyHeading(text) {
  const slug = stripTags(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
  return slug || "section";
}

export function uniqueHeadingId(text, used) {
  const base = slugifyHeading(text);
  let id = base;
  let n = 2;
  while (used && used.has(id)) id = `${base}-${n++}`;
  if (used) used.add(id);
  return id;
}

function stripInlineMarkdown(text) {
  return String(text || "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1");
}

/**
 * Replace fenced code blocks and inline code spans with spaces while preserving
 * newlines so line numbers remain exact.
 */
function maskCodeForScanning(markdown) {
  const lines = String(markdown || "").split(/\r?\n/);
  const out = [];
  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;

  for (const line of lines) {
    const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
        out.push("");
        continue;
      }
      if (marker[0] === fenceChar && marker.length >= fenceLen && /^\s*(`{3,}|~{3,})\s*$/.test(line)) {
        inFence = false;
        fenceChar = "";
        fenceLen = 0;
        out.push("");
        continue;
      }
    }

    if (inFence) {
      out.push("");
      continue;
    }

    // Mask inline code spans (`...` or ``...``) on the same line
    const masked = line.replace(/(`+)([^`]|(?!\1)`)*?\1/g, (m) => " ".repeat(m.length));
    out.push(masked);
  }

  return out.join("\n");
}

/**
 * Extract heading IDs from a Markdown body (after frontmatter).
 */
export function extractHeadingIds(body) {
  const used = new Set();
  const lines = String(body || "").split(/\r?\n/);
  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;

  for (const line of lines) {
    const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
        continue;
      }
      if (marker[0] === fenceChar && marker.length >= fenceLen && /^\s*(`{3,}|~{3,})\s*$/.test(line)) {
        inFence = false;
        fenceChar = "";
        fenceLen = 0;
        continue;
      }
    }
    if (inFence) continue;

    const headingMatch = /^\s*#{1,6}\s+(.+?)(?:\s+#+\s*)?$/.exec(line);
    if (headingMatch) {
      const plain = stripInlineMarkdown(headingMatch[1]);
      uniqueHeadingId(plain, used);
    }
  }
  return used;
}

function htmlAttribute(tagHtml, name) {
  const match = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tagHtml);
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? "";
}

function safeDecodeUri(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Resolve a relative path from `fromDir` (relative to content root) while
 * detecting whether `..` traversal escapes above the content root.
 */
function resolveWithinRoot(fromDir, target) {
  const parts = fromDir ? fromDir.split("/").filter(Boolean) : [];
  let escaped = false;
  for (const segment of String(target || "").split("/")) {
    if (segment === "..") {
      if (parts.length === 0) {
        escaped = true;
      } else {
        parts.pop();
      }
    } else if (segment && segment !== ".") {
      parts.push(segment);
    }
  }
  return { escaped, resolved: parts.join("/") };
}

function toPosixPath(p) {
  return p.split(path.sep).join("/");
}

// ---------------------------------------------------------------------------
// Discovery & Git helpers
// ---------------------------------------------------------------------------

export function discoverContentRoots(repoRoot) {
  const roots = [];
  for (const entry of readdirSync(repoRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith(".") || IGNORED_DIRS.has(entry.name)) continue;
    const summaryFile = path.join(repoRoot, entry.name, "SUMMARY.md");
    if (existsSync(summaryFile)) {
      roots.push(entry.name);
    }
  }
  return roots.sort();
}

function walkMarkdownFiles(dir, rootDir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkMarkdownFiles(fullPath, rootDir, out);
    } else if (entry.isFile() && /\.md$/i.test(entry.name)) {
      out.push(toPosixPath(path.relative(rootDir, fullPath)));
    }
  }
  return out.sort();
}

function loadBaseline(repoRoot) {
  const baselinePath = path.join(repoRoot, "scripts", "docs-validation-baseline.json");
  if (!existsSync(baselinePath)) return new Set();
  try {
    const parsed = JSON.parse(readFileSync(baselinePath, "utf8"));
    return new Set(Array.isArray(parsed.missingFrontmatterOrDescription) ? parsed.missingFrontmatterOrDescription : []);
  } catch {
    return new Set();
  }
}

function getModifiedFiles(repoRoot, baseRef) {
  const modified = new Set();
  if (!existsSync(path.join(repoRoot, ".git"))) return modified;

  const runGit = (args) => {
    try {
      return execFileSync("git", args, { cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    } catch {
      return "";
    }
  };

  const resolvedBase = baseRef || (process.env.GITHUB_BASE_REF ? `origin/${process.env.GITHUB_BASE_REF}` : null);
  if (resolvedBase) {
    const diffOut = runGit(["diff", "--name-only", `${resolvedBase}...HEAD`]) || runGit(["diff", "--name-only", resolvedBase]);
    for (const line of diffOut.split(/\r?\n/)) {
      if (line.trim()) modified.add(line.trim());
    }
  }

  // Also include staged, unstaged, and untracked files in local working tree
  const statusOut = runGit(["status", "--porcelain"]);
  for (const line of statusOut.split(/\r?\n/)) {
    if (!line || line.length < 4) continue;
    const filePart = line.slice(3).trim();
    const renamed = filePart.includes(" -> ") ? filePart.split(" -> ").pop() : filePart;
    if (renamed) modified.add(renamed.replace(/^"|"$/g, ""));
  }

  return modified;
}

// ---------------------------------------------------------------------------
// gitbook-docs.yaml drift check
// ---------------------------------------------------------------------------

function checkGitbookConfigDrift(repoRoot, contentRoots, issues, strict) {
  const configPath = path.join(repoRoot, "gitbook-docs.yaml");
  if (!existsSync(configPath)) return;

  const raw = readFileSync(configPath, "utf8");
  const lines = raw.split(/\r?\n/);
  const configuredDirs = [];

  for (let i = 0; i < lines.length; i++) {
    const match = /^\s*directory:\s*(.+?)\s*$/.exec(lines[i]);
    if (!match) continue;
    const dir = match[1].replace(/^["']|["']$/g, "").replace(/^\.\//, "").replace(/\/+$/, "");
    configuredDirs.push({ dir, line: i + 1 });
  }

  const configuredSet = new Set(configuredDirs.map((d) => d.dir));
  const activeSet = new Set(contentRoots);

  for (const root of contentRoots) {
    if (!configuredSet.has(root)) {
      issues.push({
        severity: strict ? "error" : "warning",
        code: "gitbook-config-drift",
        file: "gitbook-docs.yaml",
        line: 1,
        message: `Active content root \`${root}/\` is not listed in \`gitbook-docs.yaml\`.`,
        hint: "Keep `gitbook-docs.yaml` in sync with active content roots (or preserve as legacy metadata per AGENTS.md until GitBook is retired).",
      });
    }
  }

  for (const entry of configuredDirs) {
    if (!activeSet.has(entry.dir)) {
      issues.push({
        severity: strict ? "error" : "warning",
        code: "gitbook-config-drift",
        file: "gitbook-docs.yaml",
        line: entry.line,
        message: `Configured directory \`${entry.dir}\` in \`gitbook-docs.yaml\` does not match an active content root with a SUMMARY.md.`,
        hint: "Verify the directory path in `gitbook-docs.yaml` matches an active content root.",
      });
    }
  }
}

// ---------------------------------------------------------------------------
// Core validation engine
// ---------------------------------------------------------------------------

export function validateDocs({ repoRoot = DEFAULT_REPO_ROOT, baseRef = null, strict = false } = {}) {
  const startedAt = Date.now();
  const issues = [];
  const contentRoots = discoverContentRoots(repoRoot);

  if (contentRoots.length === 0) {
    issues.push({
      severity: "error",
      code: "no-content-roots",
      file: ".",
      line: 1,
      message: "No documentation content roots containing a `SUMMARY.md` were found.",
      hint: "Ensure each product documentation directory (e.g. `sitekick-documentation/`) contains a `SUMMARY.md`.",
    });
    return { contentRoots, issues, stats: { filesChecked: 0, elapsedMs: Date.now() - startedAt } };
  }

  const baseline = loadBaseline(repoRoot);
  const modifiedFiles = getModifiedFiles(repoRoot, baseRef);
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let filesChecked = 0;

  for (const rootName of contentRoots) {
    const rootDir = path.join(repoRoot, rootName);
    const otherRoots = contentRoots.filter((r) => r !== rootName);
    const mdFiles = walkMarkdownFiles(rootDir, rootDir);

    // 1. Decode all Markdown files (UTF-8 + mojibake check), parse frontmatter & headings
    const fileInfoMap = new Map();

    for (const relPath of mdFiles) {
      filesChecked += 1;
      const repoRelPath = `${rootName}/${relPath}`;
      const absPath = path.join(rootDir, relPath);
      const rawBytes = readFileSync(absPath);

      let text;
      try {
        text = decoder.decode(rawBytes);
      } catch {
        issues.push({
          severity: "error",
          code: "invalid-utf8",
          file: repoRelPath,
          line: 1,
          message: "File is not valid UTF-8.",
          hint: "Re-save the file with UTF-8 encoding without invalid byte sequences.",
        });
        continue;
      }

      // Mojibake & replacement character scan
      const lines = text.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const lineText = lines[i];
        for (const pattern of MOJIBAKE_PATTERNS) {
          pattern.regex.lastIndex = 0;
          const m = pattern.regex.exec(lineText);
          if (m) {
            issues.push({
              severity: "error",
              code: "encoding-mojibake",
              file: repoRelPath,
              line: i + 1,
              message: `Detected ${pattern.label}: \`${m[0]}\`.`,
              hint: "Replace the corrupted character sequence with the proper UTF-8 character or plain ASCII text.",
            });
            break;
          }
        }
      }

      const isSummary = relPath === "SUMMARY.md";
      const fm = isSummary
        ? { data: {}, body: text, rawFrontmatter: null, hasFrontmatter: false, errors: [], bodyStartLine: 1 }
        : parseFrontmatter(text);

      for (const fmErr of fm.errors) {
        issues.push({
          severity: "error",
          code: "invalid-frontmatter",
          file: repoRelPath,
          line: fmErr.line,
          message: fmErr.message,
          hint: fmErr.hint,
        });
      }

      const headingIds = isSummary ? new Set() : extractHeadingIds(fm.body);

      fileInfoMap.set(relPath, {
        relPath,
        repoRelPath,
        absPath,
        text,
        fm,
        headingIds,
        isHidden: String(fm.data.hidden || "").toLowerCase() === "true",
      });

      // Frontmatter & description requirement (skip SUMMARY.md)
      if (!isSummary && fm.errors.length === 0) {
        const desc = typeof fm.data.description === "string" ? fm.data.description.trim() : "";
        const inBaseline = baseline.has(repoRelPath);
        const isModified = modifiedFiles.has(repoRelPath);
        const enforceStrict = strict || !inBaseline || isModified;

        if (!fm.hasFrontmatter) {
          issues.push({
            severity: enforceStrict ? "error" : "warning",
            code: "missing-frontmatter",
            file: repoRelPath,
            line: 1,
            message: inBaseline && !isModified && !strict
              ? "Legacy article is missing YAML frontmatter (tracked in baseline)."
              : "Article is missing YAML frontmatter with a `description` field.",
            hint: "Add YAML frontmatter at the top of the file with a non-empty `description:` field.",
          });
        } else if (!desc) {
          issues.push({
            severity: enforceStrict ? "error" : "warning",
            code: "missing-description",
            file: repoRelPath,
            line: 1,
            message: inBaseline && !isModified && !strict
              ? "Legacy article frontmatter is missing a non-empty `description` field (tracked in baseline)."
              : "YAML frontmatter is missing a non-empty `description` field.",
            hint: "Add a concise non-empty `description:` (or folded `description: >-`) to the YAML frontmatter.",
          });
        } else if (inBaseline) {
          issues.push({
            severity: "warning",
            code: "stale-baseline-entry",
            file: repoRelPath,
            line: 1,
            message: "Article now has valid frontmatter and `description` and can be removed from `scripts/docs-validation-baseline.json`.",
            hint: "Remove this path from `scripts/docs-validation-baseline.json`.",
          });
        }
      }
    }

    // 2. Validate SUMMARY.md targets & detect orphaned Markdown files
    const summaryInfo = fileInfoMap.get("SUMMARY.md");
    const summaryTargets = new Set();

    if (summaryInfo) {
      const tree = parseSummary(summaryInfo.text);
      const entries = flattenSummaryPages(tree);

      for (const entry of entries) {
        const rawTarget = entry.path;
        if (/^[a-z][a-z0-9+.-]*:/i.test(rawTarget) || rawTarget.startsWith("//")) {
          issues.push({
            severity: "error",
            code: "summary-external-target",
            file: `${rootName}/SUMMARY.md`,
            line: entry.line,
            message: `SUMMARY.md entry \`${entry.title}\` points to an external URL (\`${rawTarget}\`).`,
            hint: "SUMMARY.md navigation targets must be relative Markdown files inside this content root.",
          });
          continue;
        }

        const cleanedTarget = safeDecodeUri(rawTarget.split("#")[0].split("?")[0]).replace(/\\/g, "/");
        const { escaped, resolved } = resolveWithinRoot("", cleanedTarget);
        if (escaped || !resolved) {
          issues.push({
            severity: "error",
            code: "summary-invalid-target",
            file: `${rootName}/SUMMARY.md`,
            line: entry.line,
            message: `SUMMARY.md target \`${rawTarget}\` escapes the \`${rootName}/\` content root.`,
            hint: "Use a relative Markdown path within the same content root.",
          });
          continue;
        }

        summaryTargets.add(resolved);
        const targetAbs = path.join(rootDir, ...resolved.split("/"));
        if (!existsSync(targetAbs) || !statSync(targetAbs).isFile()) {
          issues.push({
            severity: "error",
            code: "broken-summary-target",
            file: `${rootName}/SUMMARY.md`,
            line: entry.line,
            message: `SUMMARY.md target does not exist: \`${rawTarget}\` (resolved to \`${rootName}/${resolved}\`).`,
            hint: "Fix the path in SUMMARY.md or create the missing Markdown file.",
          });
        }
      }

      // Check for orphaned Markdown files
      for (const [relPath, info] of fileInfoMap.entries()) {
        if (relPath === "SUMMARY.md") continue;
        if (summaryTargets.has(relPath)) continue;
        if (info.isHidden) continue;

        issues.push({
          severity: "error",
          code: "orphaned-article",
          file: info.repoRelPath,
          line: 1,
          message: `Markdown file is not referenced in \`${rootName}/SUMMARY.md\`.`,
          hint: `Add \`${relPath}\` to \`${rootName}/SUMMARY.md\`, or add \`hidden: true\` to its YAML frontmatter if it is intentionally unlisted.`,
        });
      }
    }

    // 3. Validate relative Markdown links, heading anchors, and image assets in each article
    for (const [relPath, info] of fileInfoMap.entries()) {
      if (relPath === "SUMMARY.md") continue;

      const fromDir = relPath.includes("/") ? relPath.slice(0, relPath.lastIndexOf("/")) : "";
      const maskedBody = maskCodeForScanning(info.fm.body);
      const maskedLines = maskedBody.split(/\r?\n/);

      for (let i = 0; i < maskedLines.length; i++) {
        const line = maskedLines[i];
        const lineNum = info.fm.bodyStartLine + i;

        // 3a. Raw HTML <img> tags (matching SitekickAI/scripts/sync-docs.mjs:L634-L643)
        for (const match of line.matchAll(/<img\b[^>]*>/gi)) {
          const tag = match[0];
          const src = htmlAttribute(tag, "src");
          if (!src || !src.trim()) {
            issues.push({
              severity: "error",
              code: "malformed-image",
              file: info.repoRelPath,
              line: lineNum,
              message: `HTML \`<img>\` tag is missing a non-empty \`src\` attribute.`,
              hint: "Provide a valid local asset path or HTTPS URL in the `src` attribute.",
            });
            continue;
          }
          validateImageSource(src.trim(), fromDir, rootDir, rootName, info.repoRelPath, lineNum, issues);
        }

        // 3b. Markdown images: ![alt](src "title") or ![alt](<src>)
        for (const match of line.matchAll(/!\[([^\]]*)\]\((?:<([^>]+)>|([^)\s]+)(?:\s+["'`]([^"'`]+)["'`])?)\)/g)) {
          const src = (match[2] ?? match[3] ?? "").trim();
          if (!src) continue;
          validateImageSource(src, fromDir, rootDir, rootName, info.repoRelPath, lineNum, issues);
        }

        // 3c. Markdown links: [text](href) (excluding images preceded by `!`)
        for (const match of line.matchAll(/\[([^\]]*)\]\((?:<([^>]+)>|([^)\s]+)(?:\s+["'`]([^"'`]+)["'`])?)\)/g)) {
          const idx = match.index ?? 0;
          if (idx > 0 && line[idx - 1] === "!") continue;

          const href = (match[2] ?? match[3] ?? "").trim();
          if (!href) continue;

          validateMarkdownLink({
            href,
            fromDir,
            currentInfo: info,
            rootDir,
            rootName,
            otherRoots,
            fileInfoMap,
            lineNum,
            issues,
          });
        }
      }
    }
  }

  // 4. Verify gitbook-docs.yaml alignment with discovered content roots
  checkGitbookConfigDrift(repoRoot, contentRoots, issues, strict);

  return {
    contentRoots,
    issues,
    stats: {
      filesChecked,
      elapsedMs: Date.now() - startedAt,
    },
  };
}

function validateImageSource(src, fromDir, rootDir, rootName, repoRelPath, lineNum, issues) {
  // Skip external HTTP(S) and inline data URIs (out of scope for fast pre-merge gate)
  if (/^(https?:\/\/|data:|\/\/)/i.test(src)) return;

  let normalized = src.split("#")[0].split("?")[0].replace(/\\/g, "/");
  normalized = normalized.replace(/^\.\//, "");
  if (normalized.startsWith("/")) normalized = normalized.replace(/^\/+/, "");
  if (normalized.startsWith(`${rootName}/`)) {
    normalized = normalized.slice(`${rootName}/`.length);
  }
  normalized = safeDecodeUri(normalized);

  const { escaped, resolved } = resolveWithinRoot(fromDir, normalized);
  if (escaped || !resolved) {
    issues.push({
      severity: "error",
      code: "broken-image",
      file: repoRelPath,
      line: lineNum,
      message: `Image path escapes \`${rootName}/\` content root: \`${src}\`.`,
      hint: "Keep image assets inside the product's content root (e.g. `.gitbook/assets/` or `assets/`).",
    });
    return;
  }

  const absAsset = path.join(rootDir, ...resolved.split("/"));
  if (!existsSync(absAsset) || !statSync(absAsset).isFile()) {
    issues.push({
      severity: "error",
      code: "broken-image",
      file: repoRelPath,
      line: lineNum,
      message: `Image asset not found: \`${src}\` (resolved to \`${rootName}/${resolved}\`).`,
      hint: "Verify the asset filename and relative path inside this content root.",
    });
  }
}

function validateMarkdownLink({
  href,
  fromDir,
  currentInfo,
  rootDir,
  rootName,
  otherRoots,
  fileInfoMap,
  lineNum,
  issues,
}) {
  // Ignore external schemes (http, https, mailto, tel, etc.) and protocol-relative URLs
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("//")) return;

  const hashIdx = href.indexOf("#");
  const rawLinkPath = hashIdx === -1 ? href : href.slice(0, hashIdx);
  const rawAnchor = hashIdx === -1 ? "" : href.slice(hashIdx + 1);
  const anchor = rawAnchor ? safeDecodeUri(rawAnchor).toLowerCase() : "";

  // Same-page heading anchor (#section)
  if (!rawLinkPath) {
    if (anchor && !currentInfo.headingIds.has(anchor)) {
      issues.push({
        severity: "error",
        code: "broken-anchor",
        file: currentInfo.repoRelPath,
        line: lineNum,
        message: `Heading anchor \`#${rawAnchor}\` does not match any heading in this file.`,
        hint: formatAnchorHint(currentInfo.headingIds),
      });
    }
    return;
  }

  const cleaned = safeDecodeUri(rawLinkPath.split("?")[0]).replace(/\\/g, "/");

  // Detect explicit cross-root prefix (e.g. `/sitekick-studio-documentation/...` or `sitekick-studio-documentation/...`)
  const strippedLeading = cleaned.replace(/^\.\//, "").replace(/^\/+/, "");
  for (const other of otherRoots) {
    if (strippedLeading === other || strippedLeading.startsWith(`${other}/`)) {
      issues.push({
        severity: "error",
        code: "cross-root-link",
        file: currentInfo.repoRelPath,
        line: lineNum,
        message: `Relative link \`${href}\` crosses from \`${rootName}/\` into \`${other}/\`.`,
        hint: "Use a canonical `https://docs.sitekick.ai/` URL for links between products.",
      });
      return;
    }
  }

  // Strip GitBook's current-root prefix (matching paths.js:L69-L73)
  let target = cleaned.replace(/^\.\//, "");
  const isRootAnchored = target.startsWith("/");
  if (isRootAnchored) target = target.replace(/^\/+/, "");
  if (target.startsWith(`${rootName}/`)) {
    target = target.slice(`${rootName}/`.length);
  }

  const baseDir = isRootAnchored ? "" : fromDir;
  const { escaped, resolved } = resolveWithinRoot(baseDir, target);

  if (escaped) {
    issues.push({
      severity: "error",
      code: "cross-root-link",
      file: currentInfo.repoRelPath,
      line: lineNum,
      message: `Relative link \`${href}\` traverses outside the \`${rootName}/\` content root.`,
      hint: "Keep relative links within the same product root; use `https://docs.sitekick.ai/` for links between products.",
    });
    return;
  }

  if (!/\.(md|markdown)$/i.test(resolved)) {
    issues.push({
      severity: "error",
      code: "unresolved-link",
      file: currentInfo.repoRelPath,
      line: lineNum,
      message: `Relative link \`${href}\` does not point to a Markdown (\`.md\`) article.`,
      hint: "Link to a relative `.md` file inside this content root or use a full `https://` URL.",
    });
    return;
  }

  const targetInfo = fileInfoMap.get(resolved);
  const targetAbs = path.join(rootDir, ...resolved.split("/"));
  if (!targetInfo && (!existsSync(targetAbs) || !statSync(targetAbs).isFile())) {
    issues.push({
      severity: "error",
      code: "broken-link",
      file: currentInfo.repoRelPath,
      line: lineNum,
      message: `Broken relative link: \`${href}\` (resolved to \`${rootName}/${resolved}\`, file not found).`,
      hint: "Update the link path to an existing Markdown file in this content root.",
    });
    return;
  }

  if (anchor && targetInfo && !targetInfo.headingIds.has(anchor)) {
    issues.push({
      severity: "error",
      code: "broken-anchor",
      file: currentInfo.repoRelPath,
      line: lineNum,
      message: `Heading anchor \`#${rawAnchor}\` not found in \`${rootName}/${resolved}\`.`,
      hint: formatAnchorHint(targetInfo.headingIds),
    });
  }
}

function formatAnchorHint(headingIds) {
  const sample = [...headingIds].slice(0, 5);
  if (sample.length === 0) return "The target file has no Markdown headings.";
  return `Available heading anchors include: ${sample.map((id) => `#${id}`).join(", ")}.`;
}

// ---------------------------------------------------------------------------
// CLI entry point
// ---------------------------------------------------------------------------

function formatReport(result) {
  const errors = result.issues.filter((i) => i.severity === "error");
  const warnings = result.issues.filter((i) => i.severity === "warning");
  const lines = [];

  lines.push(
    `Validated ${result.stats.filesChecked} Markdown files across ${result.contentRoots.length} content root(s) (${result.contentRoots.join(", ")}) in ${result.stats.elapsedMs}ms.`,
  );

  if (errors.length > 0) {
    lines.push("");
    lines.push(`Errors (${errors.length}):`);
    for (const issue of errors) {
      lines.push(`  [ERROR] ${issue.file}:${issue.line} (${issue.code}) ${issue.message}`);
      if (issue.hint) lines.push(`          Hint: ${issue.hint}`);
    }
  }

  if (warnings.length > 0) {
    lines.push("");
    lines.push(`Warnings (${warnings.length}):`);
    for (const issue of warnings) {
      lines.push(`  [WARN]  ${issue.file}:${issue.line} (${issue.code}) ${issue.message}`);
      if (issue.hint) lines.push(`          Hint: ${issue.hint}`);
    }
  }

  lines.push("");
  if (errors.length === 0) {
    lines.push(`PASS: 0 errors, ${warnings.length} warning(s).`);
  } else {
    lines.push(`FAIL: ${errors.length} error(s), ${warnings.length} warning(s).`);
  }

  return lines.join("\n");
}

function main() {
  const { values } = parseArgs({
    options: {
      root: { type: "string", default: DEFAULT_REPO_ROOT },
      base: { type: "string" },
      strict: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
    },
  });

  const result = validateDocs({
    repoRoot: path.resolve(values.root),
    baseRef: values.base || null,
    strict: Boolean(values.strict),
  });

  const errorCount = result.issues.filter((i) => i.severity === "error").length;

  if (values.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(formatReport(result));
  }

  process.exitCode = errorCount > 0 ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
