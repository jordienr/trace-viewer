"use client"

import * as React from "react"
import {
  SpanBar,
  SpanStatusDot,
  SpanDetail,
  TraceTimeline,
  TraceHeader,
  formatDuration,
  type Span,
  type SpanStatus,
} from "@/components/ui/trace"
import { sampleTrace } from "@/lib/sample-trace"

/* ─────────────────────────────────────────────
 * Primitives showcase
 * ───────────────────────────────────────────── */
export function TraceViewerDemo() {
  const [selectedPrimSpan, setSelectedPrimSpan] = React.useState<Span | null>(
    null,
  )

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* SpanBar examples */}
      <PrimitiveCard
        title="SpanBar"
        code={'<SpanBar offsetPercent={5} widthPercent={40} duration={261} status="error" />'}
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="w-12 shrink-0 text-right font-mono text-xs text-muted-foreground">
              ok
            </span>
            <div className="flex-1">
              <SpanBar
                offsetPercent={0}
                widthPercent={85}
                duration={2610}
                status="ok"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-12 shrink-0 text-right font-mono text-xs text-muted-foreground">
              error
            </span>
            <div className="flex-1">
              <SpanBar
                offsetPercent={5}
                widthPercent={40}
                duration={261.68}
                status="error"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-12 shrink-0 text-right font-mono text-xs text-muted-foreground">
              warn
            </span>
            <div className="flex-1">
              <SpanBar
                offsetPercent={3}
                widthPercent={55}
                duration={666.44}
                status="deadlined"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-12 shrink-0 text-right font-mono text-xs text-muted-foreground">
              unset
            </span>
            <div className="flex-1">
              <SpanBar
                offsetPercent={30}
                widthPercent={10}
                duration={34.68}
                status="unset"
              />
            </div>
          </div>
        </div>
      </PrimitiveCard>

      {/* SpanStatusDot examples */}
      <PrimitiveCard
        title="SpanStatusDot"
        code={'<SpanStatusDot status="ok" size="md" />'}
      >
        <div className="flex flex-wrap items-center gap-6">
          {(["ok", "error", "deadlined", "unset"] as SpanStatus[]).map(
            (status) => (
              <div key={status} className="flex items-center gap-2">
                <SpanStatusDot status={status} size="md" />
                <span className="font-mono text-xs text-foreground">
                  {status}
                </span>
              </div>
            ),
          )}
        </div>
      </PrimitiveCard>

      {/* TraceTimeline */}
      <PrimitiveCard
        title="TraceTimeline"
        code={'<TraceTimeline totalDuration={2610} tickCount={5} />'}
      >
        <div className="overflow-hidden rounded-md border border-border">
          <TraceTimeline totalDuration={2610} tickCount={5} />
        </div>
      </PrimitiveCard>

      {/* TraceHeader */}
      <PrimitiveCard
        title="TraceHeader"
        code={'<TraceHeader trace={data} onExpandAll={...} onCollapseAll={...} />'}
      >
        <div className="overflow-hidden rounded-md border border-border">
          <TraceHeader
            trace={sampleTrace}
            onExpandAll={() => {}}
            onCollapseAll={() => {}}
          />
        </div>
      </PrimitiveCard>

      {/* formatDuration utility */}
      <PrimitiveCard
        title="formatDuration"
        code={"formatDuration(2610) // => '2.61s'"}
      >
        <div className="grid grid-cols-2 gap-2">
          {[0.5, 18.03, 261.68, 2610, 65000].map((ms) => (
            <div key={ms} className="flex items-baseline gap-2">
              <span className="font-mono text-xs text-muted-foreground">
                {ms}ms
              </span>
              <span className="font-mono text-sm font-medium text-foreground">
                {formatDuration(ms)}
              </span>
            </div>
          ))}
        </div>
      </PrimitiveCard>

      {/* SpanDetail */}
      <PrimitiveCard
        title="SpanDetail"
        code={'<SpanDetail span={span} onClose={() => ...} />'}
      >
        <div className="flex gap-2">
          {sampleTrace.spans
            .filter((s) => s.attributes && Object.keys(s.attributes).length > 0)
            .slice(0, 4)
            .map((span) => (
              <button
                key={span.spanId}
                type="button"
                onClick={() => setSelectedPrimSpan(span)}
                className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
              >
                <SpanStatusDot status={span.status} />
                <span className="truncate font-mono">
                  {span.operationName.slice(0, 20)}
                </span>
              </button>
            ))}
        </div>
        {selectedPrimSpan && (
          <div className="mt-4 max-h-80 overflow-hidden rounded-md border border-border">
            <SpanDetail
              span={selectedPrimSpan}
              onClose={() => setSelectedPrimSpan(null)}
            />
          </div>
        )}
      </PrimitiveCard>
    </div>
  )
}

/* ─────────────────────────────────────────────
 * Helper card for primitive showcase
 * ───────────────────────────────────────────── */
function PrimitiveCard({
  title,
  code,
  children,
}: {
  title: string
  code: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="mb-3 flex items-center gap-3">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <div className="mb-4 rounded-md bg-muted px-3 py-2">
        <code className="font-mono text-xs text-muted-foreground">{code}</code>
      </div>
      {children}
    </div>
  )
}
