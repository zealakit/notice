import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, posix, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, "artifacts");
const packages = [
  "@zealakit/notice",
  "@zealakit/notice-vanilla",
  "@zealakit/notice-react",
  "@zealakit/notice-vue",
  "@zealakit/notice-svelte",
];

const FORBIDDEN_PROTOCOL_RE = /^(?:workspace|link|file):/;
const DEP_FIELDS = ["dependencies", "peerDependencies", "optionalDependencies"];

function fail(message) {
  console.error(`pack-packages: ${message}`);
  process.exit(1);
}

function walkFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walkFiles(full) : [full];
  });
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, COPYFILE_DISABLE: "1" },
  });
  if (result.status !== 0) {
    fail(
      `${command} ${args.join(" ")} failed:\n${result.stderr || result.stdout}`,
    );
  }
  return result.stdout;
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const name of packages) {
  const result = spawnSync(
    "pnpm",
    ["--filter", name, "pack", "--pack-destination", output],
    { cwd: root, stdio: "inherit" },
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

for (const file of readdirSync(output)) {
  if (!file.endsWith(".tgz")) {
    continue;
  }
  const tarball = join(output, file);
  const listing = run("tar", ["-tzf", tarball], root)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (listing.some((entry) => entry.includes("dist/vendor/core"))) {
    fail(`${file} contains forbidden dist/vendor/core`);
  }

  const stage = mkdtempSync(join(tmpdir(), "pack-strip-"));
  try {
    run("tar", ["-xzf", tarball, "-C", stage], root);
    const manifestPath = join(stage, "package", "package.json");
    if (!existsSync(manifestPath)) {
      fail(`${file} is missing package/package.json`);
    }
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    delete manifest.devDependencies;

    for (const field of DEP_FIELDS) {
      for (const [dep, range] of Object.entries(manifest[field] ?? {})) {
        if (typeof range === "string" && FORBIDDEN_PROTOCOL_RE.test(range)) {
          fail(`${file}: ${field}.${dep} has forbidden protocol "${range}"`);
        }
      }
    }

    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    const files = walkFiles(join(stage, "package"))
      .filter((entry) => statSync(entry).isFile())
      .map((entry) => relative(stage, entry).split(sep).join(posix.sep))
      .sort();
    const listFile = join(stage, ".tar-files");
    writeFileSync(listFile, `${files.join("\n")}\n`);
    rmSync(tarball, { force: true });
    run("tar", ["-czf", tarball, "-C", stage, "-T", listFile], root);
    console.log(`packed ${file} (devDependencies stripped)`);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
