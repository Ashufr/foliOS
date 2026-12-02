/** Sherdil's replies when he does something on the OS instead of answering a question. */

const OPENED = [
  (label: string) => `*gulp* Opening ${label} for you!`,
  (label: string) => `Arre, ${label} coming right up. Very brave of me. 🐶`,
  (label: string) => `Here's ${label}. I opened it with only a little bit of fear.`,
  (label: string) => `Bas, done! ${label} is open.`,
];

const TOUR_SOON = "Arre baap re, the tour isn't ready yet. I'm still practising my pointing paw. Try the desktop icons meanwhile!";

const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

export function openedReply(label: string): string {
  return pick(OPENED)(label);
}

export function failedReply(reason: string, isTour: boolean): string {
  return isTour ? TOUR_SOON : `*hides under the table* ${reason} Try asking me about it instead.`;
}
