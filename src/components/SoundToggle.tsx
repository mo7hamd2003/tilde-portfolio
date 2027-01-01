"use client";
import { useEffect, useState } from "react";
import { isMuted, onMuteChange, setMuted } from "./tilly/sound";

export function SoundToggle() {
  const [muted, set] = useState(false);
  useEffect(() => {
    const off = onMuteChange(set);
    set(isMuted());
    return off;
  }, []);
  return (
    <button
      type="button"
      aria-label="Sound"
      aria-pressed={!muted}
      title={muted ? "Sound off" : "Sound on"}
      onClick={() => setMuted(!muted)}
      className="grid size-11 place-items-center rounded-full border border-white/15 text-white/70 transition hover:text-lime"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9v6h4l5 4V5L8 9H4z" />
        {muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M16.5 8.5a5 5 0 010 7M19 6a9 9 0 010 12" />}
      </svg>
    </button>
  );
}
