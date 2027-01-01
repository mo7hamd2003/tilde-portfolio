"use client";

export function ReplayIntro() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event("tt:intro"))} className="text-white/75 hover:text-lime">
      Replay intro
    </button>
  );
}
