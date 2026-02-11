import type { Span, SpanStatus } from "./types"

export interface SpanFilters {
  /** Filter by service names */
  services?: string[]
  /** Filter by status */
  statuses?: SpanStatus[]
  /** Minimum duration in ms */
  minDuration?: number
  /** Maximum duration in ms */
  maxDuration?: number
  /** Search query for operation/service names */
  searchQuery?: string
}

/**
 * Filters spans based on multiple criteria.
 *
 * Applies all specified filters to the span array, including service names,
 * statuses, duration ranges, and search queries. All filters are ANDed together.
 * Search queries match against operation name, service name, span ID, and
 * attribute keys/values.
 *
 * @param spans - Array of spans to filter
 * @param filters - Filter criteria object
 * @returns Filtered array of spans matching all specified criteria
 *
 * @example
 * ```typescript
 * const filtered = filterSpans(trace.spans, {
 *   services: ["api-gateway"],
 *   statuses: ["error"],
 *   minDuration: 100,
 *   searchQuery: "database"
 * })
 * ```
 */
export function filterSpans(spans: Span[], filters: SpanFilters): Span[] {
  return spans.filter((span) => {
    // Filter by services
    if (
      filters.services &&
      filters.services.length > 0 &&
      !filters.services.includes(span.serviceName)
    ) {
      return false
    }

    // Filter by statuses
    if (
      filters.statuses &&
      filters.statuses.length > 0 &&
      !filters.statuses.includes(span.status)
    ) {
      return false
    }

    // Filter by minimum duration
    if (
      filters.minDuration !== undefined &&
      span.duration < filters.minDuration
    ) {
      return false
    }

    // Filter by maximum duration
    if (
      filters.maxDuration !== undefined &&
      span.duration > filters.maxDuration
    ) {
      return false
    }

    // Filter by search query
    if (filters.searchQuery && filters.searchQuery.trim()) {
      const query = filters.searchQuery.toLowerCase()
      const matchesOperation = span.operationName.toLowerCase().includes(query)
      const matchesService = span.serviceName.toLowerCase().includes(query)
      const matchesSpanId = span.spanId.toLowerCase().includes(query)

      // Search in attributes
      let matchesAttributes = false
      if (span.attributes) {
        matchesAttributes = Object.entries(span.attributes).some(
          ([key, value]) =>
            key.toLowerCase().includes(query) ||
            String(value).toLowerCase().includes(query),
        )
      }

      if (
        !matchesOperation &&
        !matchesService &&
        !matchesSpanId &&
        !matchesAttributes
      ) {
        return false
      }
    }

    return true
  })
}

/**
 * Extracts unique service names from an array of spans.
 *
 * Returns a sorted array of all distinct service names present in the spans.
 * Useful for populating filter dropdowns and service lists.
 *
 * @param spans - Array of spans to extract services from
 * @returns Sorted array of unique service names
 *
 * @example
 * ```typescript
 * const services = getUniqueServices(trace.spans)
 * // ["api-gateway", "auth-service", "database-service"]
 * ```
 */
export function getUniqueServices(spans: Span[]): string[] {
  const services = new Set(spans.map((s) => s.serviceName))
  return Array.from(services).sort()
}

/**
 * Extracts unique status values from an array of spans.
 *
 * Returns a sorted array of all distinct status values present in the spans.
 * Useful for populating status filter options.
 *
 * @param spans - Array of spans to extract statuses from
 * @returns Sorted array of unique span statuses
 *
 * @example
 * ```typescript
 * const statuses = getUniqueStatuses(trace.spans)
 * // ["error", "ok", "unset"]
 * ```
 */
export function getUniqueStatuses(spans: Span[]): SpanStatus[] {
  const statuses = new Set(spans.map((s) => s.status))
  return Array.from(statuses).sort()
}

/**
 * Calculates statistical measures of span durations.
 *
 * Computes min, max, average (mean), and median duration values across
 * all spans. Useful for understanding trace performance characteristics
 * and setting reasonable filter ranges.
 *
 * @param spans - Array of spans to analyze
 * @returns Object containing min, max, avg, and median durations in milliseconds
 *
 * @example
 * ```typescript
 * const stats = getDurationStats(trace.spans)
 * console.log(`Min: ${stats.min}ms, Max: ${stats.max}ms, Avg: ${stats.avg}ms`)
 * ```
 */
export function getDurationStats(spans: Span[]): {
  min: number
  max: number
  avg: number
  median: number
} {
  if (spans.length === 0) {
    return { min: 0, max: 0, avg: 0, median: 0 }
  }

  const durations = spans.map((s) => s.duration).sort((a, b) => a - b)
  const min = durations[0]
  const max = durations[durations.length - 1]
  const avg = durations.reduce((sum, d) => sum + d, 0) / durations.length
  const median =
    durations.length % 2 === 0
      ? (durations[durations.length / 2 - 1] +
          durations[durations.length / 2]) /
        2
      : durations[Math.floor(durations.length / 2)]

  return { min, max, avg, median }
}
