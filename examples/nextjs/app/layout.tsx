import type { ReactNode } from "react";
import "./globals.css";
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
