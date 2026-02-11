"use client"

import { TraceViewer } from "@/components/ui/trace"
import { sampleTrace } from "@/lib/sample-trace"
import { TraceViewerDemo } from "@/components/trace-demo"

export default function Page() {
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
            Composable trace visualization primitives with shadcn-style DX.
            Use the full <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">{'<TraceViewer />'}</code> or
            build your own with individual primitives like{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">SpanBar</code>,{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">SpanTreeRow</code>, and{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">SpanDetail</code>.
          </p>
        </div>
      </div>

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
        <div className="h-[600px] overflow-hidden rounded-lg border border-border">
          <TraceViewer trace={sampleTrace} />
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
