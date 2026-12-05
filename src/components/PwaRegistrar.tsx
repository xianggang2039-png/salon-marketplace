"use client";
import { useEffect } from "react";

/** Register the app shell on every visit so install prompts and push notifications share one worker. */
export default function PwaRegistrar() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // The site remains fully usable in browsers that disallow workers in embedded previews.
    });
  }, []);
  return null;
}
