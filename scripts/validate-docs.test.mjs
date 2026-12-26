import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
  extractHeadingIds,
  parseFrontmatter,
  parseSummary,
  slugifyHeading,
  validateDocs,
} from "./validate-docs.mjs";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "..");
const VALIDATOR_PATH = path.join(SCRIPT_DIR, "validate-docs.mjs");

const tempDirs = [];

function createFixture(files) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "sitekick-docs-test-"));
  tempDirs.push(dir);
  for (const [relPath, content] of Object.entries(files)) {
    const abs = path.join(dir, relPath);
    mkdirSync(path.dirname(abs), { recursive: true });
    if (Buffer.isBuffer(content)) {
      writeFileSync(abs, content);
    } else {
      writeFileSync(abs, content, "utf8");
    }
  }
  return dir;
}

function runCli(args) {
  return spawnSync(process.execPath, [VALIDATOR_PATH, ...args], {
    encoding: "utf8",
  });
}

afterEach(() => {
  while (tempDirs.length > 0) {
    rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

function baseFixture(overrides = {}) {
  return {
    "sitekick-documentation/SUMMARY.md": [
      "# Table of contents",
      "",
      "* [Home](README.md)",
      "  * [Guide](guides/getting-started.md)",
      "",
    ].join("\n"),
    "sitekick-documentation/README.md": [
      "---",
      "description: >-",
      "  Welcome to Sitekick CMS documentation.",
      "---",
      "",
      "# Home",
      "",
      "Read the [Guide](guides/getting-started.md#next-steps).",
      "",
    ].join("\n"),
    "sitekick-documentation/guides/getting-started.md": [
      "---",
      "description: Getting started guide for Sitekick CMS.",
      "---",
      "",
      "# Getting Started",
      "",
      "## Next steps",
      "",
      "Jump back to [Getting Started](#getting-started) or [Home](../README.md).",
      "",
      "![Screenshot](../.gitbook/assets/demo.png)",
      "",
      '<img src="../.gitbook/assets/photo.jpeg" alt="Demo">',
      "",
      '<img src="https://example.com/external.png" alt="External">',
      "",
    ].join("\n"),
    "sitekick-documentation/.gitbook/assets/demo.png": Buffer.from([0x89, 0x50, 0x4e, 0x47]),
    "sitekick-documentation/.gitbook/assets/photo.jpeg": Buffer.from([0xff, 0xd8, 0xff]),
    "sitekick-studio-documentation/SUMMARY.md": [
      "# Table of contents",
      "",
      "* [Studio](README.md)",
      "",
    ].join("\n"),
    "sitekick-studio-documentation/README.md": [
      "---",
      "description: Sitekick Studio documentation.",
      "---",
      "",
      "# Sitekick Studio",
      "",
      "Visit [CMS docs](https://docs.sitekick.ai/).",
      "",
    ].join("\n"),
    "gitbook-docs.yaml": [
      "$schema: https://api.gitbook.com/gitbook-docs.yaml",
      "site:",
      "  title: Sitekick Documentation",
      "  structure:",
      "    - type: space",
      "      content:",
      "        directory: ./sitekick-documentation",
      "    - type: space",
      "      content:",
      "        directory: ./sitekick-studio-documentation",
      "",
    ].join("\n"),
    ...overrides,
  };
}

describe("pure helpers", () => {
  it("parses folded YAML frontmatter descriptions", () => {
    const fm = parseFrontmatter([
      "---",
      "description: >-",
      "  First line of",
      "  folded description.",
      "hidden: true",
      "---",
      "",
      "# Title",
    ].join("\n"));

    assert.equal(fm.hasFrontmatter, true);
    assert.equal(fm.errors.length, 0);
    assert.equal(fm.data.description, "First line of folded description.");
    assert.equal(fm.data.hidden, "true");
  });

  it("slugifies headings matching sync-docs.mjs rules", () => {
    assert.equal(slugifyHeading("What does Sitekick AI do?"), "what-does-sitekick-ai-do");
    assert.equal(slugifyHeading("Café & <b>Settings</b>"), "cafe-settings");

    const ids = extractHeadingIds([
      "# Intro",
      "## Setup",
      "## Setup",
      "```md",
      "## Ignored Heading Inside Code Block",
      "```",
    ].join("\n"));
    assert.deepEqual([...ids], ["intro", "setup", "setup-2"]);
  });

  it("parses nested SUMMARY.md entries with line numbers", () => {
    const tree = parseSummary("# TOC\n\n* [Root](README.md)\n  * [Child](sub/child.md)\n");
    assert.equal(tree.length, 1);
    assert.equal(tree[0].line, 3);
    assert.equal(tree[0].children[0].path, "sub/child.md");
    assert.equal(tree[0].children[0].line, 4);
  });
});

describe("fixture validation", () => {
  it("exits 0 on a clean multi-root fixture", () => {
    const dir = createFixture(baseFixture());
    const res = runCli(["--root", dir]);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /PASS: 0 errors, 0 warning\(s\)/);
  });

  it("exits nonzero on a broken SUMMARY.md target", () => {
    const dir = createFixture(
      baseFixture({
        "sitekick-documentation/SUMMARY.md": [
          "# Table of contents",
          "",
          "* [Home](README.md)",
          "  * [Missing](guides/does-not-exist.md)",
          "  * [Guide](guides/getting-started.md)",
        ].join("\n"),
      }),
    );
    const res = runCli(["--root", dir]);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /broken-summary-target/);
    assert.match(res.stdout, /SUMMARY\.md:4/);
  });

  it("exits nonzero on an orphaned Markdown file unless marked hidden: true", () => {
    const orphanDir = createFixture(
      baseFixture({
        "sitekick-documentation/guides/orphan.md": "---\ndescription: Unlisted page.\n---\n\n# Orphan\n",
      }),
    );
    const orphanRes = runCli(["--root", orphanDir]);
    assert.equal(orphanRes.status, 1);
    assert.match(orphanRes.stdout, /orphaned-article/);

    const hiddenDir = createFixture(
      baseFixture({
        "sitekick-documentation/guides/hidden-page.md":
          "---\ndescription: Hidden page.\nhidden: true\n---\n\n# Hidden\n",
      }),
    );
    const hiddenRes = runCli(["--root", hiddenDir]);
    assert.equal(hiddenRes.status, 0, hiddenRes.stdout);
  });

  it("exits nonzero on a broken relative link", () => {
    const dir = createFixture(
      baseFixture({
        "sitekick-documentation/README.md": [
          "---",
          "description: Home page.",
          "---",
          "",
          "# Home",
          "",
          "See [Missing](guides/missing.md).",
        ].join("\n"),
      }),
    );
    const res = runCli(["--root", dir]);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /broken-link/);
  });

  it("exits nonzero on a broken heading anchor", () => {
    const dir = createFixture(
      baseFixture({
        "sitekick-documentation/README.md": [
          "---",
          "description: Home page.",
          "---",
          "",
          "# Home",
          "",
          "See [Bad anchor](guides/getting-started.md#nonexistent-section).",
        ].join("\n"),
      }),
    );
    const res = runCli(["--root", dir]);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /broken-anchor/);
  });

  it("exits nonzero on a cross-root relative link", () => {
    const dir = createFixture(
      baseFixture({
        "sitekick-documentation/README.md": [
          "---",
          "description: Home page.",
          "---",
          "",
          "# Home",
          "",
          "See [Studio](../sitekick-studio-documentation/README.md).",
        ].join("\n"),
      }),
    );
    const res = runCli(["--root", dir]);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /cross-root-link/);
  });

  it("exits nonzero on missing Markdown and HTML image assets", () => {
    const mdImgDir = createFixture(
      baseFixture({
        "sitekick-documentation/README.md": [
          "---",
          "description: Home page.",
          "---",
          "",
          "# Home",
          "",
          "![Missing](.gitbook/assets/nope.png)",
        ].join("\n"),
      }),
    );
    const mdImgRes = runCli(["--root", mdImgDir]);
    assert.equal(mdImgRes.status, 1);
    assert.match(mdImgRes.stdout, /broken-image/);

    const htmlImgDir = createFixture(
      baseFixture({
        "sitekick-documentation/README.md": [
          "---",
          "description: Home page.",
          "---",
          "",
          "# Home",
          "",
          '<img src=".gitbook/assets/missing.jpeg" alt="">',
        ].join("\n"),
      }),
    );
    const htmlImgRes = runCli(["--root", htmlImgDir]);
    assert.equal(htmlImgRes.status, 1);
    assert.match(htmlImgRes.stdout, /broken-image/);
  });

  it("exits nonzero on invalid YAML frontmatter", () => {
    const unclosedDir = createFixture(
      baseFixture({
        "sitekick-documentation/README.md": "---\ndescription: Unclosed\n\n# Home\n",
      }),
    );
    const unclosedRes = runCli(["--root", unclosedDir]);
    assert.equal(unclosedRes.status, 1);
    assert.match(unclosedRes.stdout, /invalid-frontmatter/);

    const badSyntaxDir = createFixture(
      baseFixture({
        "sitekick-documentation/README.md": "---\nnot valid yaml line\n---\n\n# Home\n",
      }),
    );
    const badSyntaxRes = runCli(["--root", badSyntaxDir]);
    assert.equal(badSyntaxRes.status, 1);
    assert.match(badSyntaxRes.stdout, /invalid-frontmatter/);
  });

  it("exits nonzero on UTF-8 mojibake, U+FFFD, and invalid UTF-8 bytes", () => {
    const mojibakeDir = createFixture(
      baseFixture({
        "sitekick-documentation/README.md": [
          "---",
          "description: Home page.",
          "---",
          "",
          "# Home",
          "",
          "Open **Activity** â†’ **Refresh activity**.",
        ].join("\n"),
      }),
    );
    const mojibakeRes = runCli(["--root", mojibakeDir]);
    assert.equal(mojibakeRes.status, 1);
    assert.match(mojibakeRes.stdout, /encoding-mojibake/);

    const fffdDir = createFixture(
      baseFixture({
        "sitekick-documentation/README.md": "---\ndescription: Home page.\n---\n\n# Home\n\nBroken \uFFFD char.\n",
      }),
    );
    const fffdRes = runCli(["--root", fffdDir]);
    assert.equal(fffdRes.status, 1);
    assert.match(fffdRes.stdout, /encoding-mojibake/);

    const badUtf8Dir = createFixture(
      baseFixture({
        "sitekick-documentation/README.md": Buffer.from([0x23, 0x20, 0x80, 0xff, 0x0a]),
      }),
    );
    const badUtf8Res = runCli(["--root", badUtf8Dir]);
    assert.equal(badUtf8Res.status, 1);
    assert.match(badUtf8Res.stdout, /invalid-utf8/);
  });

  it("warns on untouched baseline legacy articles but fails when modified", () => {
    const dir = createFixture(
      baseFixture({
        "sitekick-documentation/README.md": "# Legacy page without frontmatter\n",
        "scripts/docs-validation-baseline.json": JSON.stringify({
          missingFrontmatterOrDescription: ["sitekick-documentation/README.md"],
        }),
      }),
    );

    // Initialize git repo and commit baseline state
    execFileSync("git", ["init"], { cwd: dir, stdio: "ignore" });
    execFileSync("git", ["config", "user.email", "test@example.com"], { cwd: dir, stdio: "ignore" });
    execFileSync("git", ["config", "user.name", "Test"], { cwd: dir, stdio: "ignore" });
    execFileSync("git", ["add", "."], { cwd: dir, stdio: "ignore" });
    execFileSync("git", ["commit", "-m", "initial"], { cwd: dir, stdio: "ignore" });

    // Untouched legacy file -> warning, exit 0
    const cleanRes = runCli(["--root", dir]);
    assert.equal(cleanRes.status, 0, cleanRes.stdout);
    assert.match(cleanRes.stdout, /\[WARN\].*missing-frontmatter/);

    // Modify the legacy file without adding frontmatter -> error, exit 1
    writeFileSync(path.join(dir, "sitekick-documentation/README.md"), "# Legacy page edited\n", "utf8");
    const editedRes = runCli(["--root", dir]);
    assert.equal(editedRes.status, 1);
    assert.match(editedRes.stdout, /\[ERROR\].*missing-frontmatter/);
  });

  it("flags gitbook-docs.yaml drift as a warning (and error under --strict)", () => {
    const dir = createFixture(
      baseFixture({
        "gitbook-docs.yaml": [
          "$schema: https://api.gitbook.com/gitbook-docs.yaml",
          "site:",
          "  title: Sitekick Documentation",
          "  structure:",
          "    - type: space",
          "      content:",
          "        directory: ./sitekick-documentation",
          "",
        ].join("\n"),
      }),
    );
    const warnRes = runCli(["--root", dir]);
    assert.equal(warnRes.status, 0, warnRes.stdout);
    assert.match(warnRes.stdout, /\[WARN\].*gitbook-config-drift/);

    const strictRes = runCli(["--root", dir, "--strict"]);
    assert.equal(strictRes.status, 1);
    assert.match(strictRes.stdout, /\[ERROR\].*gitbook-config-drift/);
  });
});

