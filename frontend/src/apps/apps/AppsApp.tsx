"use client";

import styled from "@emotion/styled";
import { useDeferredValue, useState } from "react";

import { AppIcon } from "@/os/components/AppIcon";
import { normalize } from "@/os/intent/text";
import { APPS } from "@/os/registry";
import { useOsActions } from "@/os/state/hooks";

/** Everything except the launcher itself. */
const LAUNCHABLE = APPS.filter((app) => app.id !== "apps");

/**
 * The Apps launcher (macOS Tahoe's Apps view, formerly Launchpad): every app as a big icon, with a
 * search field that filters by name, description and the aliases Sherdil understands. One click opens.
 */
export default function AppsApp() {
  const os = useOsActions();
  const [query, setQuery] = useState("");
  const search = normalize(useDeferredValue(query));

  const results = search
    ? LAUNCHABLE.filter((app) =>
        [app.title, app.description, ...app.aliases].some((text) => normalize(text).includes(search)),
      )
    : LAUNCHABLE;

  return (
    <Layout>
      <Search
        type="search"
        placeholder="Search"
        aria-label="Search apps"
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
        onKeyDown={(event) => {
          // Enter opens the first match, like macOS.
          if (event.key === "Enter" && results[0]) os.open(results[0].id);
        }}
      />
      {results.length === 0 ? (
        <Empty>No apps match “{query}”.</Empty>
      ) : (
        <Grid>
          {results.map((app) => (
            <li key={app.id}>
              <Tile type="button" title={app.description} onClick={() => os.open(app.id)}>
                <AppIcon app={app} size={72} />
                <span>{app.title}</span>
              </Tile>
            </li>
          ))}
        </Grid>
      )}
    </Layout>
  );
}

const Layout = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.space(6)};
  min-height: 100%;
  padding: ${({ theme }) => theme.space(5)} ${({ theme }) => theme.space(6)} ${({ theme }) => theme.space(8)};
  color: ${({ theme }) => theme.color.text};
`;

const Search = styled.input`
  width: min(100%, 260px);
  padding: 5px 12px;
  border: 0.5px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.color.surfaceSunken};
  color: inherit;
  font: inherit;
  font-size: ${({ theme }) => theme.fontSize.md};
  text-align: center;
  outline: none;

  &:focus {
    text-align: left;
    border-color: ${({ theme }) => theme.color.selection};
  }
`;

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, 112px);
  justify-content: center;
  gap: ${({ theme }) => theme.space(6)} ${({ theme }) => theme.space(2)};
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Tile = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.space(2)};
  width: 100%;
  padding: ${({ theme }) => theme.space(1)};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.md};
  background: none;
  color: inherit;
  font: inherit;
  font-size: ${({ theme }) => theme.fontSize.md};
  cursor: default;
  transition: transform ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.ease};

  &:active {
    transform: scale(0.94);
    filter: brightness(0.85);
  }
  &:focus-visible {
    background: ${({ theme }) => theme.color.selectionSoft};
  }
`;

const Empty = styled.p`
  margin: ${({ theme }) => theme.space(10)} 0 0;
  color: ${({ theme }) => theme.color.textMuted};
`;
