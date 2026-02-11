"use client"

import * as React from "react"
import type { Span, SpanNode, Trace } from "./types"
import {
  buildSpanTree,
  flattenVisibleSpans,
  getTraceTimeRange,
} from "./utils"

interface TraceContextValue {
  /** The trace data */
  trace: Trace
  /** Tree structure of spans */
  spanTree: SpanNode[]
  /** Flattened visible spans based on expand state */
  visibleSpans: SpanNode[]
  /** Currently selected span ID */
  selectedSpanId: string | null
  /** Set of expanded span IDs */
  expandedSpanIds: Set<string>
  /** Time range of the trace */
  timeRange: { startTime: number; endTime: number; totalDuration: number }
  /** Select a span */
  selectSpan: (spanId: string | null) => void
  /** Toggle a span's expanded state */
  toggleSpan: (spanId: string) => void
  /** Expand all spans */
  expandAll: () => void
  /** Collapse all spans */
  collapseAll: () => void
  /** Get a span by ID */
  getSpan: (spanId: string) => Span | undefined
}

const TraceContext = React.createContext<TraceContextValue | null>(null)

export function useTrace(): TraceContextValue {
  const ctx = React.useContext(TraceContext)
  if (!ctx) {
    throw new Error("useTrace must be used within a <TraceProvider>")
  }
  return ctx
}

/** Optional hook - returns null if outside provider */
export function useTraceOptional(): TraceContextValue | null {
  return React.useContext(TraceContext)
}

interface TraceProviderProps {
  /** The trace data to render */
  trace: Trace
  /** Initially selected span */
  defaultSelectedSpanId?: string | null
  /** Initially expanded spans (defaults to root spans) */
  defaultExpandedSpanIds?: string[]
  /** Controlled selected span */
  selectedSpanId?: string | null
  /** Controlled expanded spans */
  expandedSpanIds?: string[]
  /** Callback when selection changes */
  onSelectSpan?: (spanId: string | null) => void
  /** Callback when expanded state changes */
  onToggleSpan?: (spanId: string, expanded: boolean) => void
  /** Callback when expand all is clicked */
  onExpandAll?: () => void
  /** Callback when collapse all is clicked */
  onCollapseAll?: () => void
  children: React.ReactNode
}

export function TraceProvider({
  trace,
  defaultSelectedSpanId = null,
  defaultExpandedSpanIds,
  selectedSpanId: controlledSelectedId,
  expandedSpanIds: controlledExpandedIds,
  onSelectSpan,
  onToggleSpan,
  onExpandAll,
  onCollapseAll,
  children,
}: TraceProviderProps) {
  // Initialize expanded to root spans if not provided
  const initialExpanded = React.useMemo(() => {
    if (defaultExpandedSpanIds) {
      return new Set(defaultExpandedSpanIds)
    }
    // Default: expand root spans
    const roots = trace.spans.filter(
      (s) =>
        !s.parentSpanId ||
        !trace.spans.some((p) => p.spanId === s.parentSpanId),
    )
    return new Set(roots.map((s) => s.spanId))
  }, [defaultExpandedSpanIds, trace.spans])

  const [internalExpandedIds, setInternalExpandedIds] =
    React.useState<Set<string>>(initialExpanded)
  const [internalSelectedId, setInternalSelectedId] = React.useState<
    string | null
  >(defaultSelectedSpanId)

  const selectedId =
    controlledSelectedId !== undefined
      ? controlledSelectedId
      : internalSelectedId

  const expandedIds = React.useMemo(
    () =>
      controlledExpandedIds !== undefined
        ? new Set(controlledExpandedIds)
        : internalExpandedIds,
    [controlledExpandedIds, internalExpandedIds],
  )

  const timeRange = React.useMemo(
    () => getTraceTimeRange(trace.spans),
    [trace.spans],
  )

  const spanTree = React.useMemo(
    () => buildSpanTree(trace.spans, expandedIds, selectedId),
    [trace.spans, expandedIds, selectedId],
  )

  const visibleSpans = React.useMemo(
    () => flattenVisibleSpans(spanTree),
    [spanTree],
  )

  const selectSpan = React.useCallback(
    (spanId: string | null) => {
      setInternalSelectedId(spanId)
      onSelectSpan?.(spanId)
    },
    [onSelectSpan],
  )

  const toggleSpan = React.useCallback(
    (spanId: string) => {
      setInternalExpandedIds((prev) => {
        const next = new Set(prev)
        const expanded = !next.has(spanId)
        if (expanded) {
          next.add(spanId)
        } else {
          next.delete(spanId)
        }
        onToggleSpan?.(spanId, expanded)
        return next
      })
    },
    [onToggleSpan],
  )

  const expandAll = React.useCallback(() => {
    setInternalExpandedIds(new Set(trace.spans.map((s) => s.spanId)))
    onExpandAll?.()
  }, [trace.spans, onExpandAll])

  const collapseAll = React.useCallback(() => {
    setInternalExpandedIds(new Set())
    onCollapseAll?.()
  }, [onCollapseAll])

  const getSpan = React.useCallback(
    (spanId: string) => trace.spans.find((s) => s.spanId === spanId),
    [trace.spans],
  )

  const value = React.useMemo<TraceContextValue>(
    () => ({
      trace,
      spanTree,
      visibleSpans,
      selectedSpanId: selectedId,
      expandedSpanIds: expandedIds,
      timeRange,
      selectSpan,
      toggleSpan,
      expandAll,
      collapseAll,
      getSpan,
    }),
    [
      trace,
      spanTree,
      visibleSpans,
      selectedId,
      expandedIds,
      timeRange,
      selectSpan,
      toggleSpan,
      expandAll,
      collapseAll,
      getSpan,
    ],
  )

  return (
    <TraceContext.Provider value={value}>{children}</TraceContext.Provider>
  )
}
