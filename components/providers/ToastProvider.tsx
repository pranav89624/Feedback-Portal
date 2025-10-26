"use client";

import { Toaster } from "react-hot-toast";

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: "#0f1729",
          color: "#f8fafc",
          border: "1px solid rgba(148, 163, 184, 0.18)",
        },
        success: {
          iconTheme: {
            primary: "#34d399",
            secondary: "#0f1729",
          },
        },
        error: {
          iconTheme: {
            primary: "#f87171",
            secondary: "#0f1729",
          },
        },
      }}
    />
  );
}
