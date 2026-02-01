import type { OpenAPIV3 } from 'openapi-types';

export type HttpMethod = 'get' | 'post' | 'put' | 'delete' | 'patch' | 'head' | 'options' | 'trace';

export interface Endpoint {
  id: string;
  path: string;
  method: HttpMethod;
  operation: OpenAPIV3.OperationObject;
  specId: string;
  specTitle?: string;
  tags: string[];
  summary?: string;
  description?: string;
  deprecated?: boolean;
  parameters?: OpenAPIV3.ParameterObject[];
  requestBody?: OpenAPIV3.RequestBodyObject;
  responses?: OpenAPIV3.ResponsesObject;
}

export interface SearchResult {
  item: Endpoint;
  score: number;
  matches: FuseResultMatch[];
}

export interface FuseResultMatch {
  indices: [number, number][];
  key: string;
  value: string;
}

// Match information for highlighting search results
export interface SearchMatch {
  key: string;
  value: string;
  indices: [number, number][];
}

export interface ParsedSpec {
  id: string;
  title: string;
  version: string;
  description?: string;
  endpoints: Endpoint[];
  raw: OpenAPIV3.Document;
}

export type ViewMode = 'search' | 'explorer';

export type Theme = 'dark' | 'light' | 'system';

export interface SearchFilters {
  methods: HttpMethod[];
  specs: string[];
  tags: string[];
}

export interface AppState {
  // Data
  specs: ParsedSpec[];
  endpoints: Endpoint[];
  
  // Search
  searchQuery: string;
  searchResults: Endpoint[];
  isSearching: boolean;
  filters: SearchFilters;
  activeMatches: Map<string, SearchMatch[]>; // endpointId -> matches
  
  // UI
  viewMode: ViewMode;
  theme: Theme;
  selectedEndpoint: Endpoint | null;
  expandedGroups: Set<string>;
  collapsedSchemas: Set<string>;
  
  // Actions
  addSpec: (spec: ParsedSpec) => void;
  removeSpec: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: Endpoint[]) => void;
  setActiveMatches: (matches: Map<string, SearchMatch[]>) => void;
  setViewMode: (mode: ViewMode) => void;
  setTheme: (theme: Theme) => void;
  setSelectedEndpoint: (endpoint: Endpoint | null) => void;
  toggleGroup: (groupId: string) => void;
  toggleSchema: (schemaId: string) => void;
  setFilters: (filters: Partial<SearchFilters>) => void;
  clearFilters: () => void;
}

export interface SchemaRef {
  $ref?: string;
  type?: string;
  properties?: Record<string, unknown>;
  items?: unknown;
  required?: string[];
  description?: string;
  format?: string;
  enum?: unknown[];
  oneOf?: unknown[];
  anyOf?: unknown[];
  allOf?: unknown[];
  nullable?: boolean;
  readOnly?: boolean;
  writeOnly?: boolean;
  example?: unknown;
  default?: unknown;
}
