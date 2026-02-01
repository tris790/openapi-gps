import { test, expect, describe, beforeEach } from "bun:test";
import { SearchIndex } from './search';
import type { Endpoint } from './types';

// Create test endpoints
function createTestEndpoints(): Endpoint[] {
  return [
    {
      id: '1',
      path: '/users',
      method: 'get',
      operation: { operationId: 'listUsers', summary: 'List all users' },
      specId: 'test-spec',
      specTitle: 'Test API',
      tags: ['users'],
      summary: 'List all users',
      description: 'Get a list of all users in the system',
      parameters: [
        { name: 'limit', in: 'query', description: 'Number of users to return' },
        { name: 'offset', in: 'query', description: 'Offset for pagination' },
      ],
      responses: {
        '200': {
          description: 'List of users returned successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  users: { type: 'array' },
                  total: { type: 'number' },
                },
              },
            },
          },
        },
      },
    },
    {
      id: '2',
      path: '/users',
      method: 'post',
      operation: { operationId: 'createUser', summary: 'Create a new user' },
      specId: 'test-spec',
      specTitle: 'Test API',
      tags: ['users'],
      summary: 'Create a new user',
      description: 'Create a new user account',
      requestBody: {
        description: 'User creation payload',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                email: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        '201': { description: 'User created' },
        '400': { description: 'Invalid input' },
      },
    },
    {
      id: '3',
      path: '/users/{id}',
      method: 'get',
      operation: { operationId: 'getUser', summary: 'Get user by ID' },
      specId: 'test-spec',
      specTitle: 'Test API',
      tags: ['users'],
      summary: 'Get user by ID',
      description: 'Retrieve a specific user by their ID',
      parameters: [
        { name: 'id', in: 'path', description: 'User ID' },
      ],
      responses: {
        '200': { description: 'User found' },
        '404': { description: 'User not found' },
      },
    },
    {
      id: '4',
      path: '/admin/users',
      method: 'delete',
      operation: { operationId: 'deleteUser', summary: 'Delete user' },
      specId: 'test-spec',
      specTitle: 'Test API',
      tags: ['admin', 'users'],
      summary: 'Delete user',
      description: 'Admin-only endpoint to delete a user',
      parameters: [
        { name: 'id', in: 'path', description: 'User ID to delete' },
        { name: 'force', in: 'query', description: 'Force delete' },
      ],
      responses: {
        '204': { description: 'User deleted' },
      },
    },
    {
      id: '5',
      path: '/products',
      method: 'get',
      operation: { operationId: 'listProducts', summary: 'List products' },
      specId: 'test-spec',
      specTitle: 'Test API',
      tags: ['products'],
      summary: 'List products',
      description: 'Get all products',
      responses: {
        '200': { description: 'Products list' },
      },
    },
  ];
}

