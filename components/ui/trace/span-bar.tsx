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

const SpanBarComponent = React.forwardRef<HTMLDivElement, SpanBarProps>(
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
    const barColor = React.useMemo(() => getStatusColor(status), [status])
    const displayWidth = React.useMemo(() => Math.max(widthPercent, 0.15), [widthPercent])
    const formattedDuration = React.useMemo(() => formatDuration(duration), [duration])

    const barStyle = React.useMemo(
      () => ({
        left: `${offsetPercent}%`,
        width: `${displayWidth}%`,
        minWidth: `${minWidth}px`,
      }),
      [offsetPercent, displayWidth, minWidth],
    )

    const labelStyle = React.useMemo(
      () => ({
        left: `${offsetPercent + displayWidth + 0.5}%`,
      }),
      [offsetPercent, displayWidth],
    )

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
          style={barStyle}
        />
        {showLabel && (
          <span
            className="absolute top-0.5 font-mono text-xs text-foreground"
            style={labelStyle}
          >
            {formattedDuration}
          </span>
        )}
      </div>
    )
  },
)
SpanBarComponent.displayName = "SpanBar"

// Memoize to prevent unnecessary re-renders
const SpanBar = React.memo(SpanBarComponent)

export { SpanBar }
