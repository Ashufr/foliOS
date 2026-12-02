import type { AppDefinition, Target } from "../types";
import { normalize } from "./text";

/** One openable thing, with every normalized phrase that should point at it. */
export type CatalogEntry = {
  target: Target;
  title: string;
  phrases: string[];
  /** Items are more specific than apps: "open the BRE project" means the item, not just Projects. */
  isItem: boolean;
};

/** Flattens the app registry (apps and their items) into a searchable list for intent matching. */
export function buildCatalog(apps: readonly AppDefinition[]): CatalogEntry[] {
  const unique = (values: string[]) => [...new Set(values.map(normalize).filter(Boolean))];

  return apps.flatMap((app) => [
    {
      target: app.id,
      title: app.title,
      phrases: unique([app.title, app.id, ...app.aliases]),
      isItem: false,
    },
    ...(app.items ?? []).map<CatalogEntry>((item) => ({
      target: `${app.id}/${item.id}`,
      title: item.title,
      phrases: unique([item.title, item.id, ...item.aliases]),
      isItem: true,
    })),
  ]);
}
