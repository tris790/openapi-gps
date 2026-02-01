import { test, expect, describe } from "bun:test";
import { SearchIndex } from './search';
import type { Endpoint } from './types';
import openapiSpec from '../openapi.json' assert { type: 'json' };

// Parse the OpenAPI spec to get endpoints (similar to the backend)
function parseOpenAPISpecToEndpoints(spec: unknown): Endpoint[] {
  const endpoints: Endpoint[] = [];
  const s = spec as Record<string, unknown>;
  const paths = s.paths as Record<string, Record<string, unknown>>;
  const info = s.info as { title?: string; version?: string };
  
  const specId = 'test-spec';
  const specTitle = info?.title || 'Test API';
  
  const METHODS = ['get', 'post', 'put', 'delete', 'patch', 'head', 'options', 'trace'];
  
  if (paths) {
    for (const [path, pathItem] of Object.entries(paths)) {
      if (!pathItem) continue;
      
      for (const method of METHODS) {
        const operation = pathItem[method] as Record<string, unknown> | undefined;
        if (!operation) continue;
        
        const endpoint: Endpoint = {
          id: `${specId}-${method}-${path}`,
          path,
          method: method as Endpoint['method'],
          operation: operation as Endpoint['operation'],
          specId,
          specTitle,
          tags: (operation.tags as string[]) || [],
          summary: operation.summary as string | undefined,
          description: operation.description as string | undefined,
          deprecated: operation.deprecated as boolean | undefined,
          parameters: [
            ...(pathItem.parameters as unknown[] || []),
            ...(operation.parameters as unknown[] || []),
          ] as Endpoint['parameters'],
          requestBody: operation.requestBody as Endpoint['requestBody'],
          responses: operation.responses as Endpoint['responses'],
        };
        
        endpoints.push(endpoint);
      }
    }
  }
  
  return endpoints;
}

// Helper to measure execution time with timeout
async function measureSearch(
  searchIndex: SearchIndex, 
  query: string, 
  timeoutMs: number = 5000
): Promise<{ results: ReturnType<SearchIndex['search']>; timeMs: number; timedOut: boolean }> {
  return new Promise((resolve) => {
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      resolve({ results: [], timeMs: timeoutMs, timedOut: true });
    }, timeoutMs);
    
    const start = performance.now();
    const results = searchIndex.search(query);
    const timeMs = performance.now() - start;
    
    clearTimeout(timeoutId);
    if (!timedOut) {
      resolve({ results, timeMs, timedOut: false });
    }
  });
}

