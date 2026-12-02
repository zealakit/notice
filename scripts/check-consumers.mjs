#!/usr/bin/env node
// Isolated-consumer check (plan 10 §4): install the PACKED adapter tarballs into clean temp
// projects, with the framework peers at their declared floor and at latest, and prove that what
// users get actually works: no Core on disk, one shared default store across vendored copies,
// server rendering for React, Vue and Svelte, types that compile with skipLibCheck off, and
// (latest peers only) a Next.js App Router build against the packed React tarball.
// Needs `pnpm pack:packages` first and network access (peers and `next` come from the npm registry).
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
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
const artifactsList = readdirSync(existsSync(artifacts) ? artifacts : root);
const coreTarballFile = artifactsList.find(
  (f) => /^zealakit-notice-\d/.test(f) && f.endsWith(".tgz"),
);
const coreTarball = coreTarballFile ? join(artifacts, coreTarballFile) : null;
const tarballs = adapters.map((name) => {
  const file = artifactsList.find(
    (f) => f.startsWith(`zealakit-notice-${name}-`) && f.endsWith(".tgz"),
  );
  return file ? join(artifacts, file) : null;
});
if (!coreTarball || tarballs.some((file) => file === null)) {
  console.error(
    "✗ Packed tarballs not found in artifacts/. Run `pnpm pack:packages` first.",
  );
  process.exit(1);
}
const allTarballs = [coreTarball, ...tarballs];

const reactTarball = tarballs[adapters.indexOf("react")];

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
    nextjs: true,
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

const NEXT_LAYOUT = `import type { ReactNode } from "react";
import { Toaster } from "./toaster";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
`;

const NEXT_TOASTER = `"use client";

import { ToastRegion } from "@zealakit/notice-react";

export function Toaster() {
  return <ToastRegion />;
}
`;

const NEXT_TRIGGER = `"use client";

import { toast } from "@zealakit/notice-react";

export function Trigger() {
  return (
    <button type="button" onClick={() => toast("From the client")}>
      Toast
    </button>
  );
}
`;

const NEXT_PAGE = `import { AlertRoot, AlertTitle } from "@zealakit/notice-react";
import { Trigger } from "./trigger";

export default function Page() {
  return (
    <main>
      <AlertRoot intent="error" data-server-rendered="">
        <AlertTitle>Packed tarball alert</AlertTitle>
      </AlertRoot>
      <Trigger />
    </main>
  );
}
`;

const NEXT_PAGE_DOTTED = `import { Alert } from "@zealakit/notice-react";
import { Trigger } from "./trigger";

export default function Page() {
  return (
    <main>
      <Alert.Root intent="error" data-server-rendered="">
        <Alert.Title>Packed tarball alert</Alert.Title>
      </Alert.Root>
      <Trigger />
    </main>
  );
}
`;

const run = (file, args, cwd, options = {}) =>
  execFileSync(file, args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    ...options,
  });

const fail = (message) => {
  throw new Error(message);
};

const assertNextHtml = (dir) => {
  const htmlPath = join(dir, ".next", "server", "app", "index.html");
  if (!existsSync(htmlPath)) {
    fail(
      `Next.js prerendered HTML missing at ${htmlPath}. The build may not have produced a static page.`,
    );
  }
  const html = readFileSync(htmlPath, "utf8");
  if (!/role="region"/.test(html)) {
    fail('Next.js HTML is missing role="region" for ToastRegion.');
  }
  if (!/Notifications \(F8\)/.test(html)) {
    fail(
      'Next.js HTML is missing aria-label "Notifications (F8)" on the region.',
    );
  }
  if (
    !/role="alert"/.test(html) ||
    !/data-notice-alert/.test(html) ||
    !/Packed tarball alert/.test(html)
  ) {
    fail(
      "Next.js HTML is missing the server-rendered Alert markup (role=alert, data-notice-alert, title).",
    );
  }
  if (/<li[\s>]/.test(html)) {
    fail(
      "Next.js HTML contains <li>: the empty ToastRegion must not prerender toast items.",
    );
  }
  console.log(
    "✓ Next.js App Router build: region + Alert in prerendered HTML, no <li>",
  );
};

