"use client"

import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import { cn } from "@/lib/utils"
import type { Span } from "./types"
import { formatDuration } from "./utils"

interface SpanTooltipProps {
  span: Span
  children: React.ReactNode
}

export function SpanTooltip({ span, children }: SpanTooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={300}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>
          {children}
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            sideOffset={5}
            className={cn(
              "z-50 max-w-xs overflow-hidden rounded-md border border-border bg-popover px-3 py-2 text-sm shadow-md animate-in fade-in-0 zoom-in-95",
              "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
            )}
          >
            <div className="space-y-1">
              <div className="font-semibold text-popover-foreground">
                {span.operationName}
              </div>
              <div className="text-xs text-muted-foreground">
                Service: {span.serviceName}
              </div>
              <div className="text-xs text-muted-foreground">
                Duration: {formatDuration(span.duration)}
              </div>
              <div className="text-xs text-muted-foreground">
                Status: <span className="capitalize">{span.status}</span>
              </div>
              {span.attributes && Object.keys(span.attributes).length > 0 && (
                <div className="mt-2 border-t border-border pt-2">
                  <div className="text-xs font-medium text-popover-foreground">
                    Attributes:
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {Object.entries(span.attributes)
                      .slice(0, 3)
                      .map(([key, value]) => (
                        <div
                          key={key}
                          className="text-xs text-muted-foreground"
                        >
                          <span className="font-mono">{key}:</span>{" "}
                          {String(value)}
                        </div>
                      ))}
                    {Object.keys(span.attributes).length > 3 && (
                      <div className="text-xs italic text-muted-foreground">
                        +{Object.keys(span.attributes).length - 3} more...
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <TooltipPrimitive.Arrow className="fill-border" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}
