import assert from "node:assert/strict";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, test } from "node:test";
import { createElement as h } from "react";
import { createToastStore, Toast, ToastRegion } from "../dist/index.js";

afterEach(cleanup);

function custom(
  content: (toast: never) => unknown,
  record: Record<string, unknown> = { title: "T" },
) {
  const store = createToastStore<never>({ duration: 60_000 });
  const view = render(h(ToastRegion, { store, children: content } as never));
  act(() => void store.add({ id: "a", ...record } as never));
  return { store, ...view };
}

test("every part carries its documented attributes", () => {
  const { container } = custom(
    (toast: never) =>
      h(
        Toast.Root,
        { toast },
        h(Toast.Title),
        h(Toast.Description),
        h(Toast.Action),
        h(Toast.Close, { label: "Hide" }),
        h(Toast.Progress),
      ),
    {
      title: "T",
      description: "D",
      action: { label: "Undo", altText: "Undo it" },
    },
  );
  const root = container.querySelector("[data-notice-toast]") as HTMLElement;
  assert.equal(root.tagName, "LI");
  assert.equal(root.id, "notice-toast-a");
  assert.equal(root.getAttribute("tabindex"), "0");
  assert.equal(root.getAttribute("data-state"), "open");
  const part = (name: string) =>
    container.querySelector(`[data-notice-part=${name}]`) as HTMLElement;
  assert.equal(part("title").id, "notice-title-a");
  assert.equal(part("description").id, "notice-description-a");
  assert.equal(part("action").tagName, "BUTTON");
  assert.equal(part("action").getAttribute("type"), "button");
  assert.equal(part("close").getAttribute("aria-label"), "Hide");
  assert.equal(part("progress").getAttribute("aria-hidden"), "true");
  assert.equal(part("progress").getAttribute("data-timer"), "running");
});

test("default content comes from the record; explicit children win; null renders empty", () => {
  const { container } = custom(
    (toast: never) =>
      h(
        Toast.Root,
        { toast },
        h(Toast.Title, null, "Override"),
        h(Toast.Description, null, null),
        h(Toast.Action, { altText: "Undo" }),
      ),
    { title: "T", description: "D", action: { label: "Undo", altText: "x" } },
  );
  const text = (name: string) =>
    container.querySelector(`[data-notice-part=${name}]`)?.textContent;
  assert.equal(text("title"), "Override");
  assert.equal(text("description"), "");
  assert.equal(text("action"), "Undo");
});

test("Title and Description with no content render nothing, so labelledby stays absent", () => {
  const { container } = custom(
    (toast: never) =>
      h(Toast.Root, { toast }, h(Toast.Title), h(Toast.Description)),
    {},
  );
  const root = container.querySelector("[data-notice-toast]") as HTMLElement;
  assert.equal(container.querySelector("[data-notice-part=title]"), null);
  assert.equal(root.hasAttribute("aria-labelledby"), false);
  assert.equal(root.hasAttribute("aria-describedby"), false);
});

test("labelledby appears only with a Title", () => {
  const { container } = custom(
    (toast: never) => h(Toast.Root, { toast }, h(Toast.Title)),
    { title: "T" },
  );
  assert.equal(
    container
      .querySelector("[data-notice-toast]")
      ?.getAttribute("aria-labelledby"),
    "notice-title-a",
  );
});

test("Action without a record action renders nothing unless given children", () => {
  const { container } = custom((toast: never) =>
    h(
      Toast.Root,
      { toast },
      h(Toast.Action, { altText: "x" }),
      h(Toast.Action, { altText: "y", id: "own" }, "Go"),
    ),
  );
  assert.equal(container.querySelectorAll("button").length, 1);
  assert.equal(container.querySelector("#own")?.textContent, "Go");
});

test("Close is hidden for a non-dismissible toast", () => {
  const { container } = custom(
    (toast: never) => h(Toast.Root, { toast }, h(Toast.Close)),
    { dismissible: false },
  );
  const close = container.querySelector(
    "[data-notice-part=close]",
  ) as HTMLElement;
  assert.equal(close.hasAttribute("hidden"), true);
  assert.equal(close.getAttribute("aria-hidden"), "true");
});

test("asChild renders the consumer's element with Core's props", () => {
  const { container } = custom(
    (toast: never) =>
      h(
        Toast.Root,
        { toast },
        h(Toast.Title, { asChild: true }, h("h3", { className: "mine" })),
      ),
    { title: "Heading" },
  );
  const heading = container.querySelector("h3") as HTMLElement;
  assert.equal(heading.getAttribute("data-notice-part"), "title");
  assert.equal(heading.className, "mine");
});

test("native props and refs pass through a part", () => {
  const ref = { current: null as HTMLElement | null };
  const { container } = custom((toast: never) =>
    h(
      Toast.Root,
      { toast, className: "root", "data-extra": "1", ref } as never,
      h(Toast.Title, { className: "t" }),
    ),
  );
  const root = container.querySelector("[data-notice-toast]") as HTMLElement;
  assert.equal(root.className, "root");
  assert.equal(root.getAttribute("data-extra"), "1");
  assert.equal(ref.current, root);
});

test("Root accepts an id and finds the record itself", () => {
  const store = createToastStore<never>({ duration: 60_000 });
  const { container } = render(
    h(ToastRegion, {
      store,
      children: (toast: { id: string }) =>
        h(Toast.Root, { id: toast.id }, h(Toast.Title)),
    } as never),
  );
  act(() => void store.add({ id: "z", title: "By id" } as never));
  assert.equal(
    container.querySelector("[data-notice-part=title]")?.textContent,
    "By id",
  );
});

test("a part outside a region throws a clear error", () => {
  const original = console.error;
  console.error = () => {};
  try {
    assert.throws(
      () => render(h(Toast.Root, { id: "x" })),
      /\[notice-react\] <Toast.Root> must be rendered inside <ToastRegion>/,
    );
    assert.throws(
      () => render(h(Toast.Title)),
      /\[notice-react\] <Toast.Title> must be rendered inside <ToastRegion>/,
    );
  } finally {
    console.error = original;
  }
});

test("Root without a toast or id throws", () => {
  const original = console.error;
  console.error = () => {};
  try {
    const store = createToastStore<never>({ duration: 60_000 });
    const view = render(
      h(ToastRegion, { store, children: () => h(Toast.Root, {}) } as never),
    );
    assert.throws(
      () => act(() => void store.add({})),
      /needs a `toast` or an `id`/,
    );
    view.unmount();
  } finally {
    console.error = original;
  }
});
