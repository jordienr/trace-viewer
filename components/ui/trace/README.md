# Trace Viewer Component

A production-ready, world-class trace visualization component for React applications. Built with shadcn/ui patterns, offering both composed components for quick setup and primitives for advanced customization.

## Features

- **Hierarchical Trace Visualization**: Visualize distributed traces with nested span relationships
- **Performance Optimized**: Virtualization support for 1000+ spans, memoization, and efficient re-rendering
- **Interactive**: Expand/collapse spans, select spans, search, filter, and export data
- **Fully Typed**: Complete TypeScript support with comprehensive type definitions
- **Accessible**: Built with Radix UI primitives for WCAG compliance
- **Customizable**: Theming support via CSS variables, composable primitives for custom layouts
- **Error Handling**: Built-in validation, error boundaries, loading/empty states
- **Tested**: 94+ comprehensive tests with Vitest and React Testing Library

## Installation

```bash
npm install lucide-react framer-motion @radix-ui/react-tooltip @tanstack/react-virtual
```

## Quick Start

### Basic Usage (Composed)

```tsx
import { TraceViewer } from "@/components/ui/trace"
import type { Trace } from "@/components/ui/trace"

const trace: Trace = {
  traceId: "trace-123",
  spans: [
    {
      spanId: "span-1",
      parentSpanId: null,
      operationName: "GET /api/users",
      serviceName: "api-gateway",
      startTime: 1000,
      duration: 500,
      status: "ok",
      attributes: {
        "http.method": "GET",
        "http.status_code": 200
      }
    },
    // ... more spans
  ]
}

export default function App() {
  return <TraceViewer trace={trace} />
}
```

### With Filtering and Export

```tsx
import { TraceViewer, TraceToolbar } from "@/components/ui/trace"
import { filterSpans } from "@/components/ui/trace"
import { useState } from "react"

export default function App() {
  const [filters, setFilters] = useState({})
  const filteredTrace = {
    ...trace,
    spans: filterSpans(trace.spans, filters)
  }

  return (
    <div>
      <TraceToolbar
        trace={trace}
        filters={filters}
        onFiltersChange={setFilters}
        resultCount={filteredTrace.spans.length}
      />
      <TraceViewer trace={filteredTrace} />
    </div>
  )
}
```

### Virtualized (for large traces)

```tsx
import { VirtualizedTraceViewer } from "@/components/ui/trace"

export default function App() {
  return (
    <VirtualizedTraceViewer
      trace={largeTrace}
      rowHeight={40}
      overscan={10}
    />
  )
}
```

## Advanced Usage

### Controlled Component

```tsx
import { TraceViewer } from "@/components/ui/trace"
import { useState } from "react"

export default function App() {
  const [selectedSpanId, setSelectedSpanId] = useState<string | null>(null)
  const [expandedSpanIds, setExpandedSpanIds] = useState<string[]>([])

  return (
    <TraceViewer
      trace={trace}
      selectedSpanId={selectedSpanId}
      onSpanSelect={setSelectedSpanId}
      expandedSpanIds={expandedSpanIds}
      onExpandedSpansChange={setExpandedSpanIds}
      onSpanExpand={(spanId) => console.log("Expanded:", spanId)}
      onSpanCollapse={(spanId) => console.log("Collapsed:", spanId)}
    />
  )
}
```

### With Callbacks

```tsx
<TraceViewer
  trace={trace}
  onSpanSelect={(spanId) => console.log("Selected:", spanId)}
  onSpanExpand={(spanId) => console.log("Expanded:", spanId)}
  onSpanCollapse={(spanId) => console.log("Collapsed:", spanId)}
  onExpandAll={() => console.log("Expanded all")}
  onCollapseAll={() => console.log("Collapsed all")}
  onCopyTraceId={(traceId) => console.log("Copied trace ID:", traceId)}
  onCopySpanId={(spanId) => console.log("Copied span ID:", spanId)}
  onAttributeSearch={(key, value) => console.log("Search:", key, value)}
/>
```

### Custom Layout with Primitives