describe("current repository verification", () => {
  it("reports the 11 missing-frontmatter articles, 1 hidden article missing description, and gitbook-docs.yaml drift", () => {
    const result = validateDocs({ repoRoot: REPO_ROOT });
    assert.deepEqual(result.contentRoots, ["sitekick-documentation", "sitekick-studio-documentation"]);

    const errors = result.issues.filter((i) => i.severity === "error");
    assert.equal(errors.length, 0, `Expected 0 errors, got: ${JSON.stringify(errors, null, 2)}`);

    const missingFm = result.issues.filter((i) => i.code === "missing-frontmatter");
    const missingDesc = result.issues.filter((i) => i.code === "missing-description");
    const drift = result.issues.filter((i) => i.code === "gitbook-config-drift");

    assert.equal(missingFm.length, 11);
    assert.equal(result.issues.filter((i) => i.code === "stale-baseline-entry").length, 0);
    assert.equal(missingDesc.length, 1);
    assert.equal(
      missingDesc[0].file,
      "sitekick-documentation/page-seo-optimizing-your-web-pages-in-sitekick-ai/seo-strategy-sitekick.ai-ai-seo-blog-writer.md",
    );
    assert.equal(drift.length, 1);
    assert.equal(drift[0].file, "gitbook-docs.yaml");
    assert.ok(result.stats.elapsedMs < 15000, `Validation took too long: ${result.stats.elapsedMs}ms`);
  });
});
