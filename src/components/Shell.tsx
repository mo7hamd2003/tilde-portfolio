"use client";
import { useEffect } from "react";
import { initSound } from "./tilly/sound";

// Things every page needs once the app is running.
export function Shell() {
  useEffect(() => {
    // tells the head script in layout.tsx that the app started
    document.documentElement.dataset.ready = "";
    return initSound();
  }, []);
  return null;
}
