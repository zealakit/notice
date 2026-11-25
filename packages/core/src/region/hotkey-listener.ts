/**
 * One `keydown` listener per document for notice's toast hotkey (NP2).
 *
 * Every region used to add its own `document` listener, so three toast regions
 * meant three listeners and one key press could be handled more than once. This
 * registry keeps a module-local `WeakMap<Document, …>`: one listener, many
 * subscribers, removed with the last one.
 *
 * The hotkey is notice **product** behaviour — a page-wide "jump to
 * notifications" key, like Sonner's — so it is not gated by the engine's
 * `getOwningRegion` (X17): it must work from inside a grid or an editor too.
 */

type Handler = (event: KeyboardEvent) => boolean;

type Entry = {
  listener: (event: KeyboardEvent) => void;
  handlers: Set<Handler>;
};

const documents = new WeakMap<Document, Entry>();

/**
 * Subscribe to the document's shared hotkey listener.
 *
 * @param doc The document that owns the region.
 * @param handler Called for every keydown in registration order; return `true`
 *   when it handled the key (later handlers are then skipped).
 * @returns A function that unsubscribes this handler; idempotent.
 */
export function addDocumentHotkey(doc: Document, handler: Handler): () => void {
  let entry = documents.get(doc);
  if (entry === undefined) {
    const handlers = new Set<Handler>();
    const listener = (event: KeyboardEvent): void => {
      for (const candidate of handlers) {
        if (candidate(event)) {
          return;
        }
      }
    };
    entry = { listener, handlers };
    documents.set(doc, entry);
    doc.addEventListener("keydown", listener);
  }
  entry.handlers.add(handler);

  let removed = false;
  return () => {
    if (removed) {
      return;
    }
    removed = true;
    const current = documents.get(doc);
    if (current === undefined) {
      return;
    }
    current.handlers.delete(handler);
    if (current.handlers.size === 0) {
      doc.removeEventListener("keydown", current.listener);
      documents.delete(doc);
    }
  };
}
