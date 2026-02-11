"use client"

import * as React from "react"
import { Copy, Maximize2, Minimize2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Trace } from "./types"
import { formatDuration, getTraceTimeRange } from "./utils"

interface TraceHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  trace: Trace
  onExpandAll?: () => void
  onCollapseAll?: () => void
  onCopyTraceId?: (traceId: string) => void
}

const TraceHeader = React.forwardRef<HTMLDivElement, TraceHeaderProps>(
  ({ trace, onExpandAll, onCollapseAll, onCopyTraceId, className, ...props }, ref) => {
    const { totalDuration } = getTraceTimeRange(trace.spans)
    const [copied, setCopied] = React.useState(false)

    const copyTraceId = () => {
      navigator.clipboard.writeText(trace.traceId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      onCopyTraceId?.(trace.traceId)
    }

    return (
      <div
        ref={ref}
        className={cn(
          "flex items-center gap-3 border-b border-border bg-muted/30 px-4 py-2",
          className,
        )}
        {...props}
      >
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            {trace.spans.length}
          </span>
          <span className="text-sm font-medium text-foreground">Trace</span>
          <span className="font-mono text-xs text-muted-foreground">
            {trace.traceId.slice(0, 16)}...
          </span>
          <button
            type="button"
            onClick={copyTraceId}
            className="flex h-5 w-5 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Copy trace ID"
          >
            <Copy className="h-3 w-3" />
          </button>
          {copied && (
            <span className="text-xs text-muted-foreground">Copied</span>
          )}
        </div>

        <span className="font-mono text-xs text-muted-foreground">
          {formatDuration(totalDuration)}
        </span>

        <div className="ml-auto flex items-center gap-1">
          {onExpandAll && (
            <button
              type="button"
              onClick={onExpandAll}
              className="flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label="Expand all spans"
            >
              <Maximize2 className="h-3 w-3" />
              <span className="hidden sm:inline">Expand</span>
            </button>
          )}
          {onCollapseAll && (
            <button
              type="button"
              onClick={onCollapseAll}
              className="flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label="Collapse all spans"
            >
              <Minimize2 className="h-3 w-3" />
              <span className="hidden sm:inline">Collapse</span>
            </button>
          )}
        </div>
      </div>
    )
  },
)
TraceHeader.displayName = "TraceHeader"

export { TraceHeader }
