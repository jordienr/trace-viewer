import type { Span, SpanNode, SpanStatus } from "./types"

/**
 * Builds a hierarchical tree structure from a flat list of spans.
 *
 * Creates a tree where each span node contains references to its children,
 * depth in the tree, expanded state, and selected state. Spans without
 * parents become root nodes.
 *
 * @param spans - Flat array of span objects to build tree from
 * @param expandedIds - Set of span IDs that should be expanded
 * @param selectedId - ID of the currently selected span, or null
 * @returns Array of root span nodes forming the tree structure
 *
 * @example
 * ```typescript
 * const tree = buildSpanTree(
 *   trace.spans,
 *   new Set(['span-1', 'span-2']),
 *   'span-1'
 * )
 * ```
 */
export function buildSpanTree(
  spans: Span[],
  expandedIds: Set<string>,
  selectedId: string | null,
): SpanNode[] {
  const spanMap = new Map<string, SpanNode>()
  const roots: SpanNode[] = []

  // Create nodes
  for (const span of spans) {
    spanMap.set(span.spanId, {
      span,
      children: [],
      depth: 0,
      isExpanded: expandedIds.has(span.spanId),
      isSelected: span.spanId === selectedId,
    })
  }

  // Build hierarchy
  for (const span of spans) {
    const node = spanMap.get(span.spanId)!
    if (span.parentSpanId && spanMap.has(span.parentSpanId)) {
      const parent = spanMap.get(span.parentSpanId)!
      node.depth = parent.depth + 1
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  }

  // Update child counts
  for (const [, node] of spanMap) {
    if (node.span.childCount === undefined) {
      node.span.childCount = node.children.length
    }
  }

  return roots
}

/**
 * Flattens a span tree into a linear array of visible nodes.
 *
 * Only includes nodes that should be visible based on their ancestors'
 * expanded state. Walks the tree depth-first and only descends into
 * children of expanded nodes.
 *
 * @param nodes - Array of root span nodes to flatten
 * @returns Flat array of visible span nodes in depth-first order
 *
 * @example
 * ```typescript
 * const visibleSpans = flattenVisibleSpans(tree)
 * visibleSpans.forEach(node => console.log(node.span.operationName))
 * ```
 */
export function flattenVisibleSpans(nodes: SpanNode[]): SpanNode[] {
  const result: SpanNode[] = []

  function walk(node: SpanNode) {
    result.push(node)
    if (node.isExpanded) {
      for (const child of node.children) {
        walk(child)
      }
    }
  }

  for (const root of nodes) {
    walk(root)
  }

  return result
}

/**
 * Calculates the time range and total duration of a trace.
 *
 * Finds the earliest start time and latest end time across all spans
 * to determine the full temporal extent of the trace.
 *
 * @param spans - Array of spans to analyze
 * @returns Object containing startTime, endTime, and totalDuration in milliseconds
 *
 * @example
 * ```typescript
 * const { startTime, endTime, totalDuration } = getTraceTimeRange(trace.spans)
 * console.log(`Trace took ${totalDuration}ms`)
 * ```
 */
export function getTraceTimeRange(spans: Span[]): {
  startTime: number
  endTime: number
  totalDuration: number
} {
  if (spans.length === 0) {
    return { startTime: 0, endTime: 0, totalDuration: 0 }
  }

  let startTime = Infinity
  let endTime = -Infinity

  for (const span of spans) {
    startTime = Math.min(startTime, span.startTime)
    endTime = Math.max(endTime, span.startTime + span.duration)
  }

  return { startTime, endTime, totalDuration: endTime - startTime }
}

/**
 * Formats a duration in milliseconds to a human-readable string.
 *
 * Automatically selects the most appropriate unit (microseconds, milliseconds,
 * seconds, or minutes) based on the magnitude of the duration.
 *
 * @param ms - Duration in milliseconds
 * @returns Formatted string with unit (e.g., "250us", "1.23s", "45.67ms")
 *
 * @example
 * ```typescript
 * formatDuration(0.5)      // "500us"
 * formatDuration(123.45)   // "123.45ms"
 * formatDuration(1234)     // "1.23s"
 * formatDuration(65000)    // "1.08m"
 * ```
 */
export function formatDuration(ms: number): string {
  if (ms < 1) {
    return `${(ms * 1000).toFixed(0)}us`
  }
  if (ms < 1000) {
    return `${ms.toFixed(2)}ms`
  }
  if (ms < 60000) {
    return `${(ms / 1000).toFixed(2)}s`
  }
  return `${(ms / 60000).toFixed(2)}m`
}

/**
 * Returns the Tailwind CSS background color class for a span status.
 *
 * Maps span status values to appropriate color classes for visual
 * representation in the UI.
 *
 * @param status - The span status ("ok", "error", "deadlined", "unset")
 * @returns Tailwind CSS background color class name
 *
 * @example
 * ```typescript
 * const colorClass = getStatusColor("error")  // "bg-trace-error"
 * ```
 */
export function getStatusColor(status: SpanStatus): string {
  switch (status) {
    case "ok":
      return "bg-trace-ok"
    case "error":
      return "bg-trace-error"
    case "deadlined":
      return "bg-trace-warning"
    case "unset":
    default:
      return "bg-trace-neutral"
  }
}

/**
 * Returns the Tailwind CSS background color class for a span status dot.
 *
 * Similar to getStatusColor but specifically for status indicator dots.
 * Currently returns the same values as getStatusColor.
 *
 * @param status - The span status ("ok", "error", "deadlined", "unset")
 * @returns Tailwind CSS background color class name
 *
 * @example
 * ```typescript
 * const dotColor = getStatusDotColor("ok")  // "bg-trace-ok"
 * ```
 */
export function getStatusDotColor(status: SpanStatus): string {
  switch (status) {
    case "ok":
      return "bg-trace-ok"
    case "error":
      return "bg-trace-error"
    case "deadlined":
      return "bg-trace-warning"
    case "unset":
    default:
      return "bg-trace-neutral"
  }
}

/**
 * Generates evenly spaced timeline tick marks for visualization.
 *
 * Creates a set of tick marks along a timeline, each with a position
 * (as a percentage) and a formatted duration label.
 *
 * @param totalDuration - Total duration of the trace in milliseconds
 * @param tickCount - Number of tick intervals to create (default: 5)
 * @returns Array of tick objects with position (0-100%) and formatted label
 *
 * @example
 * ```typescript
 * const ticks = generateTimelineTicks(1000, 4)
 * // [
 * //   { position: 0, label: "0ms" },
 * //   { position: 25, label: "250ms" },
 * //   { position: 50, label: "500ms" },
 * //   { position: 75, label: "750ms" },
 * //   { position: 100, label: "1.00s" }
 * // ]
 * ```
 */
export function generateTimelineTicks(
  totalDuration: number,
  tickCount: number = 5,
): { position: number; label: string }[] {
  const ticks: { position: number; label: string }[] = []
  for (let i = 0; i <= tickCount; i++) {
    const ms = (totalDuration / tickCount) * i
    ticks.push({
      position: (i / tickCount) * 100,
      label: formatDuration(ms),
    })
  }
  return ticks
}
