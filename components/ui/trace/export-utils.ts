import type { Trace, Span } from "./types"

/**
 * Exports trace data as a formatted JSON string.
 *
 * Serializes the entire trace object to JSON with 2-space indentation
 * for readability. Useful for saving trace data or sharing with other tools.
 *
 * @param trace - Trace object to export
 * @returns Formatted JSON string representation of the trace
 *
 * @example
 * ```typescript
 * const json = exportTraceAsJSON(trace)
 * console.log(json)  // Pretty-printed JSON
 * ```
 */
export function exportTraceAsJSON(trace: Trace): string {
  return JSON.stringify(trace, null, 2)
}

/**
 * Exports trace data as CSV (Comma-Separated Values) format.
 *
 * Converts all spans in the trace to CSV format with proper escaping.
 * Includes columns for spanId, parentSpanId, operationName, serviceName,
 * startTime, duration, status, and attributes (JSON stringified).
 *
 * @param trace - Trace object to export
 * @returns CSV string with headers and span data
 *
 * @example
 * ```typescript
 * const csv = exportTraceAsCSV(trace)
 * // "spanId","parentSpanId","operationName",...
 * // "span-1","","GET /api/users",...
 * ```
 */
export function exportTraceAsCSV(trace: Trace): string {
  const headers = [
    "spanId",
    "parentSpanId",
    "operationName",
    "serviceName",
    "startTime",
    "duration",
    "status",
    "attributes",
  ]

  const rows = trace.spans.map((span) => [
    span.spanId,
    span.parentSpanId || "",
    span.operationName,
    span.serviceName,
    span.startTime.toString(),
    span.duration.toString(),
    span.status,
    span.attributes ? JSON.stringify(span.attributes) : "",
  ])

  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
    ),
  ].join("\n")

  return csvContent
}

/**
 * Exports an array of spans as a formatted JSON string.
 *
 * Similar to exportTraceAsJSON but works with a span array directly,
 * useful for exporting filtered or selected spans.
 *
 * @param spans - Array of spans to export
 * @returns Formatted JSON string representation of the spans
 *
 * @example
 * ```typescript
 * const errorSpans = spans.filter(s => s.status === "error")
 * const json = exportSpansAsJSON(errorSpans)
 * ```
 */
export function exportSpansAsJSON(spans: Span[]): string {
  return JSON.stringify(spans, null, 2)
}

/**
 * Exports an array of spans as CSV (Comma-Separated Values) format.
 *
 * Similar to exportTraceAsCSV but works with a span array directly,
 * useful for exporting filtered or selected spans.
 *
 * @param spans - Array of spans to export
 * @returns CSV string with headers and span data
 *
 * @example
 * ```typescript
 * const slowSpans = spans.filter(s => s.duration > 1000)
 * const csv = exportSpansAsCSV(slowSpans)
 * ```
 */
export function exportSpansAsCSV(spans: Span[]): string {
  const headers = [
    "spanId",
    "parentSpanId",
    "operationName",
    "serviceName",
    "startTime",
    "duration",
    "status",
    "attributes",
  ]

  const rows = spans.map((span) => [
    span.spanId,
    span.parentSpanId || "",
    span.operationName,
    span.serviceName,
    span.startTime.toString(),
    span.duration.toString(),
    span.status,
    span.attributes ? JSON.stringify(span.attributes) : "",
  ])

  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
    ),
  ].join("\n")

  return csvContent
}

/**
 * Triggers a file download in the browser.
 *
 * Creates a Blob from the content, generates a download URL, and
 * programmatically clicks a link to download the file. Automatically
 * cleans up the object URL after download.
 *
 * @param content - File content as a string
 * @param filename - Name for the downloaded file
 * @param type - MIME type (e.g., "application/json", "text/csv")
 *
 * @example
 * ```typescript
 * downloadFile(
 *   JSON.stringify(trace),
 *   "trace-data.json",
 *   "application/json"
 * )
 * ```
 */
export function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Exports a complete trace to a downloadable file.
 *
 * Convenience function that exports the trace in the specified format
 * and automatically triggers a browser download. Generates a timestamped
 * filename if none is provided.
 *
 * @param trace - Trace object to export
 * @param format - Export format ("json" or "csv")
 * @param filename - Optional custom filename (default: auto-generated with timestamp)
 *
 * @example
 * ```typescript
 * // Auto-generated filename: trace-abc123-2024-01-15T10-30-45.json
 * exportTrace(trace, "json")
 *
 * // Custom filename
 * exportTrace(trace, "csv", "my-trace.csv")
 * ```
 */
export function exportTrace(
  trace: Trace,
  format: "json" | "csv",
  filename?: string,
) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const defaultFilename = `trace-${trace.traceId}-${timestamp}.${format}`

  if (format === "json") {
    const content = exportTraceAsJSON(trace)
    downloadFile(content, filename || defaultFilename, "application/json")
  } else {
    const content = exportTraceAsCSV(trace)
    downloadFile(content, filename || defaultFilename, "text/csv")
  }
}

/**
 * Exports a filtered set of spans to a downloadable file.
 *
 * Similar to exportTrace but works with a span array, useful for
 * exporting search results, filtered spans, or selected spans.
 * Automatically generates a timestamped filename if none is provided.
 *
 * @param spans - Array of spans to export
 * @param format - Export format ("json" or "csv")
 * @param filename - Optional custom filename (default: auto-generated with timestamp)
 *
 * @example
 * ```typescript
 * const errorSpans = filterSpans(trace.spans, { statuses: ["error"] })
 * exportFilteredSpans(errorSpans, "json", "error-spans.json")
 * ```
 */
export function exportFilteredSpans(
  spans: Span[],
  format: "json" | "csv",
  filename?: string,
) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const defaultFilename = `spans-filtered-${timestamp}.${format}`

  if (format === "json") {
    const content = exportSpansAsJSON(spans)
    downloadFile(content, filename || defaultFilename, "application/json")
  } else {
    const content = exportSpansAsCSV(spans)
    downloadFile(content, filename || defaultFilename, "text/csv")
  }
}
