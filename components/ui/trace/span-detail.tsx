"use client"

import * as React from "react"
import { ChevronDown, Copy, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Span, SpanAttributes as SpanAttrsType } from "./types"
import { formatDuration } from "./utils"
import { SpanStatusDot } from "./span-tree-row"

/* ─────────────────────────────────────────────
 * SpanDetail - the full detail panel
 * ───────────────────────────────────────────── */

interface SpanDetailProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The span to show details for */
  span: Span
  /** Called when the close button is clicked */
  onClose?: () => void
  /** Called when the span ID is copied */
  onCopySpanId?: (spanId: string) => void
  /** Called when the attribute search changes */
  onAttributeSearch?: (query: string) => void
}

const SpanDetail = React.forwardRef<HTMLDivElement, SpanDetailProps>(
  ({ span, onClose, onCopySpanId, onAttributeSearch, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex h-full flex-col overflow-hidden border-l border-border bg-background",
          className,
        )}
        {...props}
      >
        {/* Header */}
        <SpanDetailHeader span={span} onClose={onClose} />

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {/* Summary */}
          <SpanDetailSummary span={span} onCopySpanId={onCopySpanId} />

          {/* Attributes */}
          {span.attributes && Object.keys(span.attributes).length > 0 && (
            <SpanDetailAttributes attributes={span.attributes} onSearch={onAttributeSearch} />
          )}
        </div>
      </div>
    )
  },
)
SpanDetail.displayName = "SpanDetail"

/* ─────────────────────────────────────────────
 * SpanDetailHeader
 * ───────────────────────────────────────────── */

interface SpanDetailHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  span: Span
  onClose?: () => void
}

const SpanDetailHeader = React.forwardRef<
  HTMLDivElement,
  SpanDetailHeaderProps
>(({ span, onClose, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "flex items-center gap-2 border-b border-border px-4 py-3",
        className,
      )}
      {...props}
    >
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="flex h-6 w-6 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="Close detail panel"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      <span className="text-sm text-muted-foreground">Close</span>
      <div className="ml-2 flex items-center gap-2 overflow-hidden">
        <SpanStatusDot status={span.status} size="md" />
        <span className="truncate text-sm font-medium text-foreground">
          {span.serviceName} - {span.operationName}
        </span>
      </div>
    </div>
  )
})
SpanDetailHeader.displayName = "SpanDetailHeader"

/* ─────────────────────────────────────────────
 * SpanDetailSummary
 * ───────────────────────────────────────────── */

interface SpanDetailSummaryProps extends React.HTMLAttributes<HTMLDivElement> {
  span: Span
  onCopySpanId?: (spanId: string) => void
}

const SpanDetailSummary = React.forwardRef<
  HTMLDivElement,
  SpanDetailSummaryProps
