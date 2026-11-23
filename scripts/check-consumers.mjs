#!/usr/bin/env node
// Isolated-consumer check (plan 10 §4): install the PACKED adapter tarballs into clean temp
// projects, with the framework peers at their declared floor and at latest, and prove that what
// users get actually works: no Core on disk, one shared default store across vendored copies,
// server rendering for React, Vue and Svelte, and types that compile with skipLibCheck off.
// Needs `pnpm pack:packages` first and network access (peers come from the npm registry).
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const artifacts = join(root, "artifacts");
const adapters = ["vanilla", "react", "vue", "svelte"];
const tarballs = adapters.map((name) => {
  const file = readdirSync(existsSync(artifacts) ? artifacts : root).find(
    (f) => f.startsWith(`zealakit-notice-${name}-`) && f.endsWith(".tgz"),
  );
  return file ? join(artifacts, file) : null;
});
if (tarballs.some((file) => file === null)) {
  console.error(
    "✗ Packed tarballs not found in artifacts/. Run `pnpm pack:packages` first.",
  );
  process.exit(1);
}

// The floors come from the adapters' peerDependencies; keep these in step with them.
const matrix = [
  {
    name: "peer floors",
    peers: [
      "react@18.2.0",
      "react-dom@18.2.0",
      "@types/react@18",
      "@types/react-dom@18",
      "vue@3.5.2",
      "svelte@5.26.0",
    ],
  },
  {
    name: "latest peers",
    peers: [
      "react@19",
      "react-dom@19",
      "@types/react@19",
      "@types/react-dom@19",
      "vue@3",
      "svelte@5",
    ],
  },
];

const RUNTIME = `
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { createSSRApp, h as vh } from "vue";
import { renderToString as vueRender } from "vue/server-renderer";
import * as vanilla from "@zealakit/notice-vanilla";
import * as react from "@zealakit/notice-react";
import * as vue from "@zealakit/notice-vue";
const must = (label, ok) => { if (!ok) { console.error("✗ " + label); process.exitCode = 1; } else console.log("✓ " + label); };
must("one default store across the vendored copies", vanilla.getDefaultToastStore() === react.getDefaultToastStore() && react.getDefaultToastStore() === vue.getDefaultToastStore());
const ids = new Set([vanilla.createToastStore().add({}), react.createToastStore().add({}), vue.createToastStore().add({}), vanilla.createToastStore().add({})]);
must("ids are unique across copies", ids.size === 4);
const html = renderToString(h(react.ToastRegion, { label: "Alerts" }));
must("React server render", /role="region"/.test(html) && /Alerts \\(F8\\)/.test(html) && !/<li/.test(html));
const vhtml = await vueRender(createSSRApp({ render: () => vh(vue.Alert.Root, { intent: "error" }, { default: () => vh(vue.Alert.Title, null, () => "Oops") }) }));
must("Vue server render", /role="alert"/.test(vhtml) && /Oops/.test(vhtml));
`;

const SVELTE = `
import { registerHooks } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { compile } from "svelte/compiler";
registerHooks({ load(url, ctx, next) { if (url.endsWith(".svelte")) { const filename = fileURLToPath(url); return { format: "module", source: compile(readFileSync(filename, "utf8"), { generate: "server", filename }).js.code, shortCircuit: true }; } return next(url, ctx); } });
const { render } = await import("svelte/server");
writeFileSync("page.svelte", '<script>import { Alert, ToastRegion } from "@zealakit/notice-svelte";</script><ToastRegion label="Alerts" /><Alert.Root intent="error"><Alert.Title>Oops</Alert.Title></Alert.Root>');
const body = render((await import("./page.svelte")).default).body;
if (/role="region"/.test(body) && /role="alert"/.test(body) && /Oops/.test(body)) console.log("✓ Svelte server render");
else { console.error("✗ Svelte server render"); process.exitCode = 1; }
`;

const TYPES = adapters
  .map(
    (name) =>
      `import * as ${name} from "@zealakit/notice-${name}";\nvoid ${name};`,
  )
  .join("\n");

const run = (file, args, cwd) =>
  execFileSync(file, args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });

let failed = false;
for (const { name, peers } of matrix) {
  const dir = mkdtempSync(join(tmpdir(), "notice-consumer-"));
  console.log(`\n▶ ${name}: ${peers.join(" ")}`);
  try {
    writeFileSync(
      join(dir, "package.json"),
      '{ "name": "consumer", "private": true, "type": "module" }',
    );
    run(
      "npm",
      [
        "install",
        "--no-audit",
        "--no-fund",
        "--loglevel=error",
        ...tarballs,
        ...peers,
        "typescript@5.9",
      ],
      dir,
    );

    if (existsSync(join(dir, "node_modules", "@zealakit", "notice-core"))) {
      throw new Error(
        "@zealakit/notice-core was installed: Core must be vendored, not a dependency",
      );
    }
    writeFileSync(join(dir, "runtime.mjs"), RUNTIME);
    writeFileSync(join(dir, "svelte.mjs"), SVELTE);
    writeFileSync(join(dir, "types.tsx"), `${TYPES}\n`);
    writeFileSync(
      join(dir, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          target: "ES2022",
          module: "ESNext",
          moduleResolution: "Bundler",
          strict: true,
          noEmit: true,
          skipLibCheck: false,
          jsx: "react-jsx",
          types: [],
          lib: ["ES2022", "DOM", "DOM.Iterable"],
        },
        files: ["types.tsx"],
      }),
    );

    process.stdout.write(run("node", ["runtime.mjs"], dir));
    process.stdout.write(run("node", ["svelte.mjs"], dir));
    run("npx", ["tsc", "-p", "tsconfig.json"], dir);
    console.log("✓ types compile with skipLibCheck off");
  } catch (error) {
    failed = true;
    const text =
      `${error.stdout ?? ""}${error.stderr ?? ""}${error.message ?? ""}`.trim();
    console.error(
      `✗ ${name} failed:\n${text.split("\n").slice(0, 15).join("\n")}`,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
process.exit(failed ? 1 : 0);
