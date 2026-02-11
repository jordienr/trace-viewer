import React from "react"
import { ChevronRight, Layers, Box, GitBranch, Columns3, Search, Settings2 } from "lucide-react"

/* ─────────────────────────────────────────────
 * Inline documentation explaining trace concepts
 * and component architecture
 * ───────────────────────────────────────────── */

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 text-base font-semibold tracking-tight text-foreground">
      {children}
    </h3>
  )
}

function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
      {children}
    </code>
  )
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-4">
      <code className="font-mono text-[13px] leading-relaxed text-foreground">
        {children}
      </code>
    </pre>
  )
}

/* ─── Concepts Section ────────────────────── */

function ConceptCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="mb-3 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-foreground">
          {icon}
        </div>
        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      </div>
      <div className="text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </div>
  )
}

function TraceConcepts() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <ConceptCard icon={<Layers className="h-4 w-4" />} title="Trace">
        A trace represents a single end-to-end request flowing through your
        system. It is a collection of spans that share a{" "}
        <InlineCode>traceId</InlineCode>. Think of it as the full story of a
        request -- from the moment it enters your system to when the response
        is sent back.
      </ConceptCard>
      <ConceptCard icon={<Box className="h-4 w-4" />} title="Span">
        A span is one unit of work within a trace. Each span has a name, a
        duration, a status, and optional attributes. Spans can be nested -- a
        parent span represents a broader operation (like handling an HTTP
        request) while child spans represent sub-operations (like database
        queries or middleware).
      </ConceptCard>
      <ConceptCard icon={<GitBranch className="h-4 w-4" />} title="Span Tree">
        Spans form a tree via <InlineCode>parentSpanId</InlineCode>. The root
        span has no parent. Child spans are indented in the tree view and can
        be expanded or collapsed. The waterfall bars show the timing
        relationship between spans -- when they started relative to the trace
        and how long each one took.
      </ConceptCard>
    </div>
  )
}

/* ─── Data Shape ──────────────────────────── */

function DataShape() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <SectionHeading>Trace Shape</SectionHeading>
        <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
          The top-level data structure. Pass this directly to{" "}
          <InlineCode>{"<TraceViewer />"}</InlineCode>.
        </p>
        <CodeBlock>
          {`interface Trace {
  traceId: string
  rootSpan?: string
  spans: Span[]
}`}
        </CodeBlock>
      </div>
      <div>
        <SectionHeading>Span Shape</SectionHeading>
        <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
          Each span in the <InlineCode>spans</InlineCode> array describes one
          unit of work.
        </p>
        <CodeBlock>
          {`interface Span {
  spanId: string
  parentSpanId?: string   // omit for root
  operationName: string   // e.g. "GET /api/users"
  serviceName: string     // e.g. "http.server"
  startTime: number       // epoch ms
  duration: number        // ms
  status: "ok" | "error" | "unset" | "deadlined"
  attributes?: Record<string, string | number | boolean>
}`}
        </CodeBlock>
      </div>
    </div>
  )
}

/* ─── Architecture Diagram ────────────────── */

function ArchNode({
  label,
  sub,
  highlight,
}: {
  label: string
  sub?: string
  highlight?: boolean
}) {
  return (
    <div
      className={`flex flex-col items-center gap-0.5 rounded-lg border px-4 py-2.5 text-center ${
        highlight
          ? "border-foreground/20 bg-foreground/5 text-foreground"
          : "border-border bg-card text-foreground"
      }`}
    >
      <span className="font-mono text-xs font-semibold">{label}</span>
      {sub && (
        <span className="font-mono text-[10px] text-muted-foreground">
          {sub}
        </span>
      )}
    </div>
  )
}

