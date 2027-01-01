"use client";
import { usePathname } from "next/navigation";

export function ReplayIntro() {
  const path = usePathname();
  const replay = () => {
    if (path === "/") return window.dispatchEvent(new Event("tt:intro"));
    // the intro lives on the home page: ask the head script there to play it
    try { sessionStorage.setItem("tt-intro-replay", "1"); } catch {}
    location.assign("/");
  };
  return (
    <button type="button" onClick={replay} className="text-white/75 hover:text-lime">
      Replay intro
    </button>
  );
}