```tsx
import {
  TraceProvider,
  useTrace,
  SpanTreeRow,
  SpanDetail,
  TraceTimeline,
  TraceHeader
} from "@/components/ui/trace"

function CustomTraceView() {
  const { visibleSpans, selectedSpan } = useTrace()

  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <TraceTimeline />
        {visibleSpans.map((node) => (
          <SpanTreeRow key={node.span.spanId} node={node} />
        ))}
      </div>
      {selectedSpan && (
        <div>
          <SpanDetail span={selectedSpan} />
        </div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <TraceProvider trace={trace}>
      <TraceHeader />
      <CustomTraceView />
    </TraceProvider>
  )
}
```

### Error Handling and Validation

```tsx
import { TraceViewer, validateTraceData, TraceErrorBoundary } from "@/components/ui/trace"

export default function App() {
  // Validate trace data before rendering
  const validation = validateTraceData(trace)

  if (!validation.valid) {
    return (
      <div>
        <h2>Invalid Trace Data</h2>
        <ul>
          {validation.errors.map((error, i) => (
            <li key={i}>{error.message}</li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <TraceErrorBoundary>
      <TraceViewer trace={trace} />
    </TraceErrorBoundary>
  )
}
```

### Export Functionality

```tsx
import { exportTrace, exportFilteredSpans } from "@/components/ui/trace"

function ExportButtons() {
  return (
    <div>
      <button onClick={() => exportTrace(trace, "json")}>
        Export JSON
      </button>
      <button onClick={() => exportTrace(trace, "csv")}>
        Export CSV
      </button>
      <button onClick={() => exportFilteredSpans(filteredSpans, "json")}>
        Export Filtered Spans
      </button>
    </div>
  )
}
```

### Filtering

```tsx
import { filterSpans, getUniqueServices, getDurationStats } from "@/components/ui/trace"

// Filter spans
const filters = {
  services: ["api-gateway", "auth-service"],
  statuses: ["error"],
  minDuration: 100,
  maxDuration: 5000,
  searchQuery: "database"
}
const filtered = filterSpans(trace.spans, filters)

// Get unique services
const services = getUniqueServices(trace.spans)

// Get duration statistics
const stats = getDurationStats(trace.spans)
console.log(stats) // { min, max, avg, median }
```

## API Reference

### TraceViewer Props

```typescript
interface TraceViewerProps {
  // Required
  trace: Trace

  // Optional - State control
  selectedSpanId?: string | null
  expandedSpanIds?: string[]
  defaultExpandedSpanIds?: string[]

  // Optional - Callbacks
  onSpanSelect?: (spanId: string | null) => void
  onSpanExpand?: (spanId: string) => void
  onSpanCollapse?: (spanId: string) => void
  onExpandedSpansChange?: (spanIds: string[]) => void
  onExpandAll?: () => void
  onCollapseAll?: () => void
  onCopyTraceId?: (traceId: string) => void
  onCopySpanId?: (spanId: string) => void
  onAttributeSearch?: (key: string, value: string) => void

  // Optional - UI states
  isLoading?: boolean
  isEmpty?: boolean

  // Optional - Other
  className?: string
}
```

### VirtualizedTraceViewer Props

Extends `TraceViewerProps` with:

```typescript
interface VirtualizedTraceViewerProps extends TraceViewerProps {
  rowHeight?: number    // Default: 40
  overscan?: number     // Default: 10
  maxHeight?: string    // Default: "600px"
}
```

### TraceToolbar Props

```typescript
interface TraceToolbarProps {
  trace: Trace
  filters: SpanFilters
  onFiltersChange: (filters: SpanFilters) => void
  resultCount?: number
  className?: string
}
```

### Trace Type

```typescript
interface Trace {
  traceId: string
  spans: Span[]
}

interface Span {
  spanId: string
  parentSpanId: string | null
  operationName: string
  serviceName: string
  startTime: number      // Unix timestamp in ms
  duration: number       // Duration in ms
  status: SpanStatus     // "ok" | "error" | "unset"
  attributes?: SpanAttributes
}

type SpanAttributes = Record<string, string | number | boolean>
```

### SpanFilters Type

```typescript
interface SpanFilters {
  services?: string[]
  statuses?: SpanStatus[]
  minDuration?: number
  maxDuration?: number
  searchQuery?: string
}
```

## Primitives

For advanced use cases, use the primitive components directly:

### TraceProvider & Context

```tsx
<TraceProvider trace={trace}>
  {/* Your custom layout */}
</TraceProvider>
```

```typescript
const {
  trace,
  spanTree,
  visibleSpans,
  selectedSpan,
  expandedIds,
  selectSpan,
  toggleSpan,
  expandAll,
  collapseAll,
} = useTrace()
```

