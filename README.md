# OpenAPI GPS

A fast, beautiful, and intuitive application for navigating OpenAPI specifications. Designed to handle 100,000+ endpoints with instant search and a gorgeous minimal interface.

![OpenAPI GPS](https://via.placeholder.com/800x400/1e293b/60a5fa?text=OpenAPI+GPS)

## Features

### ⚡ Lightning Fast Search
- **Fuzzy search** powered by Fuse.js - finds matches even with typos
- **Multi-term search** - search for multiple criteria at once
- **Instant results** - no waiting, even with massive APIs
- **Ranked by relevance** - most relevant matches shown first

### 🔍 Advanced Filtering
- Filter by HTTP method (GET, POST, PUT, DELETE, etc.)
- Filter by API spec (when multiple loaded)
- Filter by tags
- Combine filters with search queries

### 📊 Schema Visualization
- Collapsible nested schemas
- Syntax highlighting for types
- Shows constraints (min, max, pattern, etc.)
- Handles `oneOf`, `anyOf`, `allOf` compositions
- Display enums, examples, and defaults

### 🎨 Beautiful UI
- **Dark theme** by default
- **Light theme** toggle
- **System theme** detection
- Minimal, slick design
- Virtualized lists for 100k+ items

### 📁 File Support
- Drag and drop JSON or YAML files
- Load from URL
- Multiple specs at once

## Getting Started

### Development

```bash
# Install dependencies
bun install

# Run development server
bun run dev

# Open browser to http://localhost:3000
```

### Production Build

```bash
bun run build
```

## Usage

1. **Load an OpenAPI spec** by:
   - Dragging and dropping a JSON/YAML file
   - Loading from a URL

2. **Search endpoints** using the search bar:
   - Type keywords to search paths, descriptions, parameters
   - Use multiple terms for AND logic
   - Results are ranked by relevance

3. **Filter results** using the filter button:
   - Filter by HTTP methods
   - Filter by API specs
   - Filter by tags

4. **View endpoint details** by clicking any result:
   - See parameters (path, query, header)
   - View request body schema
   - Browse response schemas
   - Click schemas to expand/collapse

5. **Switch views** between:
   - **Search view**: Flat list of all matching endpoints
   - **Explorer view**: Grouped by tags with collapsible sections

6. **Toggle theme** using the theme button in the header

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `/` | Focus search |
| `Esc` | Clear search / Close modal |
| `↑` `↓` | Navigate results |
| `Enter` | Select endpoint |
| `Page Up` / `Page Down` | Scroll results |

## Architecture

### Performance Optimizations

- **Virtualized lists**: Only renders visible items for 100k+ endpoints
- **Fuse.js search**: Client-side fuzzy search with sub-50ms response
- **Debounced search**: Prevents excessive re-renders while typing
- **RAF throttling**: Smooth 60fps scrolling
- **Zustand state**: Minimal re-renders with atomic subscriptions

### Tech Stack

- **Runtime**: Bun
- **Framework**: React 19
- **Bundler**: Bun built-in bundler
- **State**: Zustand
- **Search**: Fuse.js
- **Styling**: CSS custom properties (no CSS-in-JS overhead)

## Project Structure

```
src/
├── components/
│   ├── EndpointCard.tsx      # Endpoint display component
│   ├── EndpointDetail.tsx    # Modal for endpoint details
│   ├── FileLoader.tsx        # Drag & drop file loading
│   ├── SchemaViewer.tsx      # Recursive schema visualization
│   ├── SearchBar.tsx         # Search with filters
│   ├── SpecList.tsx          # Loaded specs sidebar
│   ├── ThemeToggle.tsx       # Dark/light theme switcher
│   └── VirtualList.tsx       # High-performance virtualized list
├── types.ts                  # TypeScript type definitions
├── store.ts                  # Zustand state management
├── parser.ts                 # OpenAPI spec parsing
├── search.ts                 # Fuse.js search index
├── index.css                 # Global styles
├── App.tsx                   # Main application
└── frontend.tsx              # Entry point
```

## License

MIT
