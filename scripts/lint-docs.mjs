#!/usr/bin/env node
// Repository lint guardrail for Sitekick public documentation.
// Validates SUMMARY.md targets, YAML frontmatter, local asset references,
// denylisted strings/hosts, and unredacted personal email domains.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG_PATH = path.join(REPO_ROOT, "docs-lint.config.json");

function walkMarkdownFiles(dir, prefix = "") {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkMarkdownFiles(full, rel));
    } else if (/\.(md|markdown)$/i.test(entry.name)) {
      out.push(rel);
    }
  }
  return out;
}

function decodeTarget(rawTarget) {
  let target = String(rawTarget || "").trim();
  if (target.startsWith("<") && target.endsWith(">")) {
    target = target.slice(1, -1).trim();
  }
  target = target.split("#")[0].split("?")[0];
  try {
    target = decodeURIComponent(target);
  } catch {
    // Keep raw target if not valid URI encoding
  }
  return target;
}

function validateSummary(rootDir, summaryRel, errors) {
  const summaryPath = path.join(REPO_ROOT, rootDir, summaryRel);
  if (!existsSync(summaryPath)) {
    errors.push({ file: `${rootDir}/${summaryRel}`, rule: "summary-missing", message: "SUMMARY.md not found." });
    return;
  }
  const lines = readFileSync(summaryPath, "utf8").split(/\r?\n/);
  let linkCount = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].replace(/\t/g, "  ");
    const match = /^\s*[-*]\s+\[([^\]]+)\]\(([^)]+)\)\s*$/.exec(line);
    if (!match) continue;
    linkCount += 1;
    const rawTarget = match[2].trim();
    if (/^(https?:|mailto:)/i.test(rawTarget)) continue;
    const target = decodeTarget(rawTarget);
    const resolved = path.resolve(path.dirname(summaryPath), target);
    const rootAbs = path.resolve(REPO_ROOT, rootDir);
    if (!resolved.startsWith(`${rootAbs}${path.sep}`) && resolved !== rootAbs) {
      errors.push({
        file: `${rootDir}/${summaryRel}`,
        line: i + 1,
        rule: "summary-target-outside-root",
        message: `SUMMARY.md link escapes content root: ${rawTarget}`,
      });
      continue;
    }
    if (!existsSync(resolved)) {
      errors.push({
        file: `${rootDir}/${summaryRel}`,
        line: i + 1,
        rule: "summary-broken-link",
        message: `SUMMARY.md target does not exist: ${rawTarget}`,
      });
    }
  }
  if (linkCount === 0) {
    errors.push({
      file: `${rootDir}/${summaryRel}`,
      rule: "summary-empty",
      message: "SUMMARY.md contains no navigation links.",
    });
  }
}

function validateFrontmatter(relFile, raw, errors) {
  if (!/^---\r?\n/.test(raw)) return;
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(raw);
  if (!match) {
    errors.push({
      file: relFile,
      line: 1,
      rule: "frontmatter-unclosed",
      message: "YAML frontmatter starts with '---' but has no closing '---' delimiter.",
    });
    return;
  }
  const fmLines = match[1].split(/\r?\n/);
  let inBlock = false;
  let blockIndent = 0;
  for (let i = 0; i < fmLines.length; i += 1) {
    const line = fmLines[i];
    if (!line.trim() || /^\s*#/.test(line)) continue;
    if (inBlock) {
      const indentMatch = /^(\s+)/.exec(line);
      if (indentMatch && indentMatch[1].length >= blockIndent) {
        continue;
      }
      inBlock = false;
      blockIndent = 0;
    }
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!kv) {
      // Allow YAML list items under a key (e.g., "  - item")
      if (/^\s+-\s+/.test(line)) continue;
      errors.push({
        file: relFile,
        line: i + 2,
        rule: "frontmatter-invalid-yaml",
        message: `Invalid YAML frontmatter line: ${line}`,
      });
      continue;
    }
    const val = kv[2].trim();
    if (/^[>|][+-]?\d*$/.test(val)) {
      inBlock = true;
      blockIndent = 1;
    }
  }
}

