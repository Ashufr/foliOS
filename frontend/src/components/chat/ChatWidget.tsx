"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Sherdil, type SherdilState } from "@/components/sherdil/Sherdil";
import { MAX_MESSAGE_LENGTH, streamChat, type ChatTurn } from "@/lib/chat";
import { useSherdilRequests } from "@/os/assistant/sherdilEvents";
import { readViewport } from "@/os/hooks/useViewport";
import { CATALOG, matchCommand } from "@/os/intent";
import { useOsActions } from "@/os/state/hooks";

import { failedReply, openedReply } from "./sherdilLines";
import { useTypewriter } from "./useTypewriter";

type Message = ChatTurn & { id: number };

const SUGGESTIONS = [
  "What does Harashish work on?",
  "Show me his projects",
  "Does Ashu play any sports?",
  "Where did Ashu get the inspiration (copy from) for this site?",
];

const GREETING =
  "Hi, I'm Sherdil! *gulp* Ask me anything about Harashish (Ashu): his work, skills, or why he still supports Man United.";

const HISTORY_TURNS = 6;
const HINT_KEY = "sherdil-hint-seen";

/**
 * Sherdil lives in the bottom-right corner on his own: no frame, no background.
 * Clicking him opens a speech bubble above him that holds the whole chat, and he
 * reacts to it (thinking while waiting, answering while the reply streams).
 */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mascot, setMascot] = useState<SherdilState>("idle");
  const nextId = useRef(1);
  const abort = useRef<AbortController | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // A one-time "ask me" nudge so visitors know the dog is clickable.
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(HINT_KEY) === "1";
    } catch {}
    if (seen) return;
    const t = setTimeout(() => setHint(true), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(
    () => () => {
      abort.current?.abort();
      clearTimeout(settle.current);
    },
    [],
  );

  function toggle() {
    setOpen((o) => !o);
    if (hint) {
      setHint(false);
      try {
        sessionStorage.setItem(HINT_KEY, "1");
      } catch {}
    }
  }

  function appendToLast(text: string, replace = false) {
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (!last || last.role !== "assistant") return prev;
      return [...prev.slice(0, -1), { ...last, content: replace ? text : last.content + text }];
    });
  }

  // The API sends the reply in a few big chunks; the typewriter reveals them as steady typing.
  const typer = useTypewriter((text) => appendToLast(text));
  const os = useOsActions();

  // Menu bar search icon and Help → Ask Sherdil open the chat from anywhere in the OS.
  useSherdilRequests(() => {
    setOpen(true);
    setHint(false);
  });

  async function send(text: string) {
    const message = text.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!message || busy) return;

    const history = messages.slice(-HISTORY_TURNS).map(({ role, content }) => ({ role, content }));
    setMessages((prev) => [
      ...prev,
      { id: nextId.current++, role: "user", content: message },
      { id: nextId.current++, role: "assistant", content: "" },
    ]);
    setInput("");
    setBusy(true);
    clearTimeout(settle.current);
    setMascot("thinking");

    // Tier 0: clear commands ("open resume", "show projects", "resume kholo") run instantly here,
    // with no model call. Everything else goes to the backend as a normal question.
    const intent = matchCommand(message, CATALOG);
    if (intent) {
      const result = os.run(intent.action);
      setMascot("answering");
      typer.push(result.ok ? openedReply(result.label) : failedReply(result.reason, intent.action.type === "start_tour"));
      await typer.finish();
      setBusy(false);
      // On phones the chat covers the screen: close it so the visitor sees what just opened.
      if (result.ok && readViewport().compact) setOpen(false);
      settle.current = setTimeout(() => setMascot((m) => (m === "answering" ? "idle" : m)), 2500);
      return;
    }

    const controller = new AbortController();
    abort.current = controller;
    let started = false;

    await streamChat(
      message,
      history,
      {
        onToken: (t) => {
          if (!started) {
            started = true;
            setMascot("answering");
          }
          typer.push(t);
        },
        // Tier 1/2 (backend): the OS validates the target, so a bad or made-up target does nothing.
        onAction: (action) => {
          const result = os.run(action);
          if (!result.ok) console.warn("[sherdil] backend action rejected", action, result.reason);
        },
        onTired: (t) => {
          typer.reset();
          appendToLast(t, true);
          setMascot("idle");
        },
        onError: (t) => {
          typer.reset();
          appendToLast(t, true);
          setMascot("idle");
        },
      },
      controller.signal,
    );

    // Let the typewriter finish revealing the reply before unlocking the input.
    await typer.finish();
    setBusy(false);
    if (!started) setMascot("idle");
    // Hold the proud answer pose for a moment, then go back to resting (unless a new question started).
    else settle.current = setTimeout(() => setMascot((m) => (m === "answering" ? "idle" : m)), 2500);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  return (
    // Above windows and the dock (z 6000 = theme.z.assistant); on phones it sits above the dock bar.
    <div className="pointer-events-none fixed right-3 bottom-[84px] z-[6000] flex flex-col items-end sm:right-6 sm:bottom-4">
      {open && (
        <section
          id="sherdil-chat"
          aria-label="Chat with Sherdil"
          className="bubble-in pointer-events-auto relative mr-2 mb-3 flex h-[min(520px,calc(100dvh-160px))] w-[min(380px,calc(100vw-24px))] flex-col rounded-3xl border border-black/10 bg-white shadow-xl dark:border-white/10 dark:bg-zinc-900"
        >
          <header className="flex items-center justify-between gap-3 px-5 pt-4 pb-2">
            <div className="min-w-0">
              <p className="font-semibold">Sherdil</p>
              <p className="text-xs text-zinc-500" aria-live="polite">
                {mascot === "thinking" ? "Thinking… nervously" : "Harashish's (slightly scared) assistant"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-1 text-zinc-500 hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Close chat"
            >
              ✕
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-2" aria-live="polite">
            <Bubble role="assistant" content={GREETING} />
            {messages.map((m) => (
              <Bubble key={m.id} role={m.role} content={m.content || (busy ? "…" : "")} />
            ))}
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void send(s)}
                    className="rounded-full border border-pink-300 px-3 py-1 text-sm text-pink-700 hover:bg-pink-50 dark:border-pink-400/40 dark:text-pink-300 dark:hover:bg-pink-400/10"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={onSubmit} className="flex items-end gap-2 p-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              rows={1}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder="Ask about Harashish…"
              aria-label="Your question"
              className="max-h-28 min-h-10 flex-1 resize-none rounded-2xl border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-pink-400 dark:border-white/15"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="h-10 rounded-2xl bg-pink-500 px-4 text-sm font-medium text-white hover:bg-pink-600 disabled:opacity-40"
            >
              Send
            </button>
          </form>

          {/* Speech-bubble tail pointing down at Sherdil */}
          <span
            aria-hidden
            className="absolute -bottom-2 right-10 h-4 w-4 rotate-45 border-r border-b border-black/10 bg-white dark:border-white/10 dark:bg-zinc-900"
          />
        </section>
      )}

      {!open && hint && (
        <button
          type="button"
          onClick={toggle}
          className="bubble-in pointer-events-auto relative mr-6 mb-1 rounded-2xl border border-black/10 bg-white px-3 py-2 text-sm shadow-md dark:border-white/10 dark:bg-zinc-900"
        >
          Ask me about Ashu!
          <span
            aria-hidden
            className="absolute -bottom-1.5 right-6 h-3 w-3 rotate-45 border-r border-b border-black/10 bg-white dark:border-white/10 dark:bg-zinc-900"
          />
        </button>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="sherdil-chat"
        aria-label={open ? "Close chat with Sherdil" : "Chat with Sherdil"}
        className="pointer-events-auto cursor-pointer rounded-xl transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-500"
      >
        <Sherdil state={mascot} size={104} />
      </button>
    </div>
  );
}

function Bubble({ role, content }: { role: Message["role"]; content: string }) {
  const mine = role === "user";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <p
        className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-relaxed ${
          mine ? "rounded-br-sm bg-pink-500 text-white" : "rounded-bl-sm bg-zinc-100 dark:bg-zinc-800"
        }`}
      >
        {content}
      </p>
    </div>
  );
}