>(({ span, onCopySpanId, className, ...props }, ref) => {
  const [copied, setCopied] = React.useState(false)

  const copyId = () => {
    navigator.clipboard.writeText(span.spanId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    onCopySpanId?.(span.spanId)
  }

  return (
    <div
      ref={ref}
      className={cn("border-b border-border px-4 py-4", className)}
      {...props}
    >
      <h3 className="mb-1 text-lg font-semibold text-foreground">Span</h3>
      <div className="mb-3 flex items-center gap-2">
        <span className="font-mono text-xs text-muted-foreground">
          ID: {span.spanId.slice(0, 16)}
        </span>
        <button
          type="button"
          onClick={copyId}
          className="flex h-5 w-5 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="Copy span ID"
        >
          <Copy className="h-3 w-3" />
        </button>
        {copied && (
          <span className="text-xs text-muted-foreground">Copied</span>
        )}
      </div>

      <div className="mb-3 flex items-center gap-3">
        <SpanStatusDot status={span.status} size="md" />
        <span className="font-mono text-sm font-medium text-foreground">
          {span.operationName}
        </span>
      </div>

      <div className="flex items-baseline gap-3">
        <span className="text-2xl font-bold tabular-nums text-foreground">
          {formatDuration(span.duration)}
        </span>
        {span.status === "error" && (
          <span className="inline-flex items-center rounded-md bg-trace-error/10 px-2 py-0.5 text-xs font-medium text-trace-error ring-1 ring-inset ring-trace-error/20">
            Error
          </span>
        )}
        {span.status === "ok" && (
          <span className="inline-flex items-center rounded-md bg-trace-ok/10 px-2 py-0.5 text-xs font-medium text-trace-ok ring-1 ring-inset ring-trace-ok/20">
            OK
          </span>
        )}
      </div>

      {span.attributes?.description && (
        <div className="mt-3 flex items-center gap-2 rounded-md bg-muted px-3 py-2">
          <code className="flex-1 truncate font-mono text-xs text-foreground">
            {String(span.attributes.description)}
          </code>
          <button
            type="button"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            onClick={() =>
              navigator.clipboard.writeText(
                String(span.attributes?.description ?? ""),
              )
            }
            aria-label="Copy description"
          >
            <Copy className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  )
})
SpanDetailSummary.displayName = "SpanDetailSummary"

/* ─────────────────────────────────────────────
 * SpanDetailAttributes
 * ───────────────────────────────────────────── */

interface SpanDetailAttributesProps
  extends React.HTMLAttributes<HTMLDivElement> {
  attributes: SpanAttrsType
  defaultOpen?: boolean
  onSearch?: (query: string) => void
}

const SpanDetailAttributes = React.forwardRef<
  HTMLDivElement,
  SpanDetailAttributesProps
>(({ attributes, defaultOpen = true, onSearch, className, ...props }, ref) => {
  const [isOpen, setIsOpen] = React.useState(defaultOpen)
  const [search, setSearch] = React.useState("")

  const handleSearchChange = (value: string) => {
    setSearch(value)
    onSearch?.(value)
  }

  const entries = Object.entries(attributes).filter(
    ([key, value]) =>
      key !== "description" &&
      (key.toLowerCase().includes(search.toLowerCase()) ||
        String(value).toLowerCase().includes(search.toLowerCase())),
  )

  // Group by prefix (e.g. "span.action" -> group "span")
  const groups = React.useMemo(() => {
    const map = new Map<string, [string, string | number | boolean | undefined][]>()
    for (const [key, value] of entries) {
      const dotIdx = key.indexOf(".")
      const group = dotIdx !== -1 ? key.slice(0, dotIdx) : "_root"
      const subKey = dotIdx !== -1 ? key.slice(dotIdx + 1) : key
      if (!map.has(group)) map.set(group, [])
      map.get(group)!.push([subKey, value])
    }
    return map
  }, [entries])

  return (
    <div ref={ref} className={cn("px-4 py-4", className)} {...props}>
      <button
        type="button"
        className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground"
        onClick={() => setIsOpen(!isOpen)}
      >
        <ChevronDown
          className={cn(
            "h-4 w-4 transition-transform duration-150",
            !isOpen && "-rotate-90",
          )}
        />
        Attributes
      </button>

      {isOpen && (
        <>
          <div className="mb-3">
            <input
              type="text"
              placeholder="Search"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="h-8 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          <div className="overflow-hidden rounded-md border border-border">
            <table className="w-full text-xs">
              <tbody>
                {[...groups.entries()].map(([group, attrs]) => (
                  <React.Fragment key={group}>
                    {group !== "_root" && (
                      <tr className="border-b border-border bg-muted/50">
                        <td
                          colSpan={2}
                          className="px-3 py-1.5 font-mono font-semibold text-foreground"
                        >
                          {group}
                        </td>
                      </tr>
                    )}
                    {attrs.map(([key, value]) => (
                      <tr
                        key={`${group}.${key}`}
                        className="border-b border-border/50 last:border-b-0"
                      >
                        <td className="w-1/3 px-3 py-1.5 align-top font-mono text-muted-foreground">
                          {group !== "_root" && (
                            <span className="mr-1 text-border">{"  "}</span>
                          )}
                          {key}
                        </td>
                        <td className="px-3 py-1.5 font-mono text-foreground break-all">
                          {String(value)}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
                {entries.length === 0 && (
                  <tr>
                    <td
                      colSpan={2}
                      className="px-3 py-3 text-center text-muted-foreground"
                    >
                      No matching attributes
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
})
SpanDetailAttributes.displayName = "SpanDetailAttributes"

export {
  SpanDetail,
  SpanDetailHeader,
  SpanDetailSummary,
  SpanDetailAttributes,
}
