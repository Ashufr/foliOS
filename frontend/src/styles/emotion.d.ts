import "@emotion/react";

import type { FoliosTheme } from "./theme";

declare module "@emotion/react" {
  // Gives `theme` in styled components and `css` callbacks the full foliOS token types.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface Theme extends FoliosTheme {}
}
