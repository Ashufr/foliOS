import type { OsAction } from "../types";
import type { CatalogEntry } from "./catalog";
import { normalize, similarity, tokens } from "./text";

/**
 * Tier 0 of Sherdil's intent detection: clear commands handled instantly in the browser, with no
 * model call. Anything ambiguous returns null and goes to the backend as a normal chat message
 * (Tier 1 embedding match + Tier 2 model).
 */

export type IntentMatch = {
  action: OsAction;
  /** 0..1. Only matches at or above MIN_CONFIDENCE are returned. */
  confidence: number;
  /** Which entry matched (for logs and replies). */
  title: string;
};

export const MIN_CONFIDENCE = 0.8;

/** Leading command verbs (English) and trailing ones (Hinglish: "resume kholo", "projects dikhao"). */
const LEADING_VERB =
  /^(?:please |pls |can you |could you |hey sherdil |sherdil )*(?:open|show(?: me)?|launch|start|view|see|display|go to|take me to|bring up|pull up|load)\b\s*/;
const TRAILING_VERB = /\s*\b(?:kholo|khol do|kholna|dikhao|dikha do|dikhana|open karo|open kar do|chalao)$/;

/**
 * "give me a tour", "start the walkthrough", "show me around", "how does this site work": the foliOS
 * basics tour. Anchored to the start so "his tour of Japan" style sentences are not commands.
 */
const TOUR_REQUEST =
  /^(?:please |can you |could you |sherdil )*(?:(?:give me|take me on|start|show me|begin) )?(?:a |the )?(?:quick )?(?:tour|walk ?through)\b|^(?:please )?(?:guide me|show me around)\b|^how (?:do i use|does) (?:this|folios|the site|the os|this site)(?: work)?\b/;

/** Questions go to the model unless they start with an explicit command ("show me…"). */
const QUESTION_START = /^(?:what|who|why|how|when|where|which|does|do|did|is|are|can he|could he|tell me)\b/;

/** Words that don't change what to open: "open the resume please" -> "resume". */
const FILLER = new Set([
  "the", "a", "an", "his", "her", "my", "me", "your", "ashu", "harashish", "chaine", "please", "pls", "now",
  "page", "window", "app", "section", "file", "folder", "tab", "of", "for", "to", "up", "here", "it", "wala",
]);

function stripFiller(text: string): string {
  return text
    .split(" ")
    .filter((word) => word && !FILLER.has(word))
    .join(" ");
}

/** How well `query` (already filler-free) names `phrase`, from 0 to 1. */
function scorePhrase(query: string, phrase: string): number {
  if (query === phrase) return 1;

  const queryTokens = tokens(query);
  const phraseTokens = tokens(phrase);
  if (phraseTokens.length > 0 && phraseTokens.every((token) => queryTokens.includes(token))) {
    // Every word of the phrase appears ("bre project" contains "bre"); longer phrases are more specific.
    return Math.min(0.97, 0.9 + 0.02 * phraseTokens.length);
  }

  // Typo tolerance for short commands: "resme" ~ "resume", "projcts" ~ "projects".
  return similarity(query, phrase);
}

function bestEntry(query: string, catalog: readonly CatalogEntry[]) {
  let best: { entry: CatalogEntry; score: number } | null = null;
  for (const entry of catalog) {
    const phraseScore = Math.max(...entry.phrases.map((phrase) => scorePhrase(query, phrase)));
    // On an equal match, prefer the more specific item over its parent app.
    const score = phraseScore + (entry.isItem ? 0.01 : 0);
    if (!best || score > best.score) best = { entry, score };
  }
  return best;
}

export function matchCommand(message: string, catalog: readonly CatalogEntry[]): IntentMatch | null {
  const text = normalize(message);
  if (!text) return null;

  if (TOUR_REQUEST.test(text)) {
    return { action: { type: "start_tour", tour: "basics" }, confidence: 0.95, title: "foliOS tour" };
  }

  const hasLeadingVerb = LEADING_VERB.test(text);
  const hasTrailingVerb = TRAILING_VERB.test(text);
  if (!hasLeadingVerb && !hasTrailingVerb && QUESTION_START.test(text)) return null;

  const query = stripFiller(text.replace(LEADING_VERB, "").replace(TRAILING_VERB, ""));
  if (!query) return null;

  // Without a command verb only a short, exact-ish name counts ("resume", "bre project"),
  // so ordinary sentences that merely mention a topic still go to Sherdil.
  const isCommand = hasLeadingVerb || hasTrailingVerb;
  if (!isCommand && query.split(" ").length > 3) return null;

  const best = bestEntry(query, catalog);
  if (!best) return null;
  const confidence = Math.min(1, best.score);
  const threshold = isCommand ? MIN_CONFIDENCE : 0.9;
  if (confidence < threshold) return null;

  return { action: { type: "open", target: best.entry.target }, confidence, title: best.entry.title };
}
