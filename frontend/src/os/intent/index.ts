import { APPS } from "../registry";
import { buildCatalog } from "./catalog";

export { matchCommand, MIN_CONFIDENCE, type IntentMatch } from "./matchCommand";

/** The registry as a searchable catalogue, built once. */
export const CATALOG = buildCatalog(APPS);
