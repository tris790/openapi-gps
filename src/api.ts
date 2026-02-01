// Client-side parsing - no server API needed
// All OpenAPI parsing is done directly in the browser
export { parseSpecFile, parseSpecFromURL } from "./parser";
export type { ParsedSpec } from "./types";
