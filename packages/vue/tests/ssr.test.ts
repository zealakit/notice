import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createSSRApp, h } from "vue";
import { settle } from "./support/mount.ts";

const dist = join(
  fileURLToPath(new URL("../dist", import.meta.url)),
  "index.js",
);
const entry = pathToFileURL(dist).href;
const cwd = fileURLToPath(new URL("..", import.meta.url));

const PAGE = `(m, h) => h("div", null, [
  h(m.ToastRegion, { label: "Alerts" }),
  h(m.Alert.Root, { intent: "error", duration: 5000 }, { default: () => [h(m.Alert.Title, null, () => "Heads up"), h(m.Alert.Close)] }),
  h(m.Banner.Root, { label: "Sale" }, { default: () => [h(m.Banner.Title, null, () => "Big sale"), h(m.Banner.Progress)] }),
])`;

function serverHtml(): string {
  const script = `
    if (typeof globalThis.window !== "undefined" || typeof globalThis.document !== "undefined") {
      throw new Error("the SSR check must run without DOM globals");
    }
    const { renderToString } = await import("vue/server-renderer");
    const { createSSRApp, h } = await import("vue");
    const m = await import(${JSON.stringify(entry)});
    m.toast("ignored on the server");
    const page = (${PAGE});
    process.stdout.write(JSON.stringify(await renderToString(createSSRApp({ render: () => page(m, h) }))));
  `;
  return JSON.parse(
    execFileSync(process.execPath, ["--input-type=module", "-e", script], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }),
  );
}

test("the server renders region, alert and banner without a DOM", () => {
  const html = serverHtml();
  assert.match(
    html,
    /<section[^>]*role="region"[^>]*aria-label="Alerts \(F8\)"/,
  );
  assert.match(html, /role="alert"/);
  assert.match(html, /data-notice-banner/);
  assert.match(html, /aria-label="Sale"/);
  assert.match(html, /data-empty/);
  assert.equal(serverHtml(), html); // deterministic, including generated ids
});

test("the server markup hydrates with no mismatch warnings", async () => {
  const html = serverHtml();
  const m = (await import(entry)) as Record<string, never>;
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);
  const messages: string[] = [];
  const { warn, error } = console;
  console.warn = (...args: unknown[]) =>
    void messages.push(args.map(String).join(" "));
  console.error = (...args: unknown[]) =>
    void messages.push(args.map(String).join(" "));
  try {
    const page = new Function(`return ${PAGE}`)() as (
      m: unknown,
      h: unknown,
    ) => never;
    const app = createSSRApp({ render: () => page(m, h) });
    app.mount(container);
    await settle();
    assert.deepEqual(messages, []);
    assert.equal(container.querySelectorAll("[data-notice-alert]").length, 1);
    app.unmount();
  } finally {
    console.warn = warn;
    console.error = error;
    container.remove();
  }
});
