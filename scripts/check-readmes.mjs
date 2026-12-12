#!/usr/bin/env node
// Verifies the README & localized docs system described in .agents/skills/readme-system/SKILL.md.
import { existsSync, lstatSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = "https://github.com/zealakit/notice/blob/main";
const locales = [
  "en-US",
  "vi-VN",
  "zh-CN",
  "ru-RU",
  "es-ES",
  "ja-JP",
  "lo-LA",
  "fr-FR",
  "de-DE",
];
const subpackages = ["core", "vanilla", "react", "vue", "svelte"];

const errors = [];
const fail = (message) => errors.push(message);

const strip = (text) =>
  text.replace(/```[\s\S]*?```/g, (block) => block.replace(/[^\n]/g, ""));

const headings = (text) =>
  [...text.matchAll(/^(#{1,6}) (.+)$/gm)].map(
    (match) => `${match[1]} ${match[2]}`,
  );

const codeBlocks = (text) =>
  [...text.matchAll(/```([^\n]*)\n([\s\S]*?)```/g)].map((m) => m[0]);

const tableShapes = (text) =>
  strip(text)
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) => (line.match(/(?<!\\)\|/g) ?? []).length);

const FIXED_CELL = /^[\s\p{N}\p{P}]*$/u;
const codeSpans = (text) =>
  [...text.matchAll(/`([^`]*)`/g)].map((match) => match[1]);

const tableCells = (text) =>
  strip(text)
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) => {
      const cells = line
        .split(/(?<!\\)\|/)
        .slice(1, -1)
        .map((cell) => cell.trim());
      return cells.map((cell) => {
        const spans = codeSpans(cell);
        const rest = cell.replace(/`[^`]*`/g, "");
        return FIXED_CELL.test(rest) ? { fixed: cell } : { spans };
      });
    });

const isBlockLine = (line) =>
  line.trim() === "" ||
  /^#{1,6}\s/.test(line) ||
  /^\s*[-*+]\s/.test(line) ||
  /^\s*\d+\.\s/.test(line) ||
  line.startsWith(">") ||
  line.startsWith("|") ||
  /^(-{3,}|\*{3,}|_{3,})\s*$/.test(line) ||
  line.startsWith("![");

function checkNoWrappedParagraphs(file, text) {
  const lines = strip(text).split("\n");
  for (let i = 0; i < lines.length - 1; i += 1) {
    const cur = lines[i];
    const next = lines[i + 1];
    if (!isBlockLine(cur) && !isBlockLine(next)) {
      fail(`${file}: hard-wrapped paragraph at line ${i + 1}`);
      break;
    }
  }
}

function checkCommon(file, text, h1Name, { requireNote = false } = {}) {
  const prose = strip(text);
  const proseNoInlineCode = prose.replace(/`[^`]*`/g, "");
  if (!text.startsWith(`# ${h1Name}\n`)) {
    fail(`${file}: H1 must be "# ${h1Name}"`);
  }
  if (/\]\((?!https?:\/\/|#|mailto:)/.test(proseNoInlineCode)) {
    fail(`${file}: relative link found`);
  }
  if (/!\[[^\]]*\]\((?!https?:\/\/)/.test(proseNoInlineCode)) {
    fail(`${file}: image must use an absolute URL`);
  }
  if (
    /\]\(https:\/\/github\.com\/zealakit\/notice\/blob\/main[^)]*\.(png|jpe?g|gif|svg)(?!\?raw=true)/.test(
      proseNoInlineCode,
    )
  ) {
    fail(`${file}: image URL must end with ?raw=true`);
  }
  if (requireNote && !prose.includes("> **Note**")) {
    fail(`${file}: missing > **Note**`);
  }
  if (/\bTODO\b/.test(proseNoInlineCode)) {
    fail(`${file}: contains TODO`);
  }
  checkNoWrappedParagraphs(file, text);
}

function checkTranslatedGroup(files, sourceFile, h1Name) {
  const texts = {};
  for (const file of files) {
    const path = join(root, file);
    if (!existsSync(path)) {
      fail(`${file} is missing`);
      continue;
    }
    texts[file] = readFileSync(path, "utf8");
  }

  const source = texts[sourceFile];
  if (!source) return;

  for (const file of files) {
    const text = texts[file];
    if (!text) continue;
    const prose = strip(text);
    checkCommon(file, text, h1Name, { requireNote: true });

    for (const target of files) {
      if (!text.includes(`](${base}/${target})`)) {
        fail(`${file}: language switcher misses ${target}`);
      }
    }

    if (file === sourceFile) continue;

    const same = (label, left, right) => {
      if (JSON.stringify(left) !== JSON.stringify(right)) {
        fail(`${file}: ${label} differ from ${sourceFile}`);
      }
    };
    same("headings", headings(strip(source)), headings(prose));
    same("code blocks", codeBlocks(source), codeBlocks(text));
    same("table shapes", tableShapes(source), tableShapes(prose));

    const sourceRows = tableCells(source);
    const rows = tableCells(text);
    for (const [index, sourceRow] of sourceRows.entries()) {
      const row = rows[index];
      if (!row) continue;
      for (const [cellIndex, sourceCell] of sourceRow.entries()) {
        const cell = row[cellIndex];
        if (!cell) continue;
        if (JSON.stringify(sourceCell) !== JSON.stringify(cell)) {
          fail(
            `${file}: table row ${index + 1} cell ${cellIndex + 1} differs from ${sourceFile}`,
          );
        }
      }
    }
  }
}

