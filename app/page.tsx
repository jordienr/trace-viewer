"use client"

import { useState } from "react"
import { TraceViewer, VirtualizedTraceViewer } from "@/components/ui/trace"
import { sampleTrace } from "@/lib/sample-trace"
import { TraceViewerDemo } from "@/components/trace-demo"

export default function Page() {
  const [selectedSpanId, setSelectedSpanId] = useState<string | null>(null)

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
            A production-ready React component for visualizing distributed traces. Built with shadcn/ui patterns for composability and customization.
          </p>
        </div>
      </div>

      {/* Overview Section */}
      <section className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="mb-6 text-2xl font-semibold text-foreground">Overview</h2>

        <div className="space-y-6">
          {/* What is it */}
          <div>
            <h3 className="mb-2 text-lg font-medium text-foreground">What is this component?</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              A React component for visualizing distributed traces in a hierarchical, interactive waterfall view.
              It helps developers understand the flow of requests across microservices, identify performance bottlenecks,
              and debug distributed systems.
            </p>
          </div>

          {/* What are traces and spans */}
          <div>
            <h3 className="mb-2 text-lg font-medium text-foreground">What are traces and spans?</h3>
            <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              <p>
                <strong className="text-foreground">Trace:</strong> A trace represents a single request as it flows through a distributed system.
                It contains a collection of spans that together tell the complete story of that request.
              </p>
              <p>
                <strong className="text-foreground">Span:</strong> A span represents a single unit of work within a trace.
                It has a start time, duration, and can have parent-child relationships with other spans.
                For example, an API request might have child spans for database queries, external API calls, and cache lookups.
              </p>
            </div>
          </div>

          {/* Design philosophy */}
          <div>
            <h3 className="mb-2 text-lg font-medium text-foreground">How is it designed?</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Built with shadcn/ui patterns for maximum flexibility. You can use the fully composed{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">{'<TraceViewer />'}</code>{" "}
              component for quick integration, or build custom UIs with individual primitives like{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">SpanTreeRow</code>,{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">SpanBar</code>, and{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">SpanDetail</code>.
              All primitives are exported individually for full customization.
            </p>
          </div>

          {/* Features list */}
          <div>
            <h3 className="mb-3 text-lg font-medium text-foreground">Features</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">✓</span>
                <div>
                  <p className="text-sm font-medium text-foreground">Hierarchical Visualization</p>
                  <p className="text-xs text-muted-foreground">Tree view with nested span relationships</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">✓</span>
                <div>
                  <p className="text-sm font-medium text-foreground">Waterfall Timeline</p>
                  <p className="text-xs text-muted-foreground">Visual timeline showing span durations</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">✓</span>
                <div>
                  <p className="text-sm font-medium text-foreground">Interactive Controls</p>
                  <p className="text-xs text-muted-foreground">Expand/collapse, select, hover tooltips</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">✓</span>
                <div>
                  <p className="text-sm font-medium text-foreground">Resizable Panels</p>
                  <p className="text-xs text-muted-foreground">Adjust tree/waterfall and detail panel widths</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">✓</span>
                <div>
                  <p className="text-sm font-medium text-foreground">Performance Optimized</p>
                  <p className="text-xs text-muted-foreground">Virtualization for 1000+ spans</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">✓</span>
                <div>
                  <p className="text-sm font-medium text-foreground">Fully Typed</p>
                  <p className="text-xs text-muted-foreground">Complete TypeScript support</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">✓</span>
                <div>
                  <p className="text-sm font-medium text-foreground">Accessible</p>
                  <p className="text-xs text-muted-foreground">Keyboard navigation, ARIA labels</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">✓</span>
                <div>
                  <p className="text-sm font-medium text-foreground">Customizable</p>
                  <p className="text-xs text-muted-foreground">CSS variables, composable primitives</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">✓</span>
                <div>
                  <p className="text-sm font-medium text-foreground">Error Handling</p>
                  <p className="text-xs text-muted-foreground">Validation, error boundaries, empty states</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">✓</span>
                <div>
                  <p className="text-sm font-medium text-foreground">Controlled Components</p>
                  <p className="text-xs text-muted-foreground">Full control over state and callbacks</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">✓</span>
                <div>
                  <p className="text-sm font-medium text-foreground">Tested</p>
                  <p className="text-xs text-muted-foreground">Comprehensive test coverage</p>
                </div>
              </div>
            </div>
          </div>

          {/* Installation */}
          <div>
            <h3 className="mb-3 text-lg font-medium text-foreground">Installation</h3>
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <pre className="overflow-x-auto text-xs">
                <code className="text-foreground">npm install lucide-react framer-motion @radix-ui/react-tooltip @tanstack/react-virtual</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Composed Example */}
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            Composed
          </h2>
          <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            {'<TraceViewer trace={data} />'}
          </span>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          Drop-in component. Pass your trace data and get a full waterfall viewer with tree navigation and detail panel.
        </p>
        <div className="mb-4 rounded-lg border border-border bg-muted/30 p-4">
          <pre className="overflow-x-auto text-xs">
            <code className="text-foreground">{`import { TraceViewer } from "@/components/ui/trace"

<TraceViewer trace={trace} />`}</code>
          </pre>
        </div>
        <div className="h-[600px] overflow-hidden rounded-lg border border-border">
          <TraceViewer trace={sampleTrace} />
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
        <div className="mb-4 rounded-lg border border-border bg-muted/30 p-4">
          <pre className="overflow-x-auto text-xs">
            <code className="text-foreground">{`const [selectedSpanId, setSelectedSpanId] = useState<string | null>(null)

<TraceViewer
  trace={trace}
  selectedSpanId={selectedSpanId}
  onSelectSpan={setSelectedSpanId}
  onToggleSpan={(spanId, expanded) => {
    console.log(expanded ? "Expanded" : "Collapsed", spanId)
  }}
/>`}</code>
          </pre>
        </div>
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
        <div className="mb-4 rounded-lg border border-border bg-muted/30 p-4">
          <pre className="overflow-x-auto text-xs">
            <code className="text-foreground">{`import { VirtualizedTraceViewer } from "@/components/ui/trace"

<VirtualizedTraceViewer
  trace={largeTrace}
  rowHeight={40}
  overscan={10}
/>`}</code>
          </pre>
        </div>
        <div className="h-[600px] overflow-hidden rounded-lg border border-border">
          <VirtualizedTraceViewer
            trace={largeTrace}
            rowHeight={40}
            overscan={10}
          />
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
