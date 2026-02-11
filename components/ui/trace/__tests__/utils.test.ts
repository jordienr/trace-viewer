import { describe, it, expect } from "vitest"
import {
  buildSpanTree,
  flattenVisibleSpans,
  getTraceTimeRange,
  formatDuration,
  getStatusColor,
  getStatusDotColor,
  generateTimelineTicks,
} from "../utils"
import type { Span } from "../types"

describe("buildSpanTree", () => {
  it("should build a simple tree from flat spans", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root",
        serviceName: "service-a",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        parentSpanId: "1",
        operationName: "child",
        serviceName: "service-a",
        startTime: 10,
        duration: 50,
        status: "ok",
      },
    ]

    const tree = buildSpanTree(spans, new Set(), null)

    expect(tree).toHaveLength(1)
    expect(tree[0].span.spanId).toBe("1")
    expect(tree[0].children).toHaveLength(1)
    expect(tree[0].children[0].span.spanId).toBe("2")
  })

  it("should handle multiple root spans", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root-1",
        serviceName: "service-a",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        operationName: "root-2",
        serviceName: "service-b",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
    ]

    const tree = buildSpanTree(spans, new Set(), null)

    expect(tree).toHaveLength(2)
  })

  it("should set correct depth for nested spans", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root",
        serviceName: "service-a",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        parentSpanId: "1",
        operationName: "child",
        serviceName: "service-a",
        startTime: 10,
        duration: 50,
        status: "ok",
      },
      {
        spanId: "3",
        parentSpanId: "2",
        operationName: "grandchild",
        serviceName: "service-a",
        startTime: 20,
        duration: 30,
        status: "ok",
      },
    ]

    const tree = buildSpanTree(spans, new Set(), null)

    expect(tree[0].depth).toBe(0)
    expect(tree[0].children[0].depth).toBe(1)
    expect(tree[0].children[0].children[0].depth).toBe(2)
  })

  it("should mark expanded nodes correctly", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root",
        serviceName: "service-a",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        parentSpanId: "1",
        operationName: "child",
        serviceName: "service-a",
        startTime: 10,
        duration: 50,
        status: "ok",
      },
    ]

    const tree = buildSpanTree(spans, new Set(["1"]), null)

    expect(tree[0].isExpanded).toBe(true)
    expect(tree[0].children[0].isExpanded).toBe(false)
  })

  it("should mark selected node correctly", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root",
        serviceName: "service-a",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        parentSpanId: "1",
        operationName: "child",
        serviceName: "service-a",
        startTime: 10,
        duration: 50,
        status: "ok",
      },
    ]

    const tree = buildSpanTree(spans, new Set(), "2")

    expect(tree[0].isSelected).toBe(false)
    expect(tree[0].children[0].isSelected).toBe(true)
  })

  it("should handle orphaned spans (parent not found)", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root",
        serviceName: "service-a",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        parentSpanId: "999", // Non-existent parent
        operationName: "orphan",
        serviceName: "service-a",
        startTime: 10,
        duration: 50,
        status: "ok",
      },
    ]

    const tree = buildSpanTree(spans, new Set(), null)

    // Orphan should be treated as a root
    expect(tree).toHaveLength(2)
  })
})

describe("flattenVisibleSpans", () => {
  it("should flatten all spans when all are expanded", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root",
        serviceName: "service-a",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        parentSpanId: "1",
        operationName: "child",
        serviceName: "service-a",
        startTime: 10,
        duration: 50,
        status: "ok",
      },
      {
        spanId: "3",
        parentSpanId: "2",
        operationName: "grandchild",
        serviceName: "service-a",
        startTime: 20,
        duration: 30,
        status: "ok",
      },
    ]

    const tree = buildSpanTree(spans, new Set(["1", "2"]), null)
    const visible = flattenVisibleSpans(tree)

    expect(visible).toHaveLength(3)
    expect(visible[0].span.spanId).toBe("1")
    expect(visible[1].span.spanId).toBe("2")
    expect(visible[2].span.spanId).toBe("3")
  })

  it("should hide children of collapsed spans", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root",
        serviceName: "service-a",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        parentSpanId: "1",
        operationName: "child",
        serviceName: "service-a",
        startTime: 10,
        duration: 50,
        status: "ok",
      },
      {
        spanId: "3",
        parentSpanId: "2",
        operationName: "grandchild",
        serviceName: "service-a",
        startTime: 20,
        duration: 30,
        status: "ok",
      },
    ]

    // Only expand root, not child
    const tree = buildSpanTree(spans, new Set(["1"]), null)
    const visible = flattenVisibleSpans(tree)

    expect(visible).toHaveLength(2) // Root and child visible, grandchild hidden
    expect(visible[0].span.spanId).toBe("1")
    expect(visible[1].span.spanId).toBe("2")
  })
})