function ArchitectureDiagram() {
  return (
    <div>
      <SectionHeading>Component Architecture</SectionHeading>
      <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
        Two ways to use the library. The composed{" "}
        <InlineCode>{"<TraceViewer />"}</InlineCode> assembles all primitives
        for you. Or use the primitives directly for full control.
      </p>

      <div className="rounded-lg border border-border bg-card p-6">
        {/* Layer 1: Composed */}
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Composed
        </div>
        <div className="mb-6 flex justify-center">
          <ArchNode label="<TraceViewer />" sub="Drop-in, zero config" highlight />
        </div>

        {/* Arrow */}
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="h-px flex-1 bg-border" />
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
            Composes
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Layer 2: Primitives */}
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Primitives
        </div>
        <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
          <ArchNode label="<TraceHeader />" />
          <ArchNode label="<SpanTreeRow />" />
          <ArchNode label="<SpanBar />" />
          <ArchNode label="<SpanDetail />" />
          <ArchNode label="<TraceTimeline />" />
          <ArchNode label="<SpanStatusDot />" />
        </div>

        {/* Arrow */}
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="h-px flex-1 bg-border" />
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
            Powered by
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Layer 3: Context + Utils */}
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Context & Utilities
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <ArchNode label="<TraceProvider />" sub="React context" />
          <ArchNode label="useTrace()" sub="Hook" />
          <ArchNode label="buildSpanTree()" sub="Utility" />
          <ArchNode label="formatDuration()" sub="Utility" />
        </div>
      </div>
    </div>
  )
}

/* ─── Usage Examples ──────────────────────── */

function UsageExamples() {
  return (
    <div>
      <SectionHeading>Usage</SectionHeading>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick start */}
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded bg-foreground text-[10px] font-bold text-background">
              1
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              Quick Start (Composed)
            </h4>
          </div>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
            Pass a <InlineCode>Trace</InlineCode> object and you get a full
            waterfall viewer with tree, timeline, and detail panel.
          </p>
          <CodeBlock>
            {`import { TraceViewer } from "@/components/ui/trace"

<TraceViewer trace={myTrace} />`}
          </CodeBlock>
        </div>

        {/* Controlled */}
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded bg-foreground text-[10px] font-bold text-background">
              2
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              Controlled State
            </h4>
          </div>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
            Manage selection externally. Useful when you need to sync trace
            selection with other parts of your UI.
          </p>
          <CodeBlock>
            {`<TraceViewer
  trace={myTrace}
  selectedSpanId={selected}
  onSelectSpan={setSelected}
/>`}
          </CodeBlock>
        </div>

        {/* Primitives */}
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded bg-foreground text-[10px] font-bold text-background">
              3
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              Custom Layout with Primitives
            </h4>
          </div>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
            Wrap with <InlineCode>{"<TraceProvider>"}</InlineCode>, then
            compose primitives however you want. The{" "}
            <InlineCode>useTrace()</InlineCode> hook gives you tree state,
            selection, and expand/collapse controls.
          </p>
          <CodeBlock>
            {`import {
  TraceProvider,
  useTrace,
  SpanTreeRow,
  SpanBar,
  SpanDetail,
  TraceTimeline,
} from "@/components/ui/trace"

<TraceProvider trace={myTrace}>
  <MyCustomLayout />
</TraceProvider>

function MyCustomLayout() {
  const { visibleSpans, selectSpan } = useTrace()
  // build whatever UI you want
}`}
          </CodeBlock>
        </div>

        {/* Standalone */}
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded bg-foreground text-[10px] font-bold text-background">
              4
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              Standalone Primitives
            </h4>
          </div>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
            Every primitive works on its own. Use{" "}
            <InlineCode>{"<SpanBar>"}</InlineCode> in a table,{" "}
            <InlineCode>SpanStatusDot</InlineCode> in a list, or{" "}
            <InlineCode>formatDuration()</InlineCode> anywhere.
          </p>
          <CodeBlock>
            {`import { SpanBar, SpanStatusDot, formatDuration }
  from "@/components/ui/trace"

<SpanBar
  offsetPercent={5}
  widthPercent={40}
  duration={261}
  status="error"
/>

<SpanStatusDot status="ok" size="md" />

formatDuration(2610) // "2.61s"`}
          </CodeBlock>
        </div>
      </div>
    </div>
  )
}

/* ─── Component API Reference ─────────────── */

function PropRow({
  name,
  type,
  desc,
  def,
}: {
  name: string
  type: string
  desc: string
  def?: string
}) {
  return (
    <tr className="border-b border-border/50 last:border-b-0">
      <td className="px-3 py-2 align-top font-mono text-xs font-medium text-foreground">
        {name}
      </td>
      <td className="px-3 py-2 align-top font-mono text-[11px] text-muted-foreground">
        {type}
      </td>
      <td className="px-3 py-2 align-top text-xs text-muted-foreground">
        {desc}
      </td>
      <td className="px-3 py-2 align-top font-mono text-[11px] text-muted-foreground">
        {def ?? "--"}
      </td>
    </tr>
  )
}

