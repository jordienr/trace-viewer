"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import type { Trace } from "./types"
import { TraceProvider, useTrace } from "./trace-context"
import { TraceHeader } from "./trace-header"
import { TraceTimeline } from "./trace-timeline"
import { SpanTreeRow } from "./span-tree-row"
import { SpanBar } from "./span-bar"
import { SpanDetail } from "./span-detail"
import { TraceErrorBoundary, EmptyState, LoadingState } from "./error-boundary"
import { validateTraceData } from "./validation"
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable"

/* ─────────────────────────────────────────────
 * TraceViewer - the fully composed component
 * 
 * Usage:
 *   <TraceViewer trace={traceData} />
 *
 * Or with controlled state:
 *   <TraceViewer 
 *     trace={traceData} 
 *     selectedSpanId={selected}
 *     onSelectSpan={setSelected}
 *   />
 * ───────────────────────────────────────────── */

interface TraceViewerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onError"> {
  /** The trace data */
  trace: Trace
  /** Controlled selected span */
  selectedSpanId?: string | null
  /** Callback when selection changes */
  onSelectSpan?: (spanId: string | null) => void
  /** Default expanded span IDs */
  defaultExpandedSpanIds?: string[]
  /** Controlled expanded span IDs */
  expandedSpanIds?: string[]
  /** Callback when a span is toggled */
  onToggleSpan?: (spanId: string, expanded: boolean) => void
  /** Callback when expand all is clicked */
  onExpandAll?: () => void
  /** Callback when collapse all is clicked */
  onCollapseAll?: () => void
  /** Callback when trace ID is copied */
  onCopyTraceId?: (traceId: string) => void
  /** Callback when span ID is copied */
  onCopySpanId?: (spanId: string) => void
  /** Callback when attribute search changes */
  onAttributeSearch?: (query: string) => void
  /** Callback when an error occurs */
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void
  /** Callback when validation fails */
  onValidationError?: (errors: string[]) => void
  /** Whether to show the detail panel */
  showDetail?: boolean
  /** Width ratio for the tree panel (0-100) */
  treeWidthPercent?: number
  /** Show loading state */
  loading?: boolean
  /** Custom loading message */
  loadingMessage?: string
  /** Whether to validate trace data on mount */
  validateData?: boolean
}

const TraceViewer = React.forwardRef<HTMLDivElement, TraceViewerProps>(
  (
    {
      trace,
      selectedSpanId,
      onSelectSpan,
      defaultExpandedSpanIds,
      expandedSpanIds,
      onToggleSpan,
      onExpandAll,
      onCollapseAll,
      onCopyTraceId,
      onCopySpanId,
      onAttributeSearch,
      onError,
      onValidationError,
      showDetail = true,
      treeWidthPercent = 35,
      loading = false,
      loadingMessage,
      validateData = true,
      className,
      ...props
    },
    ref,
  ) => {
    // Show loading state
    if (loading) {
      return <LoadingState message={loadingMessage} className={className} />
    }

    // Show empty state if no trace data
    if (!trace || !trace.spans || trace.spans.length === 0) {
      return <EmptyState className={className} />
    }

    // Validate trace data if enabled
    if (validateData) {
      const validation = validateTraceData(trace)
      if (!validation.valid) {
        const errorMessages = validation.errors.map(
          (e) => `${e.field}: ${e.message}`,
        )
        onValidationError?.(errorMessages)

        // Show error state for validation failures
        return (
          <EmptyState
            title="Invalid trace data"
            description={errorMessages[0] || "The trace data is invalid"}
            className={className}
          />
        )
      }

      // Log warnings
      if (validation.warnings.length > 0) {
        console.warn("TraceViewer warnings:", validation.warnings)
      }
    }

    return (
      <TraceErrorBoundary onError={onError}>
        <TraceProvider
          trace={trace}
          selectedSpanId={selectedSpanId}
          onSelectSpan={onSelectSpan}
          defaultExpandedSpanIds={defaultExpandedSpanIds}
          expandedSpanIds={expandedSpanIds}
          onToggleSpan={onToggleSpan}
          onExpandAll={onExpandAll}
          onCollapseAll={onCollapseAll}
        >
          <div
            ref={ref}
            className={cn(
              "flex h-full w-full overflow-hidden rounded-lg border border-border bg-background",
              className,
            )}
            {...props}
          >
            <TraceViewerInner
              showDetail={showDetail}
              treeWidthPercent={treeWidthPercent}
              onCopyTraceId={onCopyTraceId}
              onCopySpanId={onCopySpanId}
              onAttributeSearch={onAttributeSearch}
            />
          </div>
        </TraceProvider>
      </TraceErrorBoundary>
    )
  },
)
TraceViewer.displayName = "TraceViewer"

