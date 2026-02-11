"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { generateTimelineTicks } from "./utils"

interface TraceTimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Total duration of the trace in milliseconds */
  totalDuration: number
  /** Number of tick marks */
  tickCount?: number
}

const TraceTimeline = React.forwardRef<HTMLDivElement, TraceTimelineProps>(
  ({ totalDuration, tickCount = 5, className, ...props }, ref) => {
    const ticks = generateTimelineTicks(totalDuration, tickCount)

    return (
      <div
        ref={ref}
        className={cn(
          "relative flex h-8 items-end border-b border-border bg-muted/30 px-0",
          className,
        )}
        {...props}
      >
        {ticks.map((tick) => (
          <div
            key={tick.position}
            className="absolute bottom-0 flex flex-col items-start"
            style={{ left: `${tick.position}%` }}
          >
            <span className="translate-x-1 pb-1.5 font-mono text-[10px] text-muted-foreground">
              {tick.label}
            </span>
            <div className="h-1.5 w-px bg-border" />
          </div>
        ))}
      </div>
    )
  },
)
TraceTimeline.displayName = "TraceTimeline"

export { TraceTimeline }