describe("SearchIndex", () => {
  let searchIndex: SearchIndex;
  let endpoints: Endpoint[];

  beforeEach(() => {
    searchIndex = new SearchIndex();
    endpoints = createTestEndpoints();
    searchIndex.buildIndex(endpoints);
  });

  describe("basic search", () => {
    test("returns all endpoints for empty query", () => {
      const results = searchIndex.search("");
      expect(results.length).toBe(5);
    });

    test("searches by path", () => {
      const results = searchIndex.search("users");
      expect(results.length).toBe(4);
      expect(results.some(r => r.endpoint.path === '/users')).toBe(true);
    });

    test("searches by method", () => {
      const results = searchIndex.search("get");
      expect(results.length).toBeGreaterThan(0);
      expect(results.every(r => r.endpoint.method === 'get' || 
        r.endpoint.path.includes('get') || 
        r.endpoint.summary?.toLowerCase().includes('get'))).toBe(true);
    });

    test("searches by summary", () => {
      const results = searchIndex.search("create");
      expect(results.some(r => r.endpoint.operation.operationId === 'createUser')).toBe(true);
    });

    test("multi-term AND search", () => {
      const results = searchIndex.search("create user");
      expect(results.some(r => r.endpoint.operation.operationId === 'createUser')).toBe(true);
    });

    test("searches by operationId", () => {
      const results = searchIndex.search("listUsers");
      expect(results.some(r => r.endpoint.operation.operationId === 'listUsers')).toBe(true);
    });

    test("prefix matching works", () => {
      const results = searchIndex.search("cre");
      expect(results.some(r => r.endpoint.operation.operationId === 'createUser')).toBe(true);
    });
  });

  describe("complex queries with operators", () => {
    test("AND operator", () => {
      const results = searchIndex.search("user AND admin");
      expect(results.length).toBe(1);
      expect(results[0].endpoint.operation.operationId).toBe('deleteUser');
    });

    test("OR operator", () => {
      const results = searchIndex.search("create OR delete");
      expect(results.length).toBe(2);
      expect(results.some(r => r.endpoint.operation.operationId === 'createUser')).toBe(true);
      expect(results.some(r => r.endpoint.operation.operationId === 'deleteUser')).toBe(true);
    });

    test("complex nested query", () => {
      const results = searchIndex.search("user AND get OR create");
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe("field filters", () => {
    test("in: filter searches parameters", () => {
      const results = searchIndex.search("in:limit");
      expect(results.some(r => r.endpoint.operation.operationId === 'listUsers')).toBe(true);
    });

    test("in: filter searches request body", () => {
      const results = searchIndex.search("in:email");
      expect(results.some(r => r.endpoint.operation.operationId === 'createUser')).toBe(true);
    });

    test("out: filter searches responses", () => {
      const results = searchIndex.search("out:json");
      expect(results.length).toBeGreaterThan(0);
    });

    test("exact: filter finds substring matches", () => {
      const results = searchIndex.search("exact:User");
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe("search with filters", () => {
    test("filters by method", () => {
      const results = searchIndex.searchWithFilters("users", { methods: ['get'] });
      expect(results.every(r => r.endpoint.method === 'get')).toBe(true);
    });

    test("filters by tags", () => {
      const results = searchIndex.searchWithFilters("", { tags: ['admin'] });
      expect(results.every(r => r.endpoint.tags.includes('admin'))).toBe(true);
    });

    test("combines query and filters", () => {
      const results = searchIndex.searchWithFilters("user", { methods: ['delete'] });
      expect(results.length).toBe(1);
      expect(results[0].endpoint.method).toBe('delete');
    });
  });

  describe("utility methods", () => {
    test("getAllTags returns unique tags", () => {
      const tags = searchIndex.getAllTags();
      expect(tags).toContain('users');
      expect(tags).toContain('admin');
      expect(tags).toContain('products');
    });

    test("getAllSpecs returns spec info", () => {
      const specs = searchIndex.getAllSpecs();
      expect(specs.length).toBe(1);
      expect(specs[0].title).toBe('Test API');
    });

    test("clear resets the index", () => {
      searchIndex.clear();
      const results = searchIndex.search("users");
      expect(results.length).toBe(0);
    });
  });

  describe("search results format", () => {
    test("returns correct result structure", () => {
      const results = searchIndex.search("users");
      expect(results.length).toBeGreaterThan(0);
      
      const result = results[0];
      expect(result.endpoint).toBeDefined();
      expect(typeof result.score).toBe('number');
      expect(Array.isArray(result.matches)).toBe(true);
    });

    test("includes matches for highlighting", () => {
      const results = searchIndex.search("users");
      const resultWithMatches = results.find(r => r.matches.length > 0);
      if (resultWithMatches) {
        expect(resultWithMatches.matches[0].indices).toBeDefined();
        expect(Array.isArray(resultWithMatches.matches[0].indices)).toBe(true);
      }
    });
  });

  describe("parseQuery", () => {
    test("parses query and returns state", () => {
      const state = searchIndex.parseQuery("user AND admin");
      expect(state.query).toBe("user AND admin");
      expect(state.parsedQuery.tokens.length).toBeGreaterThan(0);
      expect(state.expression).toBeDefined();
    });
  });
});
