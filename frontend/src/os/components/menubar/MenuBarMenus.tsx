"use client";

import { keyframes } from "@emotion/react";
import styled from "@emotion/styled";

import { media } from "@/styles/theme";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import type { MenuAction, MenuDefinition } from "./menuTypes";

/**
 * The row of menu titles plus their dropdowns, with macOS behaviour: click a title to open its menu;
 * while a menu is open, hovering another title switches to it; arrow keys move through items;
 * Escape or a click elsewhere closes everything.
 */
export function MenuBarMenus({ menus }: { menus: MenuDefinition[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!openId) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenId(null);
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpenId(null);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  return (
    <Row ref={rootRef} role="menubar" aria-label="Menu bar">
      {menus.map((menu) => (
        <Menu
          key={menu.id}
          menu={menu}
          open={openId === menu.id}
          anyOpen={openId !== null}
          onOpenChange={(open) => setOpenId(open ? menu.id : null)}
        />
      ))}
    </Row>
  );
}

type MenuProps = {
  menu: MenuDefinition;
  open: boolean;
  anyOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

function Menu({ menu, open, anyOpen, onOpenChange }: MenuProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // Focus the first enabled item when a menu opens from the keyboard or a click.
  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
  }, [open]);

  const select = (item: MenuAction) => {
    onOpenChange(false);
    item.onSelect();
  };

  const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const buttons = [...(listRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === "ArrowDown" ? index + 1 : index - 1;
    buttons[(next + buttons.length) % buttons.length]?.focus();
  };

  return (
    <MenuRoot>
      <Title
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={menu.label}
        data-open={open}
        data-bold={menu.bold ?? false}
        onClick={() => onOpenChange(!open)}
        onPointerEnter={() => anyOpen && !open && onOpenChange(true)}
        onKeyDown={(event) => event.key === "ArrowDown" && onOpenChange(true)}
      >
        {menu.title}
      </Title>

      {open && (
        <Dropdown ref={listRef} role="menu" aria-label={menu.label} onKeyDown={onListKeyDown}>
          {menu.items.map((item, index) =>
            item === "separator" ? (
              <Separator key={`separator-${index}`} role="separator" />
            ) : (
              <Item
                key={item.label}
                type="button"
                role="menuitemcheckbox"
                aria-checked={item.checked ?? false}
                disabled={item.disabled}
                onClick={() => select(item)}
              >
                <Check aria-hidden>{item.checked ? "✓" : ""}</Check>
                {item.label}
              </Item>
            ),
          )}
        </Dropdown>
      )}
    </MenuRoot>
  );
}

const menuIn = keyframes`
  from {
    opacity: 0;
    translate: 0 -3px;
  }
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  height: 100%;

  /* Phones: just the logo, app and File menus; View, Window and Help don't fit beside the clock. */
  ${media.compact} {
    & > :nth-child(n + 4) {
      display: none;
    }
  }
`;

const MenuRoot = styled.div`
  position: relative;
  height: 100%;
`;

const Title = styled.button`
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 9px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: ${({ theme }) => theme.fontSize.md};
  text-shadow: inherit;
  cursor: default;

  &[data-bold="true"] {
    font-weight: 700;
  }
  &[data-open="true"],
  &:focus-visible {
    background: ${({ theme }) => theme.color.glassStrong};
    color: ${({ theme }) => theme.color.text};
    text-shadow: none;
    outline: none;
    box-shadow: none;
  }
`;

const Dropdown = styled.div`
  position: absolute;
  top: calc(100% + 3px);
  left: 0;
  z-index: ${({ theme }) => theme.z.menu};
  display: grid;
  min-width: 220px;
  padding: 5px;
  border: 0.5px solid ${({ theme }) => theme.color.glassEdge};
  border-radius: ${({ theme }) => theme.radius.menu};
  background: ${({ theme }) => theme.color.glassStrong};
  box-shadow:
    ${({ theme }) => theme.color.glassHighlight},
    ${({ theme }) => theme.shadow.glass};
  backdrop-filter: ${({ theme }) => theme.glassFilter};
  -webkit-backdrop-filter: ${({ theme }) => theme.glassFilter};
  color: ${({ theme }) => theme.color.text};
  text-shadow: none;
  animation: ${menuIn} 120ms ease-out;
`;

/* Menu items highlight in system blue with white text, the macOS selection look. */
const Item = styled.button`
  display: flex;
  align-items: center;
  height: 24px;
  padding: 0 10px 0 4px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: ${({ theme }) => theme.fontSize.md};
  text-align: left;
  cursor: default;

  &:hover:not(:disabled),
  &:focus-visible {
    background: ${({ theme }) => theme.color.selection};
    color: #fff;
    outline: none;
    box-shadow: none;
  }
  &:disabled {
    color: ${({ theme }) => theme.color.textMuted};
    opacity: 0.6;
  }
`;

const Check = styled.span`
  display: inline-block;
  width: 18px;
  text-align: center;
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Separator = styled.div`
  height: 1px;
  margin: 4px 10px;
  background: ${({ theme }) => theme.color.border};
`;