const writeNextApp = (dir, pageSource) => {
  mkdirSync(join(dir, "app"), { recursive: true });
  writeFileSync(join(dir, "app", "layout.tsx"), NEXT_LAYOUT);
  writeFileSync(join(dir, "app", "toaster.tsx"), NEXT_TOASTER);
  writeFileSync(join(dir, "app", "page.tsx"), pageSource);
  writeFileSync(join(dir, "app", "trigger.tsx"), NEXT_TRIGGER);
  writeFileSync(
    join(dir, "next.config.mjs"),
    '/** @type {import("next").NextConfig} */\nconst nextConfig = { transpilePackages: ["@zealakit/notice-react"] };\nexport default nextConfig;\n',
  );
  writeFileSync(
    join(dir, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        target: "ES2022",
        lib: ["dom", "dom.iterable", "esnext"],
        allowJs: false,
        skipLibCheck: true,
        strict: true,
        noEmit: true,
        esModuleInterop: true,
        module: "esnext",
        moduleResolution: "bundler",
        resolveJsonModule: true,
        isolatedModules: true,
        jsx: "react-jsx",
        incremental: true,
        plugins: [{ name: "next" }],
      },
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
      exclude: ["node_modules"],
    }),
  );
};

const runNextConsumer = (dir) => {
  console.log("▶ Next.js App Router consumer (packed @zealakit/notice-react)");
  run(
    "npm",
    [
      "install",
      "--no-audit",
      "--no-fund",
      "--loglevel=error",
      "next@15",
      "react@19",
      "react-dom@19",
      "typescript@5.9",
      "@types/node@22",
      "@types/react@19",
      "@zealakit/ui-engine@^1.0.0-beta.1",
      coreTarball,
      reactTarball,
    ],
    dir,
  );

  writeNextApp(dir, NEXT_PAGE);
  try {
    process.stdout.write(run("npx", ["next", "build"], dir));
  } catch (error) {
    const text =
      `${error.stdout ?? ""}${error.stderr ?? ""}${error.message ?? ""}`.trim();
    fail(
      `Next.js build against the packed tarball failed:\n${text
        .split("\n")
        .slice(0, 40)
        .join("\n")}`,
    );
  }
  assertNextHtml(dir);

  // Negative control: Server Components cannot dot into a client module export.
  writeFileSync(join(dir, "app", "page.tsx"), NEXT_PAGE_DOTTED);
  rmSync(join(dir, ".next"), { recursive: true, force: true });
  let dottedFailed = false;
  try {
    run("npx", ["next", "build"], dir);
  } catch {
    dottedFailed = true;
  }
  if (!dottedFailed) {
    fail(
      "Negative control failed: Next.js build succeeded with <Alert.Root> in a Server Component; it must fail.",
    );
  }
  console.log(
    "✓ Next.js negative control: <Alert.Root> in a Server Component fails the build",
  );
};

let failed = false;
for (const { name, peers, nextjs } of matrix) {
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
        ...allTarballs,
        "@zealakit/ui-engine@^1.0.0-beta.1",
        ...peers,
        "typescript@5.9",
      ],
      dir,
    );

    if (!existsSync(join(dir, "node_modules", "@zealakit", "notice"))) {
      fail(
        "@zealakit/notice was not installed in node_modules/@zealakit/notice",
      );
    }
    for (const name of adapters) {
      if (
        existsSync(
          join(
            dir,
            "node_modules",
            "@zealakit",
            `notice-${name}`,
            "dist",
            "vendor",
            "core",
          ),
        )
      ) {
        fail(
          `@zealakit/notice-${name} still contains dist/vendor/core; Core must not be vendored`,
        );
      }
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

    if (nextjs) {
      runNextConsumer(dir);
    }
  } catch (error) {
    failed = true;
    const text =
      `${error.stdout ?? ""}${error.stderr ?? ""}${error.message ?? ""}`.trim();
    console.error(
      `✗ ${name} failed:\n${text.split("\n").slice(0, 40).join("\n")}`,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
process.exit(failed ? 1 : 0);
