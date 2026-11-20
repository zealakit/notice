import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

const container = document.getElementById("root");

if (container) {
  createRoot(container).render(
    <StrictMode>
      <main>
        <h1>@zealakit/notice-react</h1>
        <p>Example content arrives in plan 08.</p>
      </main>
    </StrictMode>,
  );
}