describe("getTraceTimeRange", () => {
  it("should calculate correct time range", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root",
        serviceName: "service-a",
        startTime: 100,
        duration: 50,
        status: "ok",
      },
      {
        spanId: "2",
        operationName: "parallel",
        serviceName: "service-b",
        startTime: 120,
        duration: 80,
        status: "ok",
      },
    ]

    const range = getTraceTimeRange(spans)

    expect(range.startTime).toBe(100)
    expect(range.endTime).toBe(200) // 120 + 80
    expect(range.totalDuration).toBe(100) // 200 - 100
  })

  it("should handle empty spans array", () => {
    const range = getTraceTimeRange([])

    expect(range.startTime).toBe(0)
    expect(range.endTime).toBe(0)
    expect(range.totalDuration).toBe(0)
  })

  it("should handle single span", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "only",
        serviceName: "service-a",
        startTime: 50,
        duration: 100,
        status: "ok",
      },
    ]

    const range = getTraceTimeRange(spans)

    expect(range.startTime).toBe(50)
    expect(range.endTime).toBe(150)
    expect(range.totalDuration).toBe(100)
  })
})

describe("formatDuration", () => {
  it("should format microseconds", () => {
    expect(formatDuration(0.5)).toBe("500us")
    expect(formatDuration(0.001)).toBe("1us")
  })

  it("should format milliseconds", () => {
    expect(formatDuration(1)).toBe("1.00ms")
    expect(formatDuration(50.5)).toBe("50.50ms")
    expect(formatDuration(999)).toBe("999.00ms")
  })

  it("should format seconds", () => {
    expect(formatDuration(1000)).toBe("1.00s")
    expect(formatDuration(5500)).toBe("5.50s")
    expect(formatDuration(59999)).toBe("60.00s")
  })

  it("should format minutes", () => {
    expect(formatDuration(60000)).toBe("1.00m")
    expect(formatDuration(120000)).toBe("2.00m")
  })
})

describe("getStatusColor", () => {
  it("should return correct colors for each status", () => {
    expect(getStatusColor("ok")).toBe("bg-trace-ok")
    expect(getStatusColor("error")).toBe("bg-trace-error")
    expect(getStatusColor("deadlined")).toBe("bg-trace-warning")
    expect(getStatusColor("unset")).toBe("bg-trace-neutral")
  })
})

describe("getStatusDotColor", () => {
  it("should return correct colors for each status", () => {
    expect(getStatusDotColor("ok")).toBe("bg-trace-ok")
    expect(getStatusDotColor("error")).toBe("bg-trace-error")
    expect(getStatusDotColor("deadlined")).toBe("bg-trace-warning")
    expect(getStatusDotColor("unset")).toBe("bg-trace-neutral")
  })
})

describe("generateTimelineTicks", () => {
  it("should generate correct number of ticks", () => {
    const ticks = generateTimelineTicks(1000, 5)

    expect(ticks).toHaveLength(6) // 0, 1, 2, 3, 4, 5
  })

  it("should have evenly spaced positions", () => {
    const ticks = generateTimelineTicks(1000, 4)

    expect(ticks[0].position).toBe(0)
    expect(ticks[1].position).toBe(25)
    expect(ticks[2].position).toBe(50)
    expect(ticks[3].position).toBe(75)
    expect(ticks[4].position).toBe(100)
  })

  it("should format tick labels correctly", () => {
    const ticks = generateTimelineTicks(1000, 2)

    expect(ticks[0].label).toBe("0us") // 0ms formatted as microseconds
    expect(ticks[1].label).toBe("500.00ms")
    expect(ticks[2].label).toBe("1.00s")
  })
})
