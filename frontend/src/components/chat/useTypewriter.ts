"use client";

import { useCallback, useEffect, useRef } from "react";

/** Normal typing speed (characters per second). Lower = slower. */
const BASE_CPS = 32;
/** Never fall more than this many seconds behind the real reply: a long queue types a bit faster. */
const MAX_LAG_SECONDS = 7;

/**
 * Smooths a streamed reply into steady typing.
 *
 * The Gemini API sends text in a few large chunks, so appending them as they arrive makes the
 * bubble jump: nothing, then half a sentence, then the rest. This queues the incoming text and
 * reveals it a few characters per animation frame instead. Characters are queued as code points,
 * so an emoji is never split in half mid-reveal.
 *
 * - push(text): queue more of the reply
 * - finish(): the stream ended; keep typing at the same pace. Resolves once everything is shown.
 * - reset(): drop anything queued (e.g. the reply was replaced by an error message)
 *
 * Reduced-motion users and background tabs get text immediately (no animation).
 */
export function useTypewriter(write: (text: string) => void) {
  const queue = useRef<string[]>([]);
  const frame = useRef<number | null>(null);
  const lastTime = useRef(0);
  const carry = useRef(0);
  const ending = useRef(false);
  const drained = useRef<(() => void) | null>(null);
  const writeRef = useRef(write);

  useEffect(() => {
    writeRef.current = write;
  }, [write]);

  const instant = () =>
    typeof window === "undefined" ||
    document.hidden ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);

  const settle = useCallback(() => {
    const resolve = drained.current;
    drained.current = null;
    ending.current = false;
    resolve?.();
  }, []);

  const flushAll = useCallback(() => {
    stop();
    if (queue.current.length) writeRef.current(queue.current.join(""));
    queue.current = [];
    carry.current = 0;
    if (ending.current) settle();
  }, [settle, stop]);

  // A named function expression, so each frame can schedule the next one by referring to itself.
  const tick = useCallback(
    function tick(now: number) {
      const dt = lastTime.current ? Math.min(now - lastTime.current, 100) / 1000 : 0;
      lastTime.current = now;

      const backlog = queue.current.length;
      if (backlog > 0) {
        // Same steady pace while streaming and after the stream ends; only a very long queue speeds it up.
        const speed = Math.max(BASE_CPS, backlog / MAX_LAG_SECONDS);
        carry.current += speed * dt;
        const count = Math.min(backlog, Math.floor(carry.current));
        if (count > 0) {
          carry.current -= count;
          writeRef.current(queue.current.splice(0, count).join(""));
        }
      }

      if (queue.current.length === 0) {
        frame.current = null;
        lastTime.current = 0;
        carry.current = 0;
        if (ending.current) settle();
        return;
      }
      frame.current = requestAnimationFrame(tick);
    },
    [settle],
  );

  const start = useCallback(() => {
    if (frame.current === null) frame.current = requestAnimationFrame(tick);
  }, [tick]);

  const push = useCallback(
    (text: string) => {
      if (!text) return;
      queue.current.push(...Array.from(text));
      if (instant()) flushAll();
      else start();
    },
    [flushAll, start],
  );

  const finish = useCallback(() => {
    return new Promise<void>((resolve) => {
      drained.current = resolve;
      ending.current = true;
      if (queue.current.length === 0 || instant()) {
        flushAll();
        settle();
        return;
      }
      start();
    });
  }, [flushAll, settle, start]);

  const reset = useCallback(() => {
    stop();
    queue.current = [];
    carry.current = 0;
    lastTime.current = 0;
    settle();
  }, [settle, stop]);

  // A hidden tab pauses animation frames; show the rest right away instead of stalling.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) flushAll();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      stop();
    };
  }, [flushAll, stop]);

  return { push, finish, reset };
}
