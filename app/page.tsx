"use client"

import { useState } from "react"
import { TraceViewer, VirtualizedTraceViewer, TraceToolbar } from "@/components/ui/trace"
import { filterSpans, exportTrace } from "@/components/ui/trace"
import type { SpanFilters } from "@/components/ui/trace"
import { sampleTrace } from "@/lib/sample-trace"
import { TraceViewerDemo } from "@/components/trace-demo"

export default function Page() {
  const [filters, setFilters] = useState<SpanFilters>({})
  const [selectedSpanId, setSelectedSpanId] = useState<string | null>(null)

  // Apply filters to trace
  const filteredTrace = {
    ...sampleTrace,
    spans: filterSpans(sampleTrace.spans, filters)
  }

  // Create a large trace for virtualization demo
  const largeTrace = {
    ...sampleTrace,
    spans: [...Array(100)].flatMap((_, i) =>
      sampleTrace.spans.map((span, j) => ({
        ...span,
        spanId: `${span.spanId}-${i}-${j}`,
        parentSpanId: span.parentSpanId ? `${span.parentSpanId}-${i}-${j}` : i > 0 ? `${sampleTrace.spans[0].spanId}-${i - 1}-0` : undefined,
      }))
    )
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="border-b border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <p className="mb-2 font-mono text-sm uppercase tracking-widest text-muted-foreground">
            components/ui/trace
          </p>
          <h1 className="mb-3 text-3xl font-bold tracking-tight text-foreground">
            Trace Viewer
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
            Production-ready trace visualization with filtering, search, export, virtualization, and more.
            Use the full <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">{'<TraceViewer />'}</code> or
            build your own with individual primitives like{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">SpanBar</code>,{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">SpanTreeRow</code>, and{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">SpanDetail</code>.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Filtering & Search
            </span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Export (JSON/CSV)
            </span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Virtualization
            </span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Animations
            </span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              TypeScript
            </span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              94+ Tests
            </span>
          </div>
        </div>
      </div>

      {/* Composed Example with Filtering */}
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            With Filtering & Search
          </h2>
          <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            {'<TraceToolbar /> + <TraceViewer />'}
          </span>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          Full-featured trace viewer with filtering by service, status, duration, and search. Export to JSON or CSV.
        </p>
        <div className="overflow-hidden rounded-lg border border-border">
          <TraceToolbar
            trace={sampleTrace}
            filters={filters}
            onFiltersChange={setFilters}
            resultCount={filteredTrace.spans.length}
          />
          <div className="h-[600px]">
            <TraceViewer trace={filteredTrace} />
          </div>
        </div>
      </section>

      {/* Controlled Component Example */}
      <section className="mx-auto max-w-7xl px-6 pb-10 pt-4">
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            Controlled Component
          </h2>
          <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            With callbacks
          </span>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          Control the selected span externally. The component fires callbacks for all user interactions.
        </p>
        <div className="mb-4 flex items-center gap-2">
          <span className="text-sm font-medium">Selected Span:</span>
          <code className="rounded bg-muted px-2 py-1 text-xs">
            {selectedSpanId || "None"}
          </code>
          {selectedSpanId && (
            <button
              onClick={() => setSelectedSpanId(null)}
              className="ml-2 rounded bg-muted px-2 py-1 text-xs hover:bg-muted/80"
            >
              Clear
            </button>
          )}
        </div>
        <div className="h-[600px] overflow-hidden rounded-lg border border-border">
          <TraceViewer
            trace={sampleTrace}
            selectedSpanId={selectedSpanId}
            onSelectSpan={setSelectedSpanId}
            onToggleSpan={(spanId, expanded) => console.log(expanded ? "Expanded:" : "Collapsed:", spanId)}
            onCopySpanId={(spanId) => console.log("Copied span ID:", spanId)}
          />
        </div>
      </section>

      {/* Virtualized Example */}
      <section className="mx-auto max-w-7xl px-6 pb-10 pt-4">
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            Virtualized (Performance)
          </h2>
          <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            {'<VirtualizedTraceViewer />'}
          </span>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          For large traces (1000+ spans), use the virtualized version that only renders visible rows. This demo has {largeTrace.spans.length} spans.
        </p>
        <div className="h-[600px] overflow-hidden rounded-lg border border-border">
          <VirtualizedTraceViewer
            trace={largeTrace}
            rowHeight={40}
            overscan={10}
          />
        </div>
      </section>

      {/* Export Example */}
      <section className="mx-auto max-w-7xl px-6 pb-10 pt-4">
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            Export Functionality
          </h2>
          <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            exportTrace()
          </span>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          Export trace data to JSON or CSV format. Useful for sharing, analysis, or importing into other tools.
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => exportTrace(sampleTrace, "json")}
            className="rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          >
            Export JSON
          </button>
          <button
            onClick={() => exportTrace(sampleTrace, "csv")}
            className="rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          >
            Export CSV
          </button>
          <button
            onClick={() => exportTrace(filteredTrace, "json", "filtered-trace.json")}
            className="rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          >
            Export Filtered Data
          </button>
        </div>
      </section>

      {/* Primitives Showcase */}
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-4">
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            Primitives
          </h2>
          <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            Build your own
          </span>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          Every piece is exported individually. Compose them however you want, override styles with className, or use the context hook to build entirely custom UIs.
        </p>
        <TraceViewerDemo />
      </section>
    </main>
  )
}
