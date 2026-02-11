import type { Trace, Span } from "./types"

export interface ValidationError {
  field: string
  message: string
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}

/**
 * Validate a trace object
 */
export function validateTrace(trace: unknown): ValidationResult {
  const errors: ValidationError[] = []

  // Check if trace is an object
  if (!trace || typeof trace !== "object") {
    errors.push({
      field: "trace",
      message: "Trace must be an object",
    })
    return { valid: false, errors }
  }

  const t = trace as Partial<Trace>

  // Validate traceId
  if (!t.traceId || typeof t.traceId !== "string") {
    errors.push({
      field: "traceId",
      message: "Trace ID is required and must be a string",
    })
  }

  // Validate spans array
  if (!Array.isArray(t.spans)) {
    errors.push({
      field: "spans",
      message: "Spans must be an array",
    })
    return { valid: false, errors }
  }

  // Validate each span
  t.spans.forEach((span, index) => {
    const spanErrors = validateSpan(span, index)
    errors.push(...spanErrors)
  })

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Validate a span object
 */
function validateSpan(span: unknown, index: number): ValidationError[] {
  const errors: ValidationError[] = []
  const prefix = `spans[${index}]`

  if (!span || typeof span !== "object") {
    errors.push({
      field: prefix,
      message: "Span must be an object",
    })
    return errors
  }

  const s = span as Partial<Span>

  // Validate required fields
  if (!s.spanId || typeof s.spanId !== "string") {
    errors.push({
      field: `${prefix}.spanId`,
      message: "Span ID is required and must be a string",
    })
  }

  if (!s.operationName || typeof s.operationName !== "string") {
    errors.push({
      field: `${prefix}.operationName`,
      message: "Operation name is required and must be a string",
    })
  }

  if (!s.serviceName || typeof s.serviceName !== "string") {
    errors.push({
      field: `${prefix}.serviceName`,
      message: "Service name is required and must be a string",
    })
  }

  if (typeof s.startTime !== "number") {
    errors.push({
      field: `${prefix}.startTime`,
      message: "Start time is required and must be a number",
    })
  }

  if (typeof s.duration !== "number") {
    errors.push({
      field: `${prefix}.duration`,
      message: "Duration is required and must be a number",
    })
  } else if (s.duration < 0) {
    errors.push({
      field: `${prefix}.duration`,
      message: "Duration must be non-negative",
    })
  }

  if (!s.status || typeof s.status !== "string") {
    errors.push({
      field: `${prefix}.status`,
      message: "Status is required and must be a string",
    })
  } else if (!["ok", "error", "unset", "deadlined"].includes(s.status)) {
    errors.push({
      field: `${prefix}.status`,
      message: 'Status must be one of: "ok", "error", "unset", "deadlined"',
    })
  }

  // Validate optional parentSpanId
  if (s.parentSpanId !== undefined && typeof s.parentSpanId !== "string") {
    errors.push({
      field: `${prefix}.parentSpanId`,
      message: "Parent span ID must be a string if provided",
    })
  }

  return errors
}

/**
 * Check for circular references in span parent-child relationships
 */
export function detectCircularReferences(spans: Span[]): string[] {
  const circularSpans: string[] = []

  for (const span of spans) {
    if (!span.parentSpanId) continue

    const visited = new Set<string>([span.spanId])
    let currentId: string | undefined = span.parentSpanId

    while (currentId) {
      if (visited.has(currentId)) {
        circularSpans.push(span.spanId)
        break
      }

      visited.add(currentId)
      const parent = spans.find((s) => s.spanId === currentId)
      currentId = parent?.parentSpanId
    }
  }

  return circularSpans
}

/**
 * Check for orphaned spans (spans with parentSpanId that doesn't exist)
 */
export function detectOrphanedSpans(spans: Span[]): string[] {
  const spanIds = new Set(spans.map((s) => s.spanId))
  const orphans: string[] = []

  for (const span of spans) {
    if (span.parentSpanId && !spanIds.has(span.parentSpanId)) {
      orphans.push(span.spanId)
    }
  }

  return orphans
}

/**
 * Comprehensive trace validation with detailed checks
 */
export function validateTraceData(trace: Trace): {
  valid: boolean
  errors: ValidationError[]
  warnings: string[]
} {
  const validation = validateTrace(trace)
  const warnings: string[] = []

  if (!validation.valid) {
    return { ...validation, warnings }
  }

  // Check for circular references
  const circularSpans = detectCircularReferences(trace.spans)
  if (circularSpans.length > 0) {
    validation.errors.push({
      field: "spans",
      message: `Circular reference detected in spans: ${circularSpans.join(", ")}`,
    })
    validation.valid = false
  }

  // Check for orphaned spans (warning only)
  const orphanedSpans = detectOrphanedSpans(trace.spans)
  if (orphanedSpans.length > 0) {
    warnings.push(
      `Orphaned spans detected (parent not found): ${orphanedSpans.slice(0, 5).join(", ")}${orphanedSpans.length > 5 ? "..." : ""}`,
    )
  }

  // Check for empty spans array
  if (trace.spans.length === 0) {
    warnings.push("Trace has no spans")
  }

  // Check for duplicate span IDs
  const spanIds = new Set<string>()
  const duplicates: string[] = []
  for (const span of trace.spans) {
    if (spanIds.has(span.spanId)) {
      duplicates.push(span.spanId)
    } else {
      spanIds.add(span.spanId)
    }
  }
  if (duplicates.length > 0) {
    validation.errors.push({
      field: "spans",
      message: `Duplicate span IDs detected: ${duplicates.join(", ")}`,
    })
    validation.valid = false
  }

  return { ...validation, warnings }
}