function validateLocalAssets(rootDir, relFile, fullPath, raw, errors) {
  const lines = raw.split(/\r?\n/);
  const fileDir = path.dirname(fullPath);

  const checkSrc = (rawSrc, lineNum) => {
    const trimmed = String(rawSrc || "").trim();
    if (!trimmed || /^(https?:|data:|mailto:|#)/i.test(trimmed)) return;
    const decoded = decodeTarget(trimmed);
    if (!decoded) return;
    const candidate = decoded.startsWith("/")
      ? path.resolve(REPO_ROOT, rootDir, decoded.replace(/^\/+/, ""))
      : path.resolve(fileDir, decoded);
    if (!existsSync(candidate)) {
      errors.push({
        file: relFile,
        line: lineNum,
        rule: "missing-local-asset",
        message: `Referenced local asset does not exist: ${trimmed}`,
      });
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    // HTML <img src="...">
    for (const m of line.matchAll(/<img\b[^>]*\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
      checkSrc(m[1] ?? m[2] ?? m[3], i + 1);
    }
    // Markdown ![alt](src "title") or ![alt](<src>)
    for (const m of line.matchAll(/!\[[^\]]*\]\((<[^>]+>|[^)\s]+)(?:\s+["'][^"']*["'])?\)/g)) {
      checkSrc(m[1], i + 1);
    }
  }
}

function validateDenylistAndEmails(relFile, raw, compiledDenylist, allowedEmailDomains, blockedEmailDomains, errors) {
  const lines = raw.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    for (const rule of compiledDenylist) {
      if (rule.regex.test(line)) {
        errors.push({
          file: relFile,
          line: i + 1,
          rule: rule.id,
          message: rule.message,
        });
      }
    }
    // Check email addresses
    for (const m of line.matchAll(/\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g)) {
      const domain = m[1].toLowerCase();
      if (allowedEmailDomains.has(domain)) continue;
      if (blockedEmailDomains.has(domain)) {
        errors.push({
          file: relFile,
          line: i + 1,
          rule: "personal-email-pii",
          message: `Unredacted personal email domain found: ${m[0]}`,
        });
      }
    }
  }
}

function main() {
  const config = JSON.parse(readFileSync(CONFIG_PATH, "utf8"));
  const compiledDenylist = (config.denylist || []).map((entry) => ({
    ...entry,
    regex: new RegExp(entry.pattern, entry.flags || ""),
  }));
  const allowedEmailDomains = new Set((config.allowedEmailDomains || []).map((d) => d.toLowerCase()));
  const blockedEmailDomains = new Set((config.blockedEmailDomains || []).map((d) => d.toLowerCase()));

  const errors = [];
  let checkedFiles = 0;

  for (const root of config.contentRoots || []) {
    validateSummary(root.dir, root.summary, errors);
    const rootAbs = path.join(REPO_ROOT, root.dir);
    const mdFiles = walkMarkdownFiles(rootAbs);
    for (const rel of mdFiles) {
      checkedFiles += 1;
      const fullPath = path.join(rootAbs, ...rel.split("/"));
      const relFile = `${root.dir}/${rel}`;
      const raw = readFileSync(fullPath, "utf8");
      validateFrontmatter(relFile, raw, errors);
      validateLocalAssets(root.dir, relFile, fullPath, raw, errors);
      validateDenylistAndEmails(relFile, raw, compiledDenylist, allowedEmailDomains, blockedEmailDomains, errors);
    }
  }

  if (errors.length > 0) {
    console.error(`docs-lint FAILED with ${errors.length} error(s) across ${checkedFiles} Markdown files:\n`);
    for (const err of errors) {
      const loc = err.line ? `${err.file}:${err.line}` : err.file;
      console.error(`  [${err.rule}] ${loc}: ${err.message}`);
    }
    process.exit(1);
  }

  console.log(`docs-lint passed: ${checkedFiles} Markdown files checked across ${(config.contentRoots || []).length} content roots with 0 errors.`);
}

main();
