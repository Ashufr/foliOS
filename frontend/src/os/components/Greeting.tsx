"use client";

import { keyframes } from "@emotion/react";
import styled from "@emotion/styled";
import type { CSSProperties } from "react";

/** What the desktop says to someone arriving. */
export const GREETING = "Hello, Explorer";

/* Timing (ms): slow and ceremonial. Letters rise one after another, then the ornament unfurls. */
const START = 500;
const LETTER_STAGGER = 95;
const LETTER_MS = 1700;
const LETTERS_DONE = START + (GREETING.length - 1) * LETTER_STAGGER + LETTER_MS;

/**
 * The welcome greeting, engraved on the desktop behind the windows. Each letter surfaces out of a blur
 * while the whole word draws its letter-spacing in; then a gold rule with a gem unfurls beneath it and
 * a single sheen of light passes across the letters.
 *
 * Legible on any wallpaper: a soft scrim sits behind it, and a halo in the opposite tone outlines every
 * glyph (white around royal ink in light mode, dark around gold in dark mode). Colours come from the
 * --os-greeting-* tokens, so it follows the theme instantly.
 */
export function Greeting() {
  return (
    <Wrap aria-hidden>
      <Scrim />
      <Title>
        {[...GREETING].map((character, index) =>
          character === " " ? (
            <Space key={index} />
          ) : (
            <Letter key={index} style={{ "--i": index } as CSSProperties}>
              {character}
            </Letter>
          ),
        )}
      </Title>
      <Ornament>
        <Rule data-side="left" />
        <Gem viewBox="0 0 16 16">
          <path d="M8 0.8 10 6l5.2 2L10 10l-2 5.2L6 10 0.8 8 6 6Z" />
        </Gem>
        <Rule data-side="right" />
      </Ornament>
    </Wrap>
  );
}

const letterIn = keyframes`
  from {
    opacity: 0;
    filter: blur(14px);
    transform: translateY(0.28em) scale(1.08);
  }
  to {
    opacity: 1;
    filter: blur(0);
    transform: none;
  }
`;

const trackIn = keyframes`
  from {
    letter-spacing: 0.26em;
  }
  to {
    letter-spacing: 0.07em;
  }
`;

const sheen = keyframes`
  from {
    background-position: 160% 0, 0 0;
  }
  to {
    background-position: -60% 0, 0 0;
  }
`;

const ruleIn = keyframes`
  from {
    transform: scaleX(0);
    opacity: 0;
  }
`;

const gemIn = keyframes`
  from {
    opacity: 0;
    transform: rotate(-135deg) scale(0.3);
  }
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
`;

const Wrap = styled.div`
  position: absolute;
  top: 24vh;
  left: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5em;
  font-size: clamp(18px, 5vw, 64px);
  translate: -50% 0;
  pointer-events: none;
  user-select: none;

  @media (prefers-reduced-motion: reduce) {
    *,
    & {
      animation-delay: 0ms !important;
    }
  }
`;

/* A soft pool of light (or shade) behind the words, so busy wallpapers never fight them. */
const Scrim = styled.div`
  position: absolute;
  inset: -1.4em -2.2em;
  z-index: -1;
  background: radial-gradient(
    closest-side,
    var(--os-greeting-scrim),
    transparent
  );
  filter: blur(18px);
  animation: ${fadeIn} 2400ms ease-out ${START - 300}ms both;
`;

const Title = styled.h2`
  display: flex;
  margin: 0;
  font-family: ${({ theme }) => theme.font.display};
  font-size: 1em;
  font-weight: 400; /* the font has one weight; no faux bold */
  font-synthesis: none;
  line-height: 1.1;
  white-space: nowrap;
  filter: var(--os-greeting-halo);
  animation: ${trackIn} ${LETTERS_DONE}ms cubic-bezier(0.22, 1, 0.36, 1)
    ${START - 200}ms both;
`;

/* Each letter carries the metallic gradient itself (vertical, so letters match), plus one sweeping sheen. */
const Letter = styled.span`
  display: inline-block;
  color: transparent;
  background:
    linear-gradient(
        105deg,
        transparent 38%,
        rgba(255, 255, 255, 0.7) 50%,
        transparent 62%
      )
      no-repeat,
    var(--os-greeting-fill);
  background-size:
    300% 100%,
    100% 100%;
  background-position:
    160% 0,
    0 0;
  -webkit-background-clip: text;
  background-clip: text;
  animation:
    ${letterIn} ${LETTER_MS}ms cubic-bezier(0.16, 1, 0.3, 1)
      calc(${START}ms + var(--i) * ${LETTER_STAGGER}ms) both,
    ${sheen} 1400ms ease-in-out calc(${LETTERS_DONE + 300}ms + var(--i) * 45ms)
      both;
`;

const Space = styled.span`
  width: 0.3em;
`;

const Ornament = styled.div`
  display: flex;
  align-items: center;
  gap: 0.35em;
  width: 62%;
  color: var(--os-greeting-ornament);
  filter: var(--os-greeting-halo);
`;

const Rule = styled.span`
  flex: 1;
  height: max(1px, 0.03em);
  border-radius: 1px;
  background: linear-gradient(to right, transparent, currentColor);
  transform-origin: right;
  animation: ${ruleIn} 1600ms cubic-bezier(0.22, 1, 0.36, 1)
    ${LETTERS_DONE - 900}ms both;

  &[data-side="right"] {
    background: linear-gradient(to left, transparent, currentColor);
    transform-origin: left;
  }
`;

const Gem = styled.svg`
  flex: none;
  width: 0.32em;
  height: 0.32em;
  fill: currentColor;
  animation: ${gemIn} 1300ms cubic-bezier(0.34, 1.4, 0.64, 1)
    ${LETTERS_DONE - 1100}ms both;
`;