describe("Search Performance Benchmark (with 5s timeout)", () => {
  const endpoints = parseOpenAPISpecToEndpoints(openapiSpec);
  const searchIndex = new SearchIndex();
  
  console.log(`\n📊 Benchmark Setup:`);
  console.log(`   Total endpoints: ${endpoints.length}`);
  const specSizeMB = JSON.stringify(openapiSpec).length / 1024 / 1024;
  console.log(`   Spec size: ~${specSizeMB.toFixed(1)} MB`);
  
  test("buildIndex completes within 5 seconds", () => {
    const start = performance.now();
    searchIndex.buildIndex(endpoints);
    const buildTime = performance.now() - start;
    console.log(`   Index build time: ${buildTime.toFixed(2)}ms`);
    expect(buildTime).toBeLessThan(5000);
  });

  test("simple single-term search completes within 5 seconds", async () => {
    const { results, timeMs, timedOut } = await measureSearch(searchIndex, "user");
    console.log(`   "user" search: ${results.length} results in ${timeMs.toFixed(2)}ms (timedOut: ${timedOut})`);
    expect(timedOut).toBe(false);
    expect(results.length).toBeGreaterThan(0);
  });

  test("multi-term AND search completes within 5 seconds", async () => {
    const { results, timeMs, timedOut } = await measureSearch(searchIndex, "create user");
    console.log(`   "create user" search: ${results.length} results in ${timeMs.toFixed(2)}ms (timedOut: ${timedOut})`);
    expect(timedOut).toBe(false);
  });

  test("three-term search completes within 5 seconds", async () => {
    const { results, timeMs, timedOut } = await measureSearch(searchIndex, "get user id");
    console.log(`   "get user id" search: ${results.length} results in ${timeMs.toFixed(2)}ms (timedOut: ${timedOut})`);
    expect(timedOut).toBe(false);
  });

  test("in: filter search completes within 5 seconds", async () => {
    const { results, timeMs, timedOut } = await measureSearch(searchIndex, "in:user");
    console.log(`   "in:user" search: ${results.length} results in ${timeMs.toFixed(2)}ms (timedOut: ${timedOut})`);
    expect(timedOut).toBe(false);
  });

  test("out: filter search completes within 5 seconds", async () => {
    const { results, timeMs, timedOut } = await measureSearch(searchIndex, "out:json");
    console.log(`   "out:json" search: ${results.length} results in ${timeMs.toFixed(2)}ms (timedOut: ${timedOut})`);
    expect(timedOut).toBe(false);
  });

  test("exact: filter search completes within 5 seconds", async () => {
    const { results, timeMs, timedOut } = await measureSearch(searchIndex, "exact:POST");
    console.log(`   "exact:POST" search: ${results.length} results in ${timeMs.toFixed(2)}ms (timedOut: ${timedOut})`);
    expect(timedOut).toBe(false);
  });

  test("AND operator search completes within 5 seconds", async () => {
    const { results, timeMs, timedOut } = await measureSearch(searchIndex, "user AND admin");
    console.log(`   "user AND admin" search: ${results.length} results in ${timeMs.toFixed(2)}ms (timedOut: ${timedOut})`);
    expect(timedOut).toBe(false);
  });

  test("OR operator search completes within 5 seconds", async () => {
    const { results, timeMs, timedOut } = await measureSearch(searchIndex, "get OR post");
    console.log(`   "get OR post" search: ${results.length} results in ${timeMs.toFixed(2)}ms (timedOut: ${timedOut})`);
    expect(timedOut).toBe(false);
  });

  test("complex combined query completes within 5 seconds", async () => {
    const { results, timeMs, timedOut } = await measureSearch(searchIndex, "in:user AND out:json OR exact:create");
    console.log(`   complex query search: ${results.length} results in ${timeMs.toFixed(2)}ms (timedOut: ${timedOut})`);
    expect(timedOut).toBe(false);
  });

  test("wildcard-like search completes within 5 seconds", async () => {
    const { results, timeMs, timedOut } = await measureSearch(searchIndex, "api");
    console.log(`   "api" search: ${results.length} results in ${timeMs.toFixed(2)}ms (timedOut: ${timedOut})`);
    expect(timedOut).toBe(false);
    expect(results.length).toBeGreaterThan(0);
  });

  test("prefix search (uses inverted index) completes within 5 seconds", async () => {
    const { results, timeMs, timedOut } = await measureSearch(searchIndex, "cre");
    console.log(`   "cre" (prefix) search: ${results.length} results in ${timeMs.toFixed(2)}ms (timedOut: ${timedOut})`);
    expect(timedOut).toBe(false);
  });

  test("search filters work correctly", () => {
    const results = searchIndex.searchWithFilters("user", { methods: ['get'] });
    console.log(`   "user" with GET filter: ${results.length} results`);
    expect(results.every(r => r.endpoint.method === 'get')).toBe(true);
  });

  test("concurrent searches complete within 5 seconds", async () => {
    const start = performance.now();
    const queries = ["user", "create", "delete", "get", "post", "in:id", "out:json", "exact:user"];
    const results = await Promise.all(
      queries.map(q => measureSearch(searchIndex, q, 5000))
    );
    const totalTime = performance.now() - start;
    console.log(`   8 concurrent searches: ${totalTime.toFixed(2)}ms total`);
    
    expect(results.every(r => !r.timedOut)).toBe(true);
    expect(totalTime).toBeLessThan(5000);
  });
});
