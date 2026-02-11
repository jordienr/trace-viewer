"use client"

import * as React from "react"
import { motion } from "framer-motion"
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

const SpanTreeRowComponent = React.forwardRef<HTMLDivElement, SpanTreeRowProps>(
  ({ node, onToggle, onSelect, className, ...props }, ref) => {
    const { span, depth, isExpanded, isSelected, children } = node
    const hasChildren = children.length > 0

    const handleClick = React.useCallback(() => {
      onSelect?.(span.spanId)
    }, [onSelect, span.spanId])

    const handleToggle = React.useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation()
        onToggle?.(span.spanId)
      },
      [onToggle, span.spanId],
    )

    const handleKeyDown = React.useCallback(
      (e: React.KeyboardEvent) => {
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
      },
      [hasChildren, isExpanded, onSelect, onToggle, span.spanId],
    )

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
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        {...props}
      >
        {/* Toggle button */}
        <span className="flex w-6 shrink-0 items-center justify-center">
          {hasChildren ? (
            <button
              type="button"
              className="flex h-5 w-5 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              onClick={handleToggle}
              aria-label={isExpanded ? "Collapse" : "Expand"}
            >
              <motion.div
                animate={{ rotate: isExpanded ? 90 : 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </motion.div>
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
SpanTreeRowComponent.displayName = "SpanTreeRow"

// Memoize to prevent unnecessary re-renders
const SpanTreeRow = React.memo(SpanTreeRowComponent)

/** Standalone status dot primitive */
interface SpanStatusDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: SpanStatus
  size?: "sm" | "md"
}

const SpanStatusDotComponent = React.forwardRef<HTMLSpanElement, SpanStatusDotProps>(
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
SpanStatusDotComponent.displayName = "SpanStatusDot"

// Memoize status dot
const SpanStatusDot = React.memo(SpanStatusDotComponent)

export { SpanTreeRow, SpanStatusDot }
