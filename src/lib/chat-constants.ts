export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/miprimerajedrez-chat";

export const OPEN_CHAT_EVENT = "mpa-open-chat";

export function openChessChat(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export type AcademyTabId = "movements" | "puzzles" | "simulator";

export function scrollToAcademy(opts?: { tab?: AcademyTabId }) {
  if (typeof window === "undefined") return;
  if (opts?.tab) {
    window.dispatchEvent(new CustomEvent("mpa-select-academy", { detail: opts }));
  }
  const el = document.getElementById("entrenador-ajedrez");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export function scrollToBoardSelector() {
  if (typeof window === "undefined") return;
  const el = document.getElementById("selector-tableros");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
