"use client";

import styled from "@emotion/styled";

import { media } from "@/styles/theme";

import { requestSherdil } from "../../assistant/sherdilEvents";
import { useNow } from "../../hooks/useClock";
import { MenuBarMenus } from "./MenuBarMenus";
import { BatteryIcon, ControlsIcon, SearchIcon, WifiIcon } from "./StatusIcons";
import { useMenus } from "./useMenus";

const clockParts = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** macOS menu bar clock format: "Tue 1 Dec" and "11:17 PM" (in Ashu's time zone, IST). */
function formatClock(time: number): { date: string; time: string } {
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    clockParts.formatToParts(time).find((entry) => entry.type === type)?.value ?? "";
  return {
    // An en space separates date and time, as in macOS.
    date: `${part("weekday")} ${part("day")} ${part("month")} `,
    time: `${part("hour")}:${part("minute")} ${part("dayPeriod").toUpperCase()}`,
  };
}

/**
 * The macOS (Tahoe) menu bar: 24pt tall and fully transparent over the wallpaper, with the logo menu,
 * the focused app's name in bold, standard menus, status icons and the clock.
 */
export function MenuBar() {
  const menus = useMenus();
  const now = useNow();
  const clock = now ? formatClock(now) : null;

  return (
    <Bar>
      <MenuBarMenus menus={menus} />
      <Spacer />
      <Status>
        <StatusButton type="button" aria-label="Ask Sherdil" title="Ask Sherdil" onClick={requestSherdil}>
          <SearchIcon />
        </StatusButton>
        <Decorative aria-hidden>
          <ControlsIcon />
        </Decorative>
        <Decorative aria-hidden>
          <WifiIcon />
        </Decorative>
        <Decorative aria-hidden>
          <BatteryIcon />
        </Decorative>
        <Clock dateTime={now ? new Date(now).toISOString() : undefined} title="Ashu's local time (IST)">
          {clock && (
            <>
              {/* Phones show just the time, like iOS; the date needs room the menus can't spare. */}
              <ClockDate>{clock.date}</ClockDate>
              {clock.time}
            </>
          )}
        </Clock>
      </Status>
    </Bar>
  );
}

const Bar = styled.header`
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: ${({ theme }) => theme.z.menuBar};
  display: flex;
  align-items: center;
  height: ${({ theme }) => theme.layout.menuBarHeight}px;
  padding: 0 8px;
  /* Tahoe: no bar background at all, text sits straight on the wallpaper with a soft shadow. */
  background: transparent;
  color: ${({ theme }) => theme.color.onWallpaper};
  text-shadow: ${({ theme }) => theme.color.onWallpaperShadow};
  font-size: ${({ theme }) => theme.fontSize.md};
  user-select: none;
`;

const Spacer = styled.span`
  flex: 1;
`;

const Status = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  height: 100%;

  svg {
    filter: drop-shadow(${({ theme }) => theme.color.onWallpaperShadow});
  }
  ${media.compact} {
    & > span {
      display: none; /* phones: keep just search and the clock */
    }
  }
`;

const StatusButton = styled.button`
  display: grid;
  place-items: center;
  height: 22px;
  padding: 0 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  cursor: default;

  &:hover {
    background: ${({ theme }) => theme.color.glass};
  }
`;

const Decorative = styled.span`
  display: grid;
  place-items: center;
  height: 22px;
  padding: 0 6px;
`;

const Clock = styled.time`
  padding: 0 6px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
`;

const ClockDate = styled.span`
  ${media.compact} {
    display: none;
  }
`;
