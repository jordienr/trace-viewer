# Trace Viewer Component

![Coverage](https://img.shields.io/badge/coverage-90.5%25-brightgreen)
![Tests](https://img.shields.io/badge/tests-94%20passing-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)
![React](https://img.shields.io/badge/React-19-blue)

A production-ready React component for visualizing distributed traces. Built with shadcn/ui patterns for composability and customization.

## Overview

### What is this component?

A React component for visualizing distributed traces in a hierarchical, interactive waterfall view. It helps developers understand the flow of requests across microservices, identify performance bottlenecks, and debug distributed systems.

### What are traces and spans?

**Trace:** A trace represents a single request as it flows through a distributed system. It contains a collection of spans that together tell the complete story of that request.

**Span:** A span represents a single unit of work within a trace. It has a start time, duration, and can have parent-child relationships with other spans. For example, an API request might have child spans for database queries, external API calls, and cache lookups.

### How is it designed?

Built with shadcn/ui patterns for maximum flexibility. You can use the fully composed `<TraceViewer />` component for quick integration, or build custom UIs with individual primitives like `SpanTreeRow`, `SpanBar`, and `SpanDetail`. All primitives are exported individually for full customization.

## Features

- ✓ **Hierarchical Visualization** - Tree view with nested span relationships
- ✓ **Waterfall Timeline** - Visual timeline showing span durations
- ✓ **Interactive Controls** - Expand/collapse, select, hover tooltips
- ✓ **Resizable Panels** - Adjust tree/waterfall and detail panel widths
- ✓ **Performance Optimized** - Virtualization for 1000+ spans
- ✓ **Fully Typed** - Complete TypeScript support
- ✓ **Accessible** - Keyboard navigation, ARIA labels
- ✓ **Customizable** - CSS variables, composable primitives
- ✓ **Error Handling** - Validation, error boundaries, empty states
- ✓ **Controlled Components** - Full control over state and callbacks
- ✓ **Tested** - Comprehensive test coverage

## Installation

```bash
npm install lucide-react framer-motion @radix-ui/react-tooltip @tanstack/react-virtual
```

## Quick Start

### Basic Usage

```tsx
import { TraceViewer } from "@/components/ui/trace"
import type { Trace } from "@/components/ui/trace"

const trace: Trace = {
  traceId: "trace-123",
  spans: [
    {
      spanId: "span-1",
      parentSpanId: undefined,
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
    {
      spanId: "span-2",
      parentSpanId: "span-1",
      operationName: "Query users table",
      serviceName: "database",
      startTime: 1100,
      duration: 300,
      status: "ok"
    }
  ]
}

export default function App() {
  return <TraceViewer trace={trace} />
}
```

### Virtualized (for large traces)

For traces with 1000+ spans, use the virtualized version for better performance:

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

Control the selected span state externally:

```tsx
import { TraceViewer } from "@/components/ui/trace"
import { useState } from "react"

export default function App() {
  const [selectedSpanId, setSelectedSpanId] = useState<string | null>(null)

  return (
    <TraceViewer
      trace={trace}
      selectedSpanId={selectedSpanId}
      onSelectSpan={setSelectedSpanId}
      onToggleSpan={(spanId, expanded) => {
        console.log(`Span ${spanId} ${expanded ? 'expanded' : 'collapsed'}`)
      }}
    />
  )
}
```

### With Callbacks

Listen to user interactions:

```tsx
<TraceViewer
  trace={trace}
  onSelectSpan={(spanId) => console.log("Selected:", spanId)}
  onToggleSpan={(spanId, expanded) => console.log("Toggled:", spanId)}
  onExpandAll={() => console.log("Expanded all")}
  onCollapseAll={() => console.log("Collapsed all")}
  onCopyTraceId={(traceId) => console.log("Copied trace ID:", traceId)}
  onCopySpanId={(spanId) => console.log("Copied span ID:", spanId)}
/>
```

### Custom Layout with Primitives

Build your own custom UI using the primitives:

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

Validate trace data before rendering:

```tsx
import { TraceViewer, validateTraceData, TraceErrorBoundary } from "@/components/ui/trace"

export default function App() {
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
  onSelectSpan?: (spanId: string | null) => void
  onToggleSpan?: (spanId: string, expanded: boolean) => void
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

### Trace Type

```typescript
interface Trace {
  traceId: string
  spans: Span[]
}

interface Span {
  spanId: string
  parentSpanId?: string
  operationName: string
  serviceName: string
  startTime: number      // Unix timestamp in ms
  duration: number       // Duration in ms
  status: SpanStatus     // "ok" | "error" | "unset" | "deadlined"
  attributes?: SpanAttributes
}

type SpanAttributes = Record<string, string | number | boolean>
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

### Utilities

- `buildSpanTree(spans, expandedIds, selectedId)` - Build hierarchical tree structure
- `flattenVisibleSpans(tree)` - Flatten tree for rendering
- `formatDuration(ms)` - Format duration (e.g., "1.23s", "456ms")
- `getStatusColor(status)` - Get color for status
- `generateTimelineTicks(duration, count)` - Generate timeline tick marks
- `validateTrace(trace)` - Validate trace structure
- `detectCircularReferences(spans)` - Detect circular parent-child relationships
- `detectOrphanedSpans(spans)` - Detect spans with missing parents

## Theming

The component uses CSS variables for theming. Customize colors in your CSS:

```css
:root {
  --trace-ok: #10b981;
  --trace-error: #ef4444;
  --trace-warning: #f59e0b;
  --trace-neutral: #6b7280;
}

.dark {
  --trace-ok: #10b981;
  --trace-error: #ef4444;
  --trace-warning: #f59e0b;
  --trace-neutral: #6b7280;
}
```

Or use shadcn's built-in theming via Tailwind classes.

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
      parentSpanId: span.parentSpanId || undefined,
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

## License

MIT

## Credits

Built with:
- React 19
- TypeScript
- Radix UI
- Tailwind CSS
- Framer Motion
- @tanstack/react-virtual
- Lucide Icons

Inspired by Jaeger UI, Zipkin, and Grafana Tempo.
