import { test, expect, describe } from "bun:test";
import { 
  tokenizeQuery, 
  parseQuery, 
  buildSearchExpression, 
  getTokenDisplayInfo,
  type TokenType 
} from './queryParser';

describe("Query Parser", () => {
  describe("tokenizeQuery", () => {
    test("tokenizes simple terms", () => {
      const tokens = tokenizeQuery("hello world");
      expect(tokens).toHaveLength(2);
      expect(tokens[0]).toMatchObject({ type: 'term', value: 'hello' });
      expect(tokens[1]).toMatchObject({ type: 'term', value: 'world' });
    });

    test("tokenizes in: filter", () => {
      const tokens = tokenizeQuery("in:user");
      expect(tokens).toHaveLength(1);
      expect(tokens[0]).toMatchObject({ type: 'in', value: 'user' });
    });

    test("tokenizes out: filter", () => {
      const tokens = tokenizeQuery("out:json");
      expect(tokens).toHaveLength(1);
      expect(tokens[0]).toMatchObject({ type: 'out', value: 'json' });
    });

    test("tokenizes exact: filter", () => {
      const tokens = tokenizeQuery("exact:createUser");
      expect(tokens).toHaveLength(1);
      expect(tokens[0]).toMatchObject({ type: 'exact', value: 'createUser' });
    });

    test("tokenizes AND operator", () => {
      const tokens = tokenizeQuery("user AND admin");
      expect(tokens).toHaveLength(3);
      expect(tokens[1]).toMatchObject({ type: 'and', value: 'AND' });
    });

    test("tokenizes OR operator", () => {
      const tokens = tokenizeQuery("get OR post");
      expect(tokens).toHaveLength(3);
      expect(tokens[1]).toMatchObject({ type: 'or', value: 'OR' });
    });

    test("tokenizes complex query", () => {
      const tokens = tokenizeQuery("in:user AND out:json");
      expect(tokens).toHaveLength(3);
      expect(tokens[0]).toMatchObject({ type: 'in', value: 'user' });
      expect(tokens[1]).toMatchObject({ type: 'and', value: 'AND' });
      expect(tokens[2]).toMatchObject({ type: 'out', value: 'json' });
    });

    test("handles mixed case for operators (AND/OR are case sensitive)", () => {
      const tokens = tokenizeQuery("user and admin");
      // 'and' in lowercase should be treated as a term
      expect(tokens.every(t => t.type === 'term')).toBe(true);
    });
  });

  describe("parseQuery", () => {
    test("detects complex query with filters", () => {
      const result = parseQuery("in:user");
      expect(result.hasComplexQuery).toBe(true);
      expect(result.tokens).toHaveLength(1);
    });

    test("detects complex query with operators", () => {
      const result = parseQuery("user AND admin");
      expect(result.hasComplexQuery).toBe(true);
    });

    test("simple query is not complex", () => {
      const result = parseQuery("hello world");
      expect(result.hasComplexQuery).toBe(false);
    });

    test("empty query returns empty tokens", () => {
      const result = parseQuery("");
      expect(result.tokens).toHaveLength(0);
      expect(result.hasComplexQuery).toBe(false);
    });
  });

  describe("buildSearchExpression", () => {
    test("builds expression for single term", () => {
      const tokens = tokenizeQuery("hello");
      const expr = buildSearchExpression(tokens);
      expect(expr).toMatchObject({ type: 'term', value: 'hello' });
    });

    test("builds expression for AND query", () => {
      const tokens = tokenizeQuery("user AND admin");
      const expr = buildSearchExpression(tokens);
      expect(expr).toMatchObject({ 
        type: 'and',
        left: { type: 'term', value: 'user' },
        right: { type: 'term', value: 'admin' }
      });
    });

    test("builds expression for OR query", () => {
      const tokens = tokenizeQuery("get OR post");
      const expr = buildSearchExpression(tokens);
      expect(expr).toMatchObject({ 
        type: 'or',
        left: { type: 'term', value: 'get' },
        right: { type: 'term', value: 'post' }
      });
    });

    test("builds expression for field filters", () => {
      const tokens = tokenizeQuery("in:user");
      const expr = buildSearchExpression(tokens);
      expect(expr).toMatchObject({ type: 'in', value: 'user' });
    });

    test("handles null for empty tokens", () => {
      const expr = buildSearchExpression([]);
      expect(expr).toBeNull();
    });
  });

  describe("getTokenDisplayInfo", () => {
    test("returns correct display info for 'in' token", () => {
      const info = getTokenDisplayInfo('in');
      expect(info.label).toBe('input');
      expect(info.description).toContain('input');
    });

    test("returns correct display info for 'out' token", () => {
      const info = getTokenDisplayInfo('out');
      expect(info.label).toBe('output');
      expect(info.description).toContain('output');
    });

    test("returns correct display info for 'exact' token", () => {
      const info = getTokenDisplayInfo('exact');
      expect(info.label).toBe('exact');
      expect(info.description).toContain('Exact');
    });

    test("returns correct display info for AND operator", () => {
      const info = getTokenDisplayInfo('and');
      expect(info.label).toBe('AND');
      expect(info.description).toContain('All terms');
    });

    test("returns correct display info for OR operator", () => {
      const info = getTokenDisplayInfo('or');
      expect(info.label).toBe('OR');
      expect(info.description).toContain('Any term');
    });
  });
});
