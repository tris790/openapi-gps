import { serve } from "bun";
import index from "./index.html";
import SwaggerParser from "@apidevtools/swagger-parser";
import type { OpenAPIV3 } from "openapi-types";

interface ParsedEndpoint {
  id: string;
  path: string;
  method: string;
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

interface ParsedSpec {
  id: string;
  title: string;
  version: string;
  description?: string;
  endpoints: ParsedEndpoint[];
  raw: OpenAPIV3.Document;
}

const METHODS = ['get', 'post', 'put', 'delete', 'patch', 'head', 'options', 'trace'] as const;

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

async function parseOpenAPISpec(text: string, specId: string): Promise<ParsedSpec> {
  // Parse and validate the spec but keep $ref pointers intact
  // to avoid circular references that can't be serialized to JSON
  const parsed = (await SwaggerParser.parse(JSON.parse(text))) as OpenAPIV3.Document;
  
  const title = parsed.info?.title || 'Untitled API';
  const version = parsed.info?.version || '1.0.0';
  const description = parsed.info?.description;
  
  const endpoints: ParsedEndpoint[] = [];
  
  // Parse paths
  if (parsed.paths) {
    for (const [path, pathItem] of Object.entries(parsed.paths)) {
      if (!pathItem) continue;
      
      for (const method of METHODS) {
        const operation = (pathItem as Record<string, OpenAPIV3.OperationObject>)[method];
        if (!operation) continue;
        
        const endpoint: ParsedEndpoint = {
          id: `${specId}-${method}-${path}`,
          path,
          method,
          operation,
          specId,
          specTitle: title,
          tags: operation.tags || [],
          summary: operation.summary,
          description: operation.description,
          deprecated: operation.deprecated,
          parameters: [
            ...(pathItem.parameters || []),
            ...(operation.parameters || []),
          ] as OpenAPIV3.ParameterObject[],
          requestBody: operation.requestBody as OpenAPIV3.RequestBodyObject | undefined,
          responses: operation.responses as OpenAPIV3.ResponsesObject | undefined,
        };
        
        endpoints.push(endpoint);
      }
    }
  }
  
  return {
    id: specId,
    title,
    version,
    description,
    endpoints,
    raw: parsed,
  };
}

const server = serve({
  routes: {
    // API: Parse OpenAPI spec from file upload
    "/api/parse": {
      async POST(req) {
        try {
          const formData = await req.formData();
          const file = formData.get("file") as File;
          
          if (!file) {
            return Response.json({ error: "No file provided" }, { status: 400 });
          }
          
          const text = await file.text();
          const specId = generateId();
          const parsed = await parseOpenAPISpec(text, specId);
          
          return Response.json(parsed);
        } catch (error) {
          console.error("Parse error:", error);
          return Response.json(
            { error: error instanceof Error ? error.message : "Failed to parse spec" },
            { status: 500 }
          );
        }
      },
    },
    
    // API: Parse OpenAPI spec from URL
    "/api/parse-url": {
      async POST(req) {
        try {
          const { url: specUrl } = await req.json();
          
          if (!specUrl) {
            return Response.json({ error: "No URL provided" }, { status: 400 });
          }
          
          const response = await fetch(specUrl);
          if (!response.ok) {
            throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
          }
          
          const text = await response.text();
          const specId = generateId();
          const parsed = await parseOpenAPISpec(text, specId);
          
          return Response.json(parsed);
        } catch (error) {
          console.error("Parse URL error:", error);
          return Response.json(
            { error: error instanceof Error ? error.message : "Failed to parse spec from URL" },
            { status: 500 }
          );
        }
      },
    },
    
    // Health check
    "/api/health": {
      GET: () => Response.json({ status: "ok" }),
    },
    
    // Serve the React app for all other routes
    "/*": index,
  },
  
  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,
    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 OpenAPI GPS running at ${server.url}`);
