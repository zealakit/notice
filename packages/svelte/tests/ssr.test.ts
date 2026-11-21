import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { afterEach, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { hydrate, unmount } from "svelte";
import Page from "./fixtures/page.svelte";
import { settle } from "./support/mount.ts";

const cwd = fileURLToPath(new URL("..", import.meta.url));
const fixture = pathToFileURL(
  join(cwd, "tests", "fixtures", "page.svelte"),
).href;
const loader = join(cwd, "tests", "ssr-loader.ts");

function serverHtml(): string {
  const script = `
    if (typeof globalThis.window !== "undefined" || typeof globalThis.document !== "undefined") {
      throw new Error("the SSR check must run without DOM globals");
    }
    const { render } = await import("svelte/server");
    const page = (await import(${JSON.stringify(fixture)})).default;
    const { toast } = await import(${JSON.stringify(pathToFileURL(join(cwd, "dist", "index.js")).href)});
    toast("ignored on the server");
    process.stdout.write(JSON.stringify(render(page, { props: {} }).body));
  `;
  return JSON.parse(
    execFileSync(
      process.execPath,
      ["--import", loader, "--input-type=module", "-e", script],
      {
        cwd,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      },
    ),
  );
}

afterEach(() => document.body.replaceChildren());

test("the server renders region, alert and banner without a DOM, and no toasts", () => {
  const html = serverHtml();
  assert.match(
    html,
    /<section[^>]*role="region"[^>]*aria-label="Alerts \(F8\)"/,
  );
  assert.match(html, /role="alert"/);
  assert.match(html, /data-notice-banner/);
  assert.match(html, /aria-label="Sale"|aria-labelledby/);
  assert.match(html, /data-empty/);
  assert.doesNotMatch(html, /<li/);
  assert.equal(serverHtml(), html); // deterministic, including generated ids
});

test("the server markup hydrates with no mismatch warnings", async () => {
  const html = serverHtml();
  const target = document.createElement("div");
  target.innerHTML = html;
  document.body.append(target);
  const messages: string[] = [];
  const { warn, error } = console;
  console.warn = (...args: unknown[]) =>
    void messages.push(args.map(String).join(" "));
  console.error = (...args: unknown[]) =>
    void messages.push(args.map(String).join(" "));
  try {
    const app = hydrate(Page, { target, props: {} });
    await settle();
    assert.deepEqual(messages, []);
    assert.equal(target.querySelectorAll("[data-notice-alert]").length, 1);
    void unmount(app);
  } finally {
    console.warn = warn;
    console.error = error;
  }
});
