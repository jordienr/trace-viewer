export type SpanStatus = "ok" | "error" | "unset" | "deadlined"

export interface SpanAttributes {
  [key: string]: string | number | boolean | undefined
}

export interface Span {
  /** Unique span identifier */
  spanId: string
  /** Parent span identifier (undefined for root spans) */
  parentSpanId?: string
  /** The operation name */
  operationName: string
  /** The service/component name */
  serviceName: string
  /** Start time in milliseconds (epoch) */
  startTime: number
  /** Duration in milliseconds */
  duration: number
  /** Span status */
  status: SpanStatus
  /** Arbitrary key-value attributes */
  attributes?: SpanAttributes
  /** Number of child spans (auto-calculated if not provided) */
  childCount?: number
}

export interface Trace {
  /** Unique trace identifier */
  traceId: string
  /** Root span operation */
  rootSpan?: string
  /** All spans belonging to this trace */
  spans: Span[]
}

/** Computed span node with hierarchy info */
export interface SpanNode {
  span: Span
  children: SpanNode[]
  depth: number
  /** Whether this node is expanded in the tree */
  isExpanded: boolean
  /** Whether this node is currently selected */
  isSelected: boolean
}
