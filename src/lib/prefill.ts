// What a visitor chose (in the intro, the quiz or on a service page), carried to the
// contact form for the rest of the session.
export type Prefill = { type?: string; message?: string; timeline?: string };

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const KEY = "tt-prefill";
const FIELDS = ["type", "message", "timeline"] as const;

export function readPrefill(store: Store): Prefill {
  try {
    const saved = JSON.parse(store.getItem(KEY) || "{}") || {};
    return Object.fromEntries(FIELDS.flatMap((k) => (typeof saved[k] === "string" ? [[k, saved[k]]] : [])));
  } catch {
    return {};
  }
}

export function savePrefill(store: Store, choice: Prefill) {
  try { store.setItem(KEY, JSON.stringify({ ...readPrefill(store), ...choice })); } catch {}
}

export function clearPrefill(store: Store) {
  try { store.removeItem(KEY); } catch {}
}

// In the browser: remember the choice, and tell a form that is already on screen.
export function sendPrefill(choice: Prefill) {
  try { savePrefill(sessionStorage, choice); } catch {}
  window.dispatchEvent(new CustomEvent("tt:prefill", { detail: choice }));
}
