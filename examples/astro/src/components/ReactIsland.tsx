import {
  AlertDescription,
  AlertRoot,
  AlertTitle,
  Toast,
  type ToastRecord,
  ToastRegion,
  toast,
  useToasts,
} from "@zealakit/notice-react";
import type { ReactNode } from "react";

function ToastCard({ toast: record }: { toast: ToastRecord<ReactNode> }) {
  return (
    <Toast.Root toast={record}>
      <Toast.Title />
      <Toast.Description />
      {record.dismissible && <Toast.Close>×</Toast.Close>}
      <Toast.Progress />
    </Toast.Root>
  );
}

/** The one ToastRegion on the page: toasts from every island land here. */
export function ReactIsland() {
  const { toasts } = useToasts();
  return (
    <section className="demo" aria-labelledby="h-react">
      <h2 id="h-react">React island</h2>
      <p>Owns the only region. {toasts.length} toast(s) visible.</p>
      <AlertRoot intent="info">
        <AlertTitle>React Alert (server-rendered)</AlertTitle>
        <AlertDescription>
          Part of the Astro HTML, hydrated by React.
        </AlertDescription>
      </AlertRoot>
      <div className="row">
        <button type="button" onClick={() => toast.info("Hello from React")}>
          toast() from React
        </button>
      </div>
      <ToastRegion>{(record) => <ToastCard toast={record} />}</ToastRegion>
    </section>
  );
}
