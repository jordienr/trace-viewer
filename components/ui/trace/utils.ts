import type { Span, SpanNode, SpanStatus } from "./types"

/** Build a tree structure from a flat list of spans */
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

/** Flatten the tree into a visible list based on expanded state */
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

/** Get the time range of a trace */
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

/** Format a duration for display */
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

/** Get the CSS color class for a span status */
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

/** Get the dot color for a span status */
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

/** Generate timeline tick marks */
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
