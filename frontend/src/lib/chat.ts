/**
 * Chat client for the Spring Boot backend.
 *
 * Contract (the backend must implement this):
 *   POST {NEXT_PUBLIC_API_URL}/api/chat
 *   body: { "message": string, "history": [{ "role": "user" | "assistant", "content": string }] }
 *   response: text/event-stream with named events
 *     event: token  data: {"text": "..."}   a piece of the answer
 *     event: tired  data: {"text": "..."}   daily limit hit; whole reply, no model call
 *     event: error  data: {"text": "..."}   something failed; show the text
 *     event: done   data: {}               end of the reply
 *
 * Without NEXT_PUBLIC_API_URL the client runs a local mock so the UI works before the backend exists.
 */

export type ChatRole = "user" | "assistant";
export type ChatTurn = { role: ChatRole; content: string };

export type ChatHandlers = {
  onToken: (text: string) => void;
  onTired: (text: string) => void;
  onError: (text: string) => void;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const MAX_MESSAGE_LENGTH = 500;
const FALLBACK_ERROR = "Arre baap re, something broke on my side. Try again in a bit?";

export async function streamChat(
  message: string,
  history: ChatTurn[],
  handlers: ChatHandlers,
  signal?: AbortSignal,
): Promise<void> {
  if (!API_URL) return mockStream(message, handlers, signal);

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      body: JSON.stringify({ message, history }),
      signal,
    });
  } catch (e) {
    if (signal?.aborted) return;
    console.error("chat request failed", e);
    return handlers.onError(FALLBACK_ERROR);
  }

  if (res.status === 429) return handlers.onTired("Sherdil needs a breather. Too many questions too fast; try again in a minute.");
  if (!res.ok || !res.body) return handlers.onError(FALLBACK_ERROR);

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;
      // SSE events are separated by a blank line.
      let sep: number;
      while ((sep = buffer.search(/\r?\n\r?\n/)) !== -1) {
        const raw = buffer.slice(0, sep);
        buffer = buffer.slice(sep).replace(/^\r?\n\r?\n/, "");
        if (dispatch(raw, handlers)) return;
      }
    }
  } catch (e) {
    if (signal?.aborted) return;
    console.error("chat stream failed", e);
    handlers.onError(FALLBACK_ERROR);
  }
}

/** Handles one SSE event block. Returns true when the stream is finished. */
function dispatch(raw: string, h: ChatHandlers): boolean {
  let event = "message";
  const data: string[] = [];
  for (const line of raw.split(/\r?\n/)) {
    if (line.startsWith("event:")) event = line.slice(6).trim();
    else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
  }
  let text = "";
  try {
    text = data.length ? (JSON.parse(data.join("\n")).text ?? "") : "";
  } catch {
    text = data.join("\n");
  }
  switch (event) {
    case "token":
      h.onToken(text);
      return false;
    case "tired":
      h.onTired(text);
      return true;
    case "error":
      h.onError(text || FALLBACK_ERROR);
      return true;
    case "done":
      return true;
    default:
      return false;
  }
}

const MOCK_REPLIES = [
  "Sherdil's brain isn't plugged in yet (no backend), but here's a free fact: Harashish built a Business Rule Engine dashboard at Bajaj Finserv Health. 🐶",
  "Arre baap re, I'm running in mock mode. Real answer coming soon. Meanwhile: Ashu is a middle blocker, and his receiving is... let's not talk about it.",
  "Mock mode! Fun fact while you wait: Harashish migrated a legacy Oracle system to PostgreSQL with zero data loss.",
];

async function mockStream(message: string, h: ChatHandlers, signal?: AbortSignal) {
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  await wait(1200 + Math.random() * 1800);
  const reply = MOCK_REPLIES[message.length % MOCK_REPLIES.length];
  for (const word of reply.split(/(?<= )/)) {
    if (signal?.aborted) return;
    h.onToken(word);
    await wait(40);
  }
}
