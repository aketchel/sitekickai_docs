#!/usr/bin/env node
/**
 * Documentation freshness, frontmatter, SUMMARY.md, and link/asset validator
 * for aketchel/sitekickai_docs.
 *
 * Exits with code 0 when all checks pass, or code 1 if any violations are found.
 */

import { existsSync, statSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const CONTENT_ROOTS = [
  { id: "cms", dir: "sitekick-documentation", checkLegacyTokens: true },
  { id: "studio", dir: "sitekick-studio-documentation", checkLegacyTokens: false },
];

const BANNED_LEGACY_PATTERNS = [
  { label: "s.multiscreensite.com", regex: /s\.multiscreensite\.com/i },
  { label: "dudamobile.com", regex: /dudamobile\.com/i },
  { label: "76.76.21.21", regex: /\b76\.76\.21\.21\b/ },
  { label: "Flex Mode", regex: /\bflex\s+mode\b/i },
  { label: "Flexbox Container", regex: /\bflexbox\s+container\b/i },
  { label: "Google Domains", regex: /\bgoogle\s+domains\b/i },
  {
    label: "Site Editor -> Domain Settings",
    regex: /site\s+editor\s*(?:->|→|&rarr;)\s*domain\s+settings/i,
  },
  {
    label: 'red "Delete" button',
    regex: /red\s+["“”]delete["“”]\s+button/i,
  },
];

async function walkMarkdownFiles(dir, files = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkMarkdownFiles(fullPath, files);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
      files.push(fullPath);
    }
  }
  return files;
}

function relRepo(filePath) {
  return path.relative(REPO_ROOT, filePath).replace(/\\/g, "/");
}

function validateFrontmatter(content, filePath, errors) {
  const rel = relRepo(filePath);
  if (!/^---[ \t]*\r?\n/.test(content)) {
    return content;
  }

  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(content);
  if (!match) {
    errors.push(`${rel}:1: Unclosed YAML frontmatter block (missing closing "---").`);
    return content;
  }

  const rawFrontmatter = match[1];
  const lines = rawFrontmatter.split(/\r?\n/);
  let inIndentedBlock = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 2;
    if (!line.trim() || /^\s*#/.test(line)) continue;

    if (/^\s+/.test(line)) {
      if (!inIndentedBlock) {
        errors.push(`${rel}:${lineNum}: Unexpected indented line in frontmatter.`);
      }
      continue;
    }

    const kv = /^([A-Za-z0-9_-]+):(.*)$/.exec(line);
    if (!kv) {
      errors.push(`${rel}:${lineNum}: Malformed frontmatter line "${line}".`);
      inIndentedBlock = false;
      continue;
    }

    const value = kv[2].trim();
    inIndentedBlock = value === "" || /^[>|][+-]?\d*$/.test(value);
  }

  return content.slice(match[0].length);
}

function checkBannedTokens(content, filePath, errors) {
  const rel = relRepo(filePath);
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const rule of BANNED_LEGACY_PATTERNS) {
      if (rule.regex.test(line)) {
        errors.push(`${rel}:${i + 1}: Banned legacy token "${rule.label}" found.`);
      }
    }
  }
}

function validateSummary(summaryPath, rootDir, errors) {
  const rel = relRepo(summaryPath);
  if (!existsSync(summaryPath)) {
    errors.push(`${rel}: Missing SUMMARY.md.`);
    return;
  }
  return readFile(summaryPath, "utf8").then((content) => {
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const match = /^\s*[-*]\s+\[([^\]]+)\]\(([^)\s]+)\)\s*$/.exec(line);
      if (!match) continue;
      const target = match[2].trim();
      if (/^(?:https?:|mailto:|#)/i.test(target)) continue;
      const clean = decodeTarget(target);
      const resolved = path.resolve(rootDir, clean);
      if (!isWithinDir(resolved, rootDir)) {
        errors.push(`${rel}:${i + 1}: SUMMARY.md link escapes content root: "${target}".`);
      } else if (!existsSync(resolved) || !statSync(resolved).isFile()) {
        errors.push(`${rel}:${i + 1}: Broken SUMMARY.md target "${target}".`);
      }
    }
  });
}

