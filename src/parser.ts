import type { Endpoint, HttpMethod, ParsedSpec } from "./types";

export function getMethodColor(method: HttpMethod): string {
  const colors: Record<HttpMethod, string> = {
    get: "#10b981", // emerald-500
    post: "#3b82f6", // blue-500
    put: "#f59e0b", // amber-500
    delete: "#ef4444", // red-500
    patch: "#8b5cf6", // violet-500
    head: "#6b7280", // gray-500
    options: "#14b8a6", // teal-500
    trace: "#ec4899", // pink-500
  };
  return colors[method] || "#6b7280";
}

export function getMethodBgColor(method: HttpMethod): string {
  const colors: Record<HttpMethod, string> = {
    get: "rgba(16, 185, 129, 0.1)",
    post: "rgba(59, 130, 246, 0.1)",
    put: "rgba(245, 158, 11, 0.1)",
    delete: "rgba(239, 68, 68, 0.1)",
    patch: "rgba(139, 92, 246, 0.1)",
    head: "rgba(107, 114, 128, 0.1)",
    options: "rgba(20, 184, 166, 0.1)",
    trace: "rgba(236, 72, 153, 0.1)",
  };
  return colors[method] || "rgba(107, 114, 128, 0.1)";
}

// Client-side parsing is now handled by the backend API
// These functions are kept for any future client-side needs
export { parseSpecFile, parseSpecFromURL } from "./api";
export type { ParsedSpec, Endpoint, HttpMethod };
