/* ─────────────────────────────────────────────
 * @/components/ui/trace
 * 
 * shadcn-style trace visualization components.
 * 
 * Quick start (composed):
 *   import { TraceViewer } from "@/components/ui/trace"
 *   <TraceViewer trace={traceData} />
 * 
 * Primitives (build your own):
 *   import { 
 *     TraceProvider, useTrace,
 *     SpanTreeRow, SpanBar, SpanStatusDot,
 *     SpanDetail, SpanDetailHeader, SpanDetailSummary, SpanDetailAttributes,
 *     TraceTimeline, TraceHeader
 *   } from "@/components/ui/trace"
 * ───────────────────────────────────────────── */

// Types
export type {
  Span,
  SpanAttributes,
  SpanNode,
  SpanStatus,
  Trace,
} from "./types"

// Context & Provider
export { TraceProvider, useTrace, useTraceOptional } from "./trace-context"

// Primitives
export { SpanBar } from "./span-bar"
export { SpanTreeRow, SpanStatusDot } from "./span-tree-row"
export {
  SpanDetail,
  SpanDetailHeader,
  SpanDetailSummary,
  SpanDetailAttributes,
} from "./span-detail"
export { TraceTimeline } from "./trace-timeline"
export { TraceHeader } from "./trace-header"
export { SpanTooltip } from "./span-tooltip"

// Composed
export { TraceViewer } from "./trace-viewer"
export { VirtualizedTraceViewer } from "./trace-viewer-virtualized"

// Error handling
export { TraceErrorBoundary, EmptyState, LoadingState } from "./error-boundary"

// Validation
export {
  validateTrace,
  validateTraceData,
  detectCircularReferences,
  detectOrphanedSpans,
} from "./validation"
export type { ValidationError, ValidationResult } from "./validation"

// Utilities
export {
  buildSpanTree,
  flattenVisibleSpans,
  formatDuration,
  generateTimelineTicks,
  getStatusColor,
  getStatusDotColor,
  getTraceTimeRange,
} from "./utils"

// Filtering
export {
  filterSpans,
  getUniqueServices,
  getUniqueStatuses,
  getDurationStats,
} from "./filter-utils"
export type { SpanFilters } from "./filter-utils"

// Export
export {
  exportTraceAsJSON,
  exportTraceAsCSV,
  exportSpansAsJSON,
  exportSpansAsCSV,
  exportTrace,
  exportFilteredSpans,
  downloadFile,
} from "./export-utils"

// Toolbar
export { TraceToolbar } from "./trace-toolbar"