function APITable({
  title,
  icon,
  desc,
  props,
}: {
  title: string
  icon: React.ReactNode
  desc: string
  props: { name: string; type: string; desc: string; def?: string }[]
}) {
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-muted text-foreground">
          {icon}
        </div>
        <div>
          <h4 className="font-mono text-sm font-semibold text-foreground">
            {"<"}{title}{" />"}
          </h4>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Prop
              </th>
              <th className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Type
              </th>
              <th className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Description
              </th>
              <th className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Default
              </th>
            </tr>
          </thead>
          <tbody>
            {props.map((p) => (
              <PropRow key={p.name} {...p} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function APIReference() {
  return (
    <div>
      <SectionHeading>API Reference</SectionHeading>
      <div className="grid gap-4">
        <APITable
          title="TraceViewer"
          icon={<Columns3 className="h-3.5 w-3.5" />}
          desc="Fully composed trace viewer. Renders tree, waterfall, and detail panel."
          props={[
            { name: "trace", type: "Trace", desc: "The trace data object containing all spans." },
            { name: "selectedSpanId", type: "string | null", desc: "Controlled: currently selected span ID." },
            { name: "onSelectSpan", type: "(id: string | null) => void", desc: "Called when span selection changes." },
            { name: "showDetail", type: "boolean", desc: "Whether to show the detail panel on selection.", def: "true" },
            { name: "treeWidthPercent", type: "number", desc: "Width of the span tree column as a percentage.", def: "35" },
          ]}
        />
        <APITable
          title="TraceProvider"
          icon={<Settings2 className="h-3.5 w-3.5" />}
          desc="Context provider for building custom trace UIs with primitives."
          props={[
            { name: "trace", type: "Trace", desc: "The trace data." },
            { name: "defaultExpandedSpanIds", type: "string[]", desc: "Span IDs to expand initially.", def: "root spans" },
            { name: "selectedSpanId", type: "string | null", desc: "Controlled selected span." },
            { name: "onSelectSpan", type: "(id) => void", desc: "Selection change callback." },
            { name: "onToggleSpan", type: "(id, expanded) => void", desc: "Expand/collapse callback." },
          ]}
        />
        <APITable
          title="SpanBar"
          icon={<ChevronRight className="h-3.5 w-3.5" />}
          desc="Waterfall timing bar showing a span's offset and duration."
          props={[
            { name: "offsetPercent", type: "number", desc: "Left offset as a percentage of the total trace duration." },
            { name: "widthPercent", type: "number", desc: "Width as a percentage of the total trace duration." },
            { name: "duration", type: "number", desc: "Duration in ms, displayed as a label." },
            { name: "status", type: "SpanStatus", desc: "Status determines bar color (ok, error, unset, deadlined)." },
            { name: "showLabel", type: "boolean", desc: "Whether to show the duration label.", def: "true" },
          ]}
        />
        <APITable
          title="SpanDetail"
          icon={<Search className="h-3.5 w-3.5" />}
          desc="Detail panel showing span summary, ID, status badge, and searchable attributes."
          props={[
            { name: "span", type: "Span", desc: "The span to display details for." },
            { name: "onClose", type: "() => void", desc: "Called when the close button is clicked." },
          ]}
        />
      </div>
    </div>
  )
}

/* ─── Main Docs Component ─────────────────── */

export function TraceDocs() {
  return (
    <div className="flex flex-col gap-10">
      {/* What is a Trace / Span / Tree */}
      <div>
        <SectionHeading>Core Concepts</SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
          Distributed tracing lets you follow a request across services,
          databases, and middleware. These are the three building blocks.
        </p>
        <TraceConcepts />
      </div>

      {/* Data shape */}
      <DataShape />

      {/* Architecture */}
      <ArchitectureDiagram />

      {/* Usage examples */}
      <UsageExamples />

      {/* API reference */}
      <APIReference />
    </div>
  )
}
