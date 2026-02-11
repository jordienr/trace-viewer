"use client"

import * as React from "react"
import { Search, Filter, Download, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Trace, SpanStatus } from "./types"
import type { SpanFilters } from "./filter-utils"
import { getUniqueServices, getUniqueStatuses } from "./filter-utils"
import { exportTrace } from "./export-utils"

interface TraceToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  trace: Trace
  filters: SpanFilters
  onFiltersChange: (filters: SpanFilters) => void
  resultCount?: number
}

const TraceToolbar = React.forwardRef<HTMLDivElement, TraceToolbarProps>(
  ({ trace, filters, onFiltersChange, resultCount, className, ...props }, ref) => {
    const [showFilters, setShowFilters] = React.useState(false)
    const services = React.useMemo(
      () => getUniqueServices(trace.spans),
      [trace.spans],
    )
    const statuses = React.useMemo(
      () => getUniqueStatuses(trace.spans),
      [trace.spans],
    )

    const handleSearchChange = (query: string) => {
      onFiltersChange({ ...filters, searchQuery: query })
    }

    const handleServiceToggle = (service: string) => {
      const current = filters.services || []
      const updated = current.includes(service)
        ? current.filter((s) => s !== service)
        : [...current, service]
      onFiltersChange({ ...filters, services: updated.length > 0 ? updated : undefined })
    }

    const handleStatusToggle = (status: SpanStatus) => {
      const current = filters.statuses || []
      const updated = current.includes(status)
        ? current.filter((s) => s !== status)
        : [...current, status]
      onFiltersChange({ ...filters, statuses: updated.length > 0 ? updated : undefined })
    }

    const handleClearFilters = () => {
      onFiltersChange({})
    }

    const handleExport = (format: "json" | "csv") => {
      exportTrace(trace, format)
    }

    const hasActiveFilters =
      (filters.services && filters.services.length > 0) ||
      (filters.statuses && filters.statuses.length > 0) ||
      filters.minDuration !== undefined ||
      filters.maxDuration !== undefined ||
      (filters.searchQuery && filters.searchQuery.trim() !== "")

    return (
      <div ref={ref} className={cn("border-b border-border bg-muted/30", className)} {...props}>
        {/* Main toolbar */}
        <div className="flex items-center gap-2 px-4 py-2">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search spans..."
              value={filters.searchQuery || ""}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          {/* Result count */}
          {resultCount !== undefined && (
            <span className="text-sm text-muted-foreground">
              {resultCount} {resultCount === 1 ? "span" : "spans"}
            </span>
          )}

          {/* Filter toggle */}
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors",
              showFilters || hasActiveFilters
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-background hover:bg-accent hover:text-accent-foreground",
            )}
          >
            <Filter className="h-4 w-4" />
            Filters
            {hasActiveFilters && !showFilters && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-foreground text-xs text-primary">
                •
              </span>
            )}
          </button>

          {/* Export dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => handleExport("json")}
              className="flex h-9 items-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
              title="Export as JSON"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>

          {/* Clear filters */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="flex h-9 items-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
              title="Clear all filters"
            >
              <X className="h-4 w-4" />
              Clear
            </button>
          )}
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="border-t border-border bg-background p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Service filter */}
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Services
                </label>
                <div className="flex flex-wrap gap-2">
                  {services.map((service) => (
                    <button
                      key={service}
                      type="button"
                      onClick={() => handleServiceToggle(service)}
                      className={cn(
                        "rounded-md border px-3 py-1 text-sm transition-colors",
                        filters.services?.includes(service)
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-background hover:bg-accent",
                      )}
                    >
                      {service}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status filter */}
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Status
                </label>
                <div className="flex flex-wrap gap-2">
                  {statuses.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => handleStatusToggle(status)}
                      className={cn(
                        "rounded-md border px-3 py-1 text-sm capitalize transition-colors",
                        filters.statuses?.includes(status)
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-background hover:bg-accent",
                      )}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  },
)
TraceToolbar.displayName = "TraceToolbar"

export { TraceToolbar }