### Components

- `<TraceHeader />` - Trace metadata (trace ID, duration, span count, etc.)
- `<TraceTimeline />` - Horizontal timeline with time markers
- `<SpanTreeRow />` - Individual span row with expand/collapse, status, duration
- `<SpanBar />` - Visual bar representing span duration in timeline
- `<SpanStatusDot />` - Colored status indicator dot
- `<SpanDetail />` - Detailed span information panel
- `<SpanTooltip />` - Rich hover tooltip for spans
- `<TraceToolbar />` - Search, filter, and export controls

### Utilities

- `buildSpanTree(spans)` - Build hierarchical tree structure
- `flattenVisibleSpans(tree, expandedIds)` - Flatten tree for rendering
- `formatDuration(ms)` - Format duration (e.g., "1.23s", "456ms")
- `getStatusColor(status)` - Get color for status
- `generateTimelineTicks(start, end)` - Generate timeline tick marks
- `validateTrace(trace)` - Validate trace structure
- `detectCircularReferences(spans)` - Detect circular parent-child relationships
- `detectOrphanedSpans(spans)` - Detect spans with missing parents

## Theming

The component uses CSS variables for theming. Customize colors in your CSS:

```css
:root {
  --trace-bg: white;
  --trace-border: #e5e7eb;
  --trace-text: #111827;
  --trace-muted: #6b7280;
  --trace-accent: #3b82f6;

  /* Status colors */
  --trace-status-ok: #10b981;
  --trace-status-error: #ef4444;
  --trace-status-unset: #6b7280;
}

.dark {
  --trace-bg: #1f2937;
  --trace-border: #374151;
  --trace-text: #f9fafb;
  /* ... */
}
```

Or use shadcn's built-in theming via Tailwind classes.

## Testing

The component is thoroughly tested:

```bash
npm test
```

Example tests:

```typescript
import { render, screen } from "@testing-library/react"
import { TraceViewer } from "@/components/ui/trace"

test("renders trace with spans", () => {
  render(<TraceViewer trace={mockTrace} />)
  expect(screen.getByText("GET /api/users")).toBeInTheDocument()
})
```

## Performance

### Memoization

All frequently rendered components use `React.memo`:
- `SpanTreeRow`
- `SpanBar`
- `SpanStatusDot`

### Virtualization

For traces with 1000+ spans, use `VirtualizedTraceViewer`:

```tsx
<VirtualizedTraceViewer
  trace={largeTrace}
  rowHeight={40}
  overscan={10}
/>
```

### Optimizations

- `useMemo` for expensive calculations (tree building, filtering, stats)
- `useCallback` for stable event handlers
- Controlled re-renders via React Context

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Accessibility

- Full keyboard navigation
- ARIA labels and roles
- Screen reader support
- High contrast mode support

## Examples

See the demo app at `/app/page.tsx` for:
- Basic usage
- Filtering and search
- Export functionality
- Controlled components
- Custom layouts
- Error handling

## OpenTelemetry Integration

This component works seamlessly with OpenTelemetry trace data:

```typescript
import { trace } from "@opentelemetry/api"
import { TraceViewer } from "@/components/ui/trace"

// Convert OTel trace to component format
function convertOTelTrace(otelTrace: OTelTrace): Trace {
  return {
    traceId: otelTrace.traceId,
    spans: otelTrace.spans.map(span => ({
      spanId: span.spanContext().spanId,
      parentSpanId: span.parentSpanId || null,
      operationName: span.name,
      serviceName: span.resource.attributes["service.name"],
      startTime: span.startTime[0] * 1000,
      duration: (span.endTime[0] - span.startTime[0]) * 1000,
      status: span.status.code === 0 ? "ok" : "error",
      attributes: span.attributes
    }))
  }
}
```

## Contributing

This component follows shadcn/ui patterns:
1. Copy the component files to your project
2. Customize as needed
3. The component is yours to maintain and modify

## License

MIT - Use freely in your projects

## Credits

Built with:
- React 19
- TypeScript
- Radix UI
- Tailwind CSS
- Framer Motion
- @tanstack/react-virtual
- Lucide Icons

Inspired by:
- Jaeger UI
- Zipkin
- Grafana Tempo
- Datadog APM

---

For issues, feature requests, or questions, please open an issue in the repository.
