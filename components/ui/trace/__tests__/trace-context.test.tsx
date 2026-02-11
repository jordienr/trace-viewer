import { describe, it, expect, vi } from "vitest"
import { renderHook, act } from "@testing-library/react"
import React from "react"
import { TraceProvider, useTrace } from "../trace-context"
import { mockTrace } from "./test-utils"

describe("TraceContext", () => {
  it("should throw error when useTrace is used outside provider", () => {
    // Suppress console.error for this test
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})

    expect(() => {
      renderHook(() => useTrace())
    }).toThrow("useTrace must be used within a <TraceProvider>")

    spy.mockRestore()
  })

  it("should provide trace data", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace}>{children}</TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    expect(result.current.trace).toEqual(mockTrace)
    expect(result.current.spanTree).toBeDefined()
    expect(result.current.visibleSpans).toBeDefined()
    expect(result.current.timeRange).toBeDefined()
  })

  it("should handle span selection", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace}>{children}</TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    expect(result.current.selectedSpanId).toBeNull()

    act(() => {
      result.current.selectSpan("root")
    })

    expect(result.current.selectedSpanId).toBe("root")
  })

  it("should handle span toggling", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace}>{children}</TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    const initialExpanded = new Set(result.current.expandedSpanIds)

    act(() => {
      result.current.toggleSpan("child-1")
    })

    const newExpanded = new Set(result.current.expandedSpanIds)

    // Should have toggled
    expect(newExpanded.has("child-1")).toBe(!initialExpanded.has("child-1"))
  })

  it("should expand all spans", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace}>{children}</TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    act(() => {
      result.current.expandAll()
    })

    // All span IDs should be in expandedSpanIds
    const expandedIds = Array.from(result.current.expandedSpanIds)
    const allSpanIds = mockTrace.spans.map((s) => s.spanId)

    expect(expandedIds.sort()).toEqual(allSpanIds.sort())
  })

  it("should collapse all spans", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace}>{children}</TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    // First expand all
    act(() => {
      result.current.expandAll()
    })

    expect(result.current.expandedSpanIds.size).toBeGreaterThan(0)

    // Then collapse all
    act(() => {
      result.current.collapseAll()
    })

    expect(result.current.expandedSpanIds.size).toBe(0)
  })

  it("should get span by ID", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace}>{children}</TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    const span = result.current.getSpan("root")

    expect(span).toBeDefined()
    expect(span?.spanId).toBe("root")
  })

  it("should return undefined for non-existent span", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace}>{children}</TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    const span = result.current.getSpan("non-existent")

    expect(span).toBeUndefined()
  })

  it("should call onSelectSpan callback", () => {
    const onSelectSpan = vi.fn()
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace} onSelectSpan={onSelectSpan}>
        {children}
      </TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    act(() => {
      result.current.selectSpan("root")
    })

    expect(onSelectSpan).toHaveBeenCalledWith("root")
  })

  it("should call onToggleSpan callback", () => {
    const onToggleSpan = vi.fn()
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace} onToggleSpan={onToggleSpan}>
        {children}
      </TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    act(() => {
      result.current.toggleSpan("child-1")
    })

    expect(onToggleSpan).toHaveBeenCalledWith("child-1", expect.any(Boolean))
  })

  it("should support controlled selectedSpanId", () => {
    const onSelectSpan = vi.fn()
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider
        trace={mockTrace}
        selectedSpanId="root"
        onSelectSpan={onSelectSpan}
      >
        {children}
      </TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    expect(result.current.selectedSpanId).toBe("root")

    // Selecting should call callback but not change internal state
    act(() => {
      result.current.selectSpan("child-1")
    })

    expect(onSelectSpan).toHaveBeenCalledWith("child-1")
    // Still "root" because it's controlled
    expect(result.current.selectedSpanId).toBe("root")
  })

  it("should support controlled expandedSpanIds", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace} expandedSpanIds={["root", "child-1"]}>
        {children}
      </TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    const expandedIds = Array.from(result.current.expandedSpanIds)

    expect(expandedIds).toContain("root")
    expect(expandedIds).toContain("child-1")
    expect(expandedIds).toHaveLength(2)
  })

  it("should use defaultExpandedSpanIds on mount", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider
        trace={mockTrace}
        defaultExpandedSpanIds={["child-1", "child-2"]}
      >
        {children}
      </TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    const expandedIds = Array.from(result.current.expandedSpanIds)

    expect(expandedIds).toContain("child-1")
    expect(expandedIds).toContain("child-2")
  })

  it("should calculate correct time range", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace}>{children}</TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    expect(result.current.timeRange.startTime).toBe(0)
    expect(result.current.timeRange.totalDuration).toBeGreaterThan(0)
  })

  it("should build correct span tree structure", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <TraceProvider trace={mockTrace}>{children}</TraceProvider>
    )

    const { result } = renderHook(() => useTrace(), { wrapper })

    // Should have root span at top level
    expect(result.current.spanTree).toHaveLength(1)
    expect(result.current.spanTree[0].span.spanId).toBe("root")

    // Root should have children
    expect(result.current.spanTree[0].children.length).toBeGreaterThan(0)
  })
})