function checkSingleLineSwitcher(file, text, targets) {
  const line = text
    .split("\n")
    .find((candidate) =>
      targets.every((target) => candidate.includes(`](${base}/${target})`)),
    );
  if (!line) {
    fail(`${file}: language links must be on a single line`);
    return;
  }
  const expectedSeparatorCount = targets.length - 1;
  const actualSeparatorCount = (line.match(/ · /g) ?? []).length;
  if (actualSeparatorCount < expectedSeparatorCount) {
    fail(`${file}: language links on switcher line must be separated by " · "`);
  }
}

// 1. Legacy README_VI.md / README_CN.md must not exist
for (const dir of ["", ...subpackages.map((pkg) => `packages/${pkg}`)]) {
  for (const legacy of ["README_VI.md", "README_CN.md"]) {
    const rel = dir ? `${dir}/${legacy}` : legacy;
    if (existsSync(join(root, rel))) {
      fail(`${rel}: legacy translation file must be removed`);
    }
  }
}

// 2. Root README.md regular file (no docs/README.md)
const rootReadme = join(root, "README.md");
const overviewFiles = locales.map(
  (locale) => `docs/overview/overview.${locale}.md`,
);
const pkgOverviewFiles = subpackages.flatMap((pkg) =>
  locales.map((locale) => `docs/packages/${pkg}/overview.${locale}.md`),
);

if (existsSync(join(root, "docs/README.md"))) {
  fail("docs/README.md must not exist (keep README.md at root only)");
}
if (!existsSync(rootReadme)) {
  fail("README.md is missing");
} else {
  const stat = lstatSync(rootReadme);
  if (stat.isSymbolicLink() || !stat.isFile()) {
    fail("README.md must be a regular file at root (not a symlink)");
  }
  const readmeText = readFileSync(rootReadme, "utf8");
  checkCommon("README.md", readmeText, "Zealakit Notice", {
    requireNote: true,
  });
  for (const file of overviewFiles) {
    if (!readmeText.includes(`](${base}/${file})`)) {
      fail(`README.md: missing link to ${file}`);
    }
  }
  checkSingleLineSwitcher("README.md", readmeText, overviewFiles);
  for (const pkg of subpackages) {
    const pkgEnOverview = `docs/packages/${pkg}/overview.en-US.md`;
    if (!readmeText.includes(`](${base}/${pkgEnOverview})`)) {
      fail(`README.md: missing link to ${pkgEnOverview}`);
    }
  }
}

// 3. Root overview 9-locale parity
checkTranslatedGroup(
  overviewFiles,
  "docs/overview/overview.en-US.md",
  "Zealakit Notice",
);

// 4. Subpackages: 9-locale docs/packages/<pkg>/overview.<locale>.md + real npm card packages/<pkg>/README.md
for (const pkg of subpackages) {
  const pkgName = JSON.parse(
    readFileSync(join(root, "packages", pkg, "package.json"), "utf8"),
  ).name;
  const files = locales.map(
    (locale) => `docs/packages/${pkg}/overview.${locale}.md`,
  );
  checkTranslatedGroup(
    files,
    `docs/packages/${pkg}/overview.en-US.md`,
    pkgName,
  );

  const cardRel = `packages/${pkg}/README.md`;
  const cardAbs = join(root, cardRel);
  if (!existsSync(cardAbs)) {
    fail(`${cardRel} is missing`);
  } else {
    if (lstatSync(cardAbs).isSymbolicLink()) {
      fail(`${cardRel} must be a real file, not a symlink`);
    }
    const cardText = readFileSync(cardAbs, "utf8");
    checkCommon(cardRel, cardText, pkgName, { requireNote: true });
    for (const target of files) {
      if (!cardText.includes(`](${base}/${target})`)) {
        fail(`${cardRel}: missing link to ${target}`);
      }
    }
    checkSingleLineSwitcher(cardRel, cardText, files);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `README & docs check passed (${overviewFiles.length} root overviews, ${pkgOverviewFiles.length} package overviews, ${subpackages.length} npm cards, root README.md).`,
);