function isWithinDir(targetPath, baseDir) {
  const relative = path.relative(baseDir, targetPath);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

function decodeTarget(rawTarget) {
  let clean = rawTarget.trim();
  if (clean.startsWith("<") && clean.endsWith(">")) {
    clean = clean.slice(1, -1).trim();
  }
  clean = clean.split("#")[0].split("?")[0];
  try {
    clean = decodeURIComponent(clean);
  } catch {
    // Keep original string if percent-encoding is malformed.
  }
  return clean;
}

function isExternalOrIgnorable(target) {
  const trimmed = target.trim();
  if (!trimmed || trimmed.startsWith("#")) return true;
  if (/^(?:https?:|mailto:|tel:|data:|javascript:|docs:)/i.test(trimmed)) return true;
  if (trimmed.startsWith("//")) return true;
  return false;
}

/**
 * Strip fenced code blocks and inline code spans while preserving line numbers.
 */
function stripCodePreservingLines(markdown) {
  const lines = markdown.split(/\r?\n/);
  let inFence = false;
  let fenceMarker = "";
  const out = [];

  for (const line of lines) {
    const fenceMatch = /^\s*(```+|~~~+)/.exec(line);
    if (fenceMatch) {
      if (!inFence) {
        inFence = true;
        fenceMarker = fenceMatch[1][0];
        out.push("");
        continue;
      } else if (fenceMatch[1][0] === fenceMarker) {
        inFence = false;
        fenceMarker = "";
        out.push("");
        continue;
      }
    }
    if (inFence) {
      out.push("");
    } else {
      out.push(line.replace(/`[^`]*`/g, ""));
    }
  }
  return out;
}

/**
 * Extract Markdown link/image targets from a single line, supporting balanced
 * parentheses inside filenames (e.g. `../.gitbook/assets/image (226).png`).
 */
function extractMarkdownTargets(line) {
  const targets = [];
  let idx = 0;
  while (idx < line.length) {
    const openBracket = line.indexOf("[", idx);
    if (openBracket === -1) break;
    const closeBracket = line.indexOf("]", openBracket + 1);
    if (closeBracket === -1) break;
    if (line[closeBracket + 1] !== "(") {
      idx = closeBracket + 1;
      continue;
    }

    let pos = closeBracket + 2;
    let depth = 1;
    while (pos < line.length && depth > 0) {
      if (line[pos] === "\\") {
        pos += 2;
        continue;
      }
      if (line[pos] === "(") depth++;
      else if (line[pos] === ")") depth--;
      if (depth > 0) pos++;
    }

    if (depth === 0) {
      let raw = line.slice(closeBracket + 2, pos).trim();
      // Strip optional Markdown link title: path "title" or path 'title'
      if (raw.startsWith("<")) {
        const endAngle = raw.indexOf(">");
        if (endAngle !== -1) raw = raw.slice(1, endAngle);
      } else {
        raw = raw.replace(/\s+(?:"[^"]*"|'[^']*')\s*$/, "").trim();
      }
      if (raw) targets.push(raw);
      idx = pos + 1;
    } else {
      idx = closeBracket + 2;
    }
  }
  return targets;
}

function extractHtmlTargets(line) {
  const targets = [];
  const regex = /<(?:img|a)\b[^>]*?\b(?:src|href)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let match;
  while ((match = regex.exec(line)) !== null) {
    const target = (match[1] ?? match[2] ?? "").trim();
    if (target) targets.push(target);
  }
  return targets;
}

function validateRelativeLinksAndAssets(content, filePath, rootDir, errors) {
  const rel = relRepo(filePath);
  const fileDir = path.dirname(filePath);
  const lines = stripCodePreservingLines(content);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;

    const targets = [...extractMarkdownTargets(line), ...extractHtmlTargets(line)];
    for (const rawTarget of targets) {
      if (isExternalOrIgnorable(rawTarget)) continue;
      const clean = decodeTarget(rawTarget);
      if (!clean) continue;

      const resolved = clean.startsWith("/")
        ? path.resolve(rootDir, clean.replace(/^\/+/, ""))
        : path.resolve(fileDir, clean);

      if (!isWithinDir(resolved, rootDir)) {
        errors.push(`${rel}:${i + 1}: Relative reference escapes content root: "${rawTarget}".`);
        continue;
      }

      if (!existsSync(resolved)) {
        // Also allow GitBook directory links that resolve to README.md
        const readmeFallback = path.join(resolved, "README.md");
        if (!existsSync(readmeFallback)) {
          errors.push(`${rel}:${i + 1}: Broken relative link or missing asset "${rawTarget}".`);
        }
      }
    }
  }
}

async function main() {
  const errors = [];
  let checkedFiles = 0;

  for (const root of CONTENT_ROOTS) {
    const rootDir = path.join(REPO_ROOT, root.dir);
    if (!existsSync(rootDir)) {
      errors.push(`Missing content root directory: ${root.dir}`);
      continue;
    }

    await validateSummary(path.join(rootDir, "SUMMARY.md"), rootDir, errors);

    const mdFiles = (await walkMarkdownFiles(rootDir)).sort();
    for (const filePath of mdFiles) {
      checkedFiles++;
      const content = await readFile(filePath, "utf8");
      if (root.checkLegacyTokens) {
        checkBannedTokens(content, filePath, errors);
      }
      validateFrontmatter(content, filePath, errors);
      validateRelativeLinksAndAssets(content, filePath, rootDir, errors);
    }
  }

  if (errors.length > 0) {
    console.error(`Docs lint failed with ${errors.length} error(s):\n`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`Docs lint passed (${checkedFiles} Markdown files checked across ${CONTENT_ROOTS.length} content roots).`);
}

main().catch((err) => {
  console.error("Docs lint crashed:", err);
  process.exit(1);
});