/* ─────────────────────────────────────────────
 * Inner component that reads from context
 * ───────────────────────────────────────────── */

function TraceViewerInner({
  showDetail,
  treeWidthPercent,
  onCopyTraceId,
  onCopySpanId,
  onAttributeSearch,
}: {
  showDetail: boolean
  treeWidthPercent: number
  onCopyTraceId?: (traceId: string) => void
  onCopySpanId?: (spanId: string) => void
  onAttributeSearch?: (query: string) => void
}) {
  const {
    trace,
    visibleSpans,
    selectedSpanId,
    timeRange,
    selectSpan,
    toggleSpan,
    expandAll,
    collapseAll,
    getSpan,
  } = useTrace()

  const selectedSpan = selectedSpanId ? getSpan(selectedSpanId) : undefined
  const showDetailPanel = showDetail && selectedSpan

  return (
    <ResizablePanelGroup direction="horizontal" className="h-full w-full">
      {/* Main trace panel */}
      <ResizablePanel defaultSize={showDetailPanel ? 60 : 100} minSize={30}>
        <div className="flex h-full flex-col overflow-hidden">
          {/* Trace header */}
          <TraceHeader
            trace={trace}
            onExpandAll={expandAll}
            onCollapseAll={collapseAll}
            onCopyTraceId={onCopyTraceId}
          />

          {/* Timeline + span rows */}
          <div className="flex flex-1 flex-col overflow-hidden">
            <ResizablePanelGroup direction="horizontal">
              {/* Tree column */}
              <ResizablePanel defaultSize={treeWidthPercent} minSize={20} maxSize={60}>
                <div className="flex h-full flex-col overflow-hidden border-r border-border">
                  {/* Header */}
                  <div className="flex h-8 items-center border-b border-border px-4">
                    <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Span
                    </span>
                  </div>

                  {/* Scrollable tree rows */}
                  <div className="flex-1 overflow-y-auto" role="tree">
                    {visibleSpans.map((node) => (
                      <div
                        key={node.span.spanId}
                        className="border-b border-border/30"
                      >
                        <SpanTreeRow
                          node={node}
                          onToggle={toggleSpan}
                          onSelect={selectSpan}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </ResizablePanel>

              <ResizableHandle />

              {/* Waterfall column */}
              <ResizablePanel defaultSize={100 - treeWidthPercent} minSize={40}>
                <div className="flex h-full flex-col overflow-hidden">
                  {/* Timeline header */}
                  <div className="border-b border-border">
                    <TraceTimeline totalDuration={timeRange.totalDuration} />
                  </div>

                  {/* Scrollable waterfall rows */}
                  <div className="flex-1 overflow-y-auto">
                    {visibleSpans.map((node) => {
                      const offsetPercent =
                        timeRange.totalDuration > 0
                          ? ((node.span.startTime - timeRange.startTime) /
                              timeRange.totalDuration) *
                            100
                          : 0
                      const widthPercent =
                        timeRange.totalDuration > 0
                          ? (node.span.duration / timeRange.totalDuration) * 100
                          : 0

                      return (
                        <div
                          key={node.span.spanId}
                          className="cursor-pointer border-b border-border/30"
                          onClick={() => selectSpan(node.span.spanId)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") selectSpan(node.span.spanId)
                          }}
                          role="button"
                          tabIndex={0}
                        >
                          <SpanBar
                            offsetPercent={offsetPercent}
                            widthPercent={widthPercent}
                            duration={node.span.duration}
                            status={node.span.status}
                          />
                        </div>
                      )
                    })}
                  </div>
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
        </div>
      </ResizablePanel>

      {/* Detail panel */}
      {showDetailPanel && selectedSpan && (
        <>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={40} minSize={25} maxSize={60}>
            <div className="h-full overflow-hidden">
              <SpanDetail
                span={selectedSpan}
                onClose={() => selectSpan(null)}
                onCopySpanId={onCopySpanId}
                onAttributeSearch={onAttributeSearch}
              />
            </div>
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  )
}

export { TraceViewer }
