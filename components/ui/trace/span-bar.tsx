"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import type { SpanStatus } from "./types"
import { formatDuration, getStatusColor } from "./utils"

interface SpanBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Start offset as percentage (0-100) */
  offsetPercent: number
  /** Width as percentage (0-100) */
  widthPercent: number
  /** Duration in milliseconds (displayed as label) */
  duration: number
  /** Span status for coloring */
  status: SpanStatus
  /** Minimum bar width in px */
  minWidth?: number
  /** Show duration label */
  showLabel?: boolean
}

const SpanBar = React.forwardRef<HTMLDivElement, SpanBarProps>(
  (
    {
      offsetPercent,
      widthPercent,
      duration,
      status,
      minWidth = 2,
      showLabel = true,
      className,
      ...props
    },
    ref,
  ) => {
    const barColor = getStatusColor(status)
    const displayWidth = Math.max(widthPercent, 0.15) // Minimum visible width

    return (
      <div
        ref={ref}
        className={cn("relative flex h-6 w-full items-center", className)}
        {...props}
      >
        <div
          className={cn(
            "absolute top-1 h-4 rounded-sm transition-opacity hover:opacity-80",
            barColor,
          )}
          style={{
            left: `${offsetPercent}%`,
            width: `${displayWidth}%`,
            minWidth: `${minWidth}px`,
          }}
        />
        {showLabel && (
          <span
            className="absolute top-0.5 font-mono text-xs text-foreground"
            style={{
              left: `${offsetPercent + displayWidth + 0.5}%`,
            }}
          >
            {formatDuration(duration)}
          </span>
        )}
      </div>
    )
  },
)
SpanBar.displayName = "SpanBar"

export { SpanBar }
