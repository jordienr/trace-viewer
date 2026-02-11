"use client"

import * as React from "react"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { SpanNode, SpanStatus } from "./types"
import { getStatusDotColor } from "./utils"

interface SpanTreeRowProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect" | "onToggle"> {
  /** The span node to render */
  node: SpanNode
  /** Called when the expand toggle is clicked */
  onToggle?: (spanId: string) => void
  /** Called when the row is clicked (selected) */
  onSelect?: (spanId: string) => void
}

const SpanTreeRow = React.forwardRef<HTMLDivElement, SpanTreeRowProps>(
  ({ node, onToggle, onSelect, className, ...props }, ref) => {
    const { span, depth, isExpanded, isSelected, children } = node
    const hasChildren = children.length > 0

    return (
      <div
        ref={ref}
        role="treeitem"
        aria-expanded={hasChildren ? isExpanded : undefined}
        aria-selected={isSelected}
        tabIndex={0}
        className={cn(
          "group flex h-8 cursor-pointer items-center border-b border-border/50 pr-2 text-sm transition-colors hover:bg-accent/50",
          isSelected && "bg-accent",
          className,
        )}
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
        onClick={() => onSelect?.(span.spanId)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onSelect?.(span.spanId)
          }
          if (e.key === "ArrowRight" && hasChildren && !isExpanded) {
            e.preventDefault()
            onToggle?.(span.spanId)
          }
          if (e.key === "ArrowLeft" && hasChildren && isExpanded) {
            e.preventDefault()
            onToggle?.(span.spanId)
          }
        }}
        {...props}
      >
        {/* Toggle button */}
        <span className="flex w-6 shrink-0 items-center justify-center">
          {hasChildren ? (
            <button
              type="button"
              className="flex h-5 w-5 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              onClick={(e) => {
                e.stopPropagation()
                onToggle?.(span.spanId)
              }}
              aria-label={isExpanded ? "Collapse" : "Expand"}
            >
              <ChevronRight
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-150",
                  isExpanded && "rotate-90",
                )}
              />
            </button>
          ) : null}
        </span>

        {/* Child count badge */}
        {hasChildren && (
          <span className="mr-1.5 flex h-4 min-w-4 items-center justify-center rounded bg-muted px-1 font-mono text-[10px] text-muted-foreground">
            {children.length}
          </span>
        )}

        {/* Status dot */}
        <SpanStatusDot status={span.status} className="mr-2 shrink-0" />

        {/* Service + operation name */}
        <span className="truncate">
          <span className="font-medium text-foreground">
            {span.serviceName}
          </span>
          <span className="mx-1 text-muted-foreground">{"--"}</span>
          <span className="text-muted-foreground">{span.operationName}</span>
        </span>
      </div>
    )
  },
)
SpanTreeRow.displayName = "SpanTreeRow"

/** Standalone status dot primitive */
interface SpanStatusDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: SpanStatus
  size?: "sm" | "md"
}

const SpanStatusDot = React.forwardRef<HTMLSpanElement, SpanStatusDotProps>(
  ({ status, size = "sm", className, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-block shrink-0 rounded-full",
          size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5",
          getStatusDotColor(status),
          className,
        )}
        aria-label={`Status: ${status}`}
        {...props}
      />
    )
  },
)
SpanStatusDot.displayName = "SpanStatusDot"

export { SpanTreeRow, SpanStatusDot }
