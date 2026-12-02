"use client";

import { keyframes } from "@emotion/react";
import styled from "@emotion/styled";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
};

/* Menu geometry (px), shared by the styles and the positioning maths. */
const ITEM_HEIGHT = 22;
const MENU_PADDING = 5;
/** Space before an item's text: the checkmark column. The text lines up with the button's text. */
const CHECK_COLUMN = 22;
const BUTTON_PADDING_LEFT = 8;
const EDGE_MARGIN = 6;

/**
 * A macOS pop-up button. Clicking it opens a menu with the current choice ticked and placed exactly
 * over the button (its text where the button's text was), so the choice under the pointer doesn't move;
 * the other choices spread above and below. Arrow keys move, Enter or Space picks, Escape closes.
 * The menu is drawn in a portal so window edges and scrolling containers can't clip it.
 */
export function PopUpButton<T extends string>({ label, value, options, onChange }: Props<T>) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; minWidth: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const current = options[selectedIndex];

  // Place the menu so the ticked item sits on the button, then keep it on screen.
  useLayoutEffect(() => {
    const button = buttonRef.current;
    if (!open || !button) return;
    const rect = button.getBoundingClientRect();
    const menuHeight = options.length * ITEM_HEIGHT + MENU_PADDING * 2;
    let top = rect.top + (rect.height - ITEM_HEIGHT) / 2 - MENU_PADDING - selectedIndex * ITEM_HEIGHT;
    top = Math.min(Math.max(top, EDGE_MARGIN), window.innerHeight - menuHeight - EDGE_MARGIN);
    // The menu is already rendered (hidden) in this commit, so its width is known.
    const minWidth = rect.width + CHECK_COLUMN;
    const width = Math.max(minWidth, menuRef.current?.offsetWidth ?? 0);
    const left = Math.min(
      Math.max(EDGE_MARGIN, rect.left + BUTTON_PADDING_LEFT - MENU_PADDING - CHECK_COLUMN),
      window.innerWidth - width - EDGE_MARGIN,
    );
    setPosition({ top, left, minWidth });
  }, [open, options.length, selectedIndex]);

  // Focus the ticked item once the menu is placed.
  useEffect(() => {
    if (open && position) menuRef.current?.querySelectorAll<HTMLButtonElement>("button")[selectedIndex]?.focus();
  }, [open, position, selectedIndex]);

  // Close on a click elsewhere, scrolling, resizing, or the page losing focus.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target)) close();
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  const closeAndRefocus = () => {
    setOpen(false);
    setPosition(null);
    buttonRef.current?.focus();
  };

  const choose = (next: T) => {
    closeAndRefocus();
    if (next !== value) onChange(next);
  };

  const onButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (["ArrowDown", "ArrowUp", " ", "Enter"].includes(event.key)) {
      event.preventDefault();
      setOpen(true);
    }
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      items[Math.min(items.length - 1, Math.max(0, index + step))]?.focus();
    } else if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      event.stopPropagation(); // don't let Escape also close the window
      closeAndRefocus();
    }
  };

  return (
    <>
      <Button
        ref={buttonRef}
        type="button"
        aria-label={`${label}: ${current?.label ?? ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        data-open={open}
        onClick={() => (open ? closeAndRefocus() : setOpen(true))}
        onKeyDown={onButtonKeyDown}
      >
        {current?.label}
        <Chevrons aria-hidden />
      </Button>

      {open &&
        createPortal(
          <Menu
            ref={menuRef}
            role="listbox"
            aria-label={label}
            onKeyDown={onMenuKeyDown}
            style={
              position
                ? { top: position.top, left: position.left, minWidth: position.minWidth }
                : { visibility: "hidden" } // first layout pass, before it's placed
            }
          >
            {options.map((option) => (
              <Item
                key={option.value}
                type="button"
                role="option"
                aria-selected={option.value === value}
                // macOS: the highlight follows the pointer, and that item is the one Enter picks.
                onPointerMove={(event) => event.currentTarget.focus({ preventScroll: true })}
                onClick={() => choose(option.value)}
              >
                <Check aria-hidden>{option.value === value ? "✓" : ""}</Check>
                {option.label}
              </Item>
            ))}
          </Menu>,
          document.body,
        )}
    </>
  );
}

/* Borderless, like the pop-ups in System Settings: text plus up/down chevrons, a soft fill on hover. */
const Button = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 6px 0 ${BUTTON_PADDING_LEFT}px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: ${({ theme }) => theme.color.text};
  font: inherit;
  font-size: 13px;
  white-space: nowrap;
  cursor: default;

  &:hover,
  &[data-open="true"] {
    background: rgba(120, 120, 128, 0.14);
  }
  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.color.focus};
    outline-offset: 0;
  }
`;

function Chevrons(props: { "aria-hidden": boolean }) {
  return (
    <svg
      {...props}
      width="7"
      height="11"
      viewBox="0 0 8 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ opacity: 0.6 }}
    >
      <path d="M1.5 4.5 4 2l2.5 2.5M1.5 7.5 4 10l2.5-2.5" />
    </svg>
  );
}

const menuIn = keyframes`
  from {
    opacity: 0;
  }
`;

/* The same Liquid Glass menu as the menu bar's. */
const Menu = styled.div`
  position: fixed;
  z-index: ${({ theme }) => theme.z.overlay};
  display: grid;
  padding: ${MENU_PADDING}px;
  border: 0.5px solid ${({ theme }) => theme.color.glassEdge};
  border-radius: ${({ theme }) => theme.radius.menu};
  background: ${({ theme }) => theme.color.glassStrong};
  box-shadow:
    ${({ theme }) => theme.color.glassHighlight},
    ${({ theme }) => theme.shadow.glass};
  backdrop-filter: ${({ theme }) => theme.glassFilter};
  -webkit-backdrop-filter: ${({ theme }) => theme.glassFilter};
  color: ${({ theme }) => theme.color.text};
  font-family: ${({ theme }) => theme.font.sans};
  animation: ${menuIn} 90ms ease-out;
`;

/* Items highlight in system blue with white text, as in every macOS menu. */
const Item = styled.button`
  display: flex;
  align-items: center;
  height: ${ITEM_HEIGHT}px;
  padding: 0 14px 0 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 13px;
  white-space: nowrap;
  text-align: left;
  cursor: default;

  &:focus {
    background: ${({ theme }) => theme.color.selection};
    color: #fff;
    outline: none;
  }
`;

const Check = styled.span`
  display: inline-block;
  flex: none;
  width: ${CHECK_COLUMN}px;
  font-size: 12px;
  text-align: center;
`;
