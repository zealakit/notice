import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { act } from "@testing-library/react";
import { test } from "node:test";
import { createElement as h } from "react";
import { hydrateRoot } from "react-dom/client";
import { fileURLToPath, pathToFileURL } from "node:url";

const dist = join(
  fileURLToPath(new URL("../dist", import.meta.url)),
  "index.js",
);
const entry = pathToFileURL(dist).href;
const cwd = fileURLToPath(new URL("..", import.meta.url));

const PAGE = `(m, h) => h("div", null,
  h(m.ToastRegion, { label: "Alerts" }),
  h(m.Alert.Root, { intent: "error", duration: 5000 }, h(m.Alert.Title, null, "Heads up"), h(m.Alert.Close)),
  h(m.Banner.Root, { label: "Sale" }, h(m.Banner.Title, null, "Big sale"), h(m.Banner.Progress)))`;

function serverHtml(): string {
  const script = `
    if (typeof globalThis.window !== "undefined" || typeof globalThis.document !== "undefined") {
      throw new Error("the SSR check must run without DOM globals");
    }
    const { renderToString } = await import("react-dom/server");
    const { createElement: h } = await import("react");
    const m = await import(${JSON.stringify(entry)});
    m.toast("ignored on the server");
    process.stdout.write(JSON.stringify(renderToString((${PAGE})(m, h))));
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
});

test("the server markup hydrates with no errors or warnings", async () => {
  const html = serverHtml();
  const m = (await import(entry)) as Record<string, never>;
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);
  const errors: string[] = [];
  const warns: string[] = [];
  const originalError = console.error;
  const originalWarn = console.warn;
  console.error = (...args: unknown[]) =>
    void errors.push(args.map(String).join(" "));
  console.warn = (...args: unknown[]) =>
    void warns.push(args.map(String).join(" "));
  try {
    const page = new Function(`return ${PAGE}`)() as (
      m: unknown,
      h: unknown,
    ) => never;
    await act(async () => {
      hydrateRoot(container, page(m, h));
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(warns, []);
    assert.equal(container.querySelectorAll("[data-notice-alert]").length, 1);
    // After hydration the timers start and the Title registers.
    assert.equal(
      container
        .querySelector("[data-notice-alert]")
        ?.getAttribute("data-state"),
      "open",
    );
  } finally {
    console.error = originalError;
    console.warn = originalWarn;
    container.remove();
  }
});
