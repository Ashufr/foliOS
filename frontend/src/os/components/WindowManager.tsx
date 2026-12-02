"use client";

import styled from "@emotion/styled";
import { Suspense } from "react";

import { APP_COMPONENTS } from "../appComponents";
import { APPS } from "../registry";
import { useOsActions, useOsState } from "../state/hooks";
import type { AppId } from "../types";
import { AppErrorBoundary } from "./AppErrorBoundary";
import { Window } from "./Window";

const TITLES = Object.fromEntries(APPS.map((app) => [app.id, app.title])) as Record<AppId, string>;

/**
 * Renders every open window. Windows render in a stable order (registry order) and stack via
 * z-index, so focusing a window never remounts it or loses its scroll position.
 */
export function WindowManager() {
  const { windows } = useOsState();
  const os = useOsActions();

  return (
    <>
      {APPS.map(({ id }) => {
        const windowState = windows[id];
        if (!windowState) return null;
        const LazyApp = APP_COMPONENTS[id];
        return (
          <Window key={id} app={id}>
            <AppErrorBoundary appTitle={TITLES[id]}>
              <Suspense fallback={<Loading>Opening {TITLES[id]}…</Loading>}>
                <LazyApp itemId={windowState.itemId} onSelectItem={(itemId) => os.selectItem(id, itemId)} />
              </Suspense>
            </AppErrorBoundary>
          </Window>
        );
      })}
    </>
  );
}

const Loading = styled.p`
  margin: 0;
  padding: ${({ theme }) => theme.space(6)};
  color: ${({ theme }) => theme.color.textMuted};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;
