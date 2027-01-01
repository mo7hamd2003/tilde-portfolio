"use client";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { sendPrefill } from "@/lib/prefill";

// Opens the contact form with the project type already chosen.
export function AskButton({ type, className, children }: { type: string; className: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        sendPrefill({ type });
        router.push("/contact");
      }}
    >
      {children}
    </button>
  );
}
