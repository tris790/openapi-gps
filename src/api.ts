import type { ParsedSpec } from "./types";

const API_BASE = "/api";

export async function parseSpecFile(file: File): Promise<ParsedSpec> {
  const formData = new FormData();
  formData.append("file", file);
  
  const response = await fetch(`${API_BASE}/parse`, {
    method: "POST",
    body: formData,
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to parse spec");
  }
  
  return response.json();
}

export async function parseSpecFromURL(url: string): Promise<ParsedSpec> {
  const response = await fetch(`${API_BASE}/parse-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to parse spec from URL");
  }
  
  return response.json();
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/health`);
    return response.ok;
  } catch {
    return false;
  }
}
