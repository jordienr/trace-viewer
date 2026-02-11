import { describe, it, expect } from "vitest"
import {
  validateTrace,
  validateTraceData,
  detectCircularReferences,
  detectOrphanedSpans,
} from "../validation"
import type { Trace, Span } from "../types"

describe("validateTrace", () => {
  it("should validate a correct trace", () => {
    const trace: Trace = {
      traceId: "trace-123",
      spans: [
        {
          spanId: "span-1",
          operationName: "operation",
          serviceName: "service",
          startTime: 0,
          duration: 100,
          status: "ok",
        },
      ],
    }

    const result = validateTrace(trace)

    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it("should reject non-object traces", () => {
    const result = validateTrace(null)

    expect(result.valid).toBe(false)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].field).toBe("trace")
  })

  it("should reject traces without traceId", () => {
    const trace = {
      spans: [],
    }

    const result = validateTrace(trace)

    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === "traceId")).toBe(true)
  })

  it("should reject traces without spans array", () => {
    const trace = {
      traceId: "trace-123",
    }

    const result = validateTrace(trace)

    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === "spans")).toBe(true)
  })

  it("should reject spans with missing required fields", () => {
    const trace: any = {
      traceId: "trace-123",
      spans: [
        {
          spanId: "span-1",
          // Missing operationName, serviceName, etc.
        },
      ],
    }

    const result = validateTrace(trace)

    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  it("should reject spans with invalid status", () => {
    const trace: any = {
      traceId: "trace-123",
      spans: [
        {
          spanId: "span-1",
          operationName: "operation",
          serviceName: "service",
          startTime: 0,
          duration: 100,
          status: "invalid-status",
        },
      ],
    }

    const result = validateTrace(trace)

    expect(result.valid).toBe(false)
    expect(
      result.errors.some((e) => e.message.includes("Status must be one of")),
    ).toBe(true)
  })

  it("should reject spans with negative duration", () => {
    const trace: any = {
      traceId: "trace-123",
      spans: [
        {
          spanId: "span-1",
          operationName: "operation",
          serviceName: "service",
          startTime: 0,
          duration: -100,
          status: "ok",
        },
      ],
    }

    const result = validateTrace(trace)

    expect(result.valid).toBe(false)
    expect(
      result.errors.some((e) => e.message.includes("must be non-negative")),
    ).toBe(true)
  })
})

describe("detectCircularReferences", () => {
  it("should detect no circular references in valid traces", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root",
        serviceName: "service",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        parentSpanId: "1",
        operationName: "child",
        serviceName: "service",
        startTime: 10,
        duration: 50,
        status: "ok",
      },
    ]

    const circular = detectCircularReferences(spans)

    expect(circular).toHaveLength(0)
  })

  it("should detect direct circular reference", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        parentSpanId: "1", // Points to itself
        operationName: "root",
        serviceName: "service",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
    ]

    const circular = detectCircularReferences(spans)

    expect(circular).toContain("1")
  })

  it("should detect indirect circular reference", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        parentSpanId: "3",
        operationName: "span-1",
        serviceName: "service",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        parentSpanId: "1",
        operationName: "span-2",
        serviceName: "service",
        startTime: 10,
        duration: 50,
        status: "ok",
      },
      {
        spanId: "3",
        parentSpanId: "2",
        operationName: "span-3",
        serviceName: "service",
        startTime: 20,
        duration: 30,
        status: "ok",
      },
    ]

    const circular = detectCircularReferences(spans)

    expect(circular.length).toBeGreaterThan(0)
  })
})

describe("detectOrphanedSpans", () => {
  it("should detect no orphaned spans in valid traces", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root",
        serviceName: "service",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        parentSpanId: "1",
        operationName: "child",
        serviceName: "service",
        startTime: 10,
        duration: 50,
        status: "ok",
      },
    ]

    const orphaned = detectOrphanedSpans(spans)

    expect(orphaned).toHaveLength(0)
  })

  it("should detect orphaned spans", () => {
    const spans: Span[] = [
      {
        spanId: "1",
        operationName: "root",
        serviceName: "service",
        startTime: 0,
        duration: 100,
        status: "ok",
      },
      {
        spanId: "2",
        parentSpanId: "999", // Parent doesn't exist
        operationName: "orphan",
        serviceName: "service",
        startTime: 10,
        duration: 50,
        status: "ok",
      },
    ]

    const orphaned = detectOrphanedSpans(spans)

    expect(orphaned).toContain("2")
  })
})

describe("validateTraceData", () => {
  it("should validate correct trace with no warnings", () => {
    const trace: Trace = {
      traceId: "trace-123",
      spans: [
        {
          spanId: "span-1",
          operationName: "operation",
          serviceName: "service",
          startTime: 0,
          duration: 100,
          status: "ok",
        },
      ],
    }

    const result = validateTraceData(trace)

    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
    expect(result.warnings).toHaveLength(0)
  })

  it("should warn about empty traces", () => {
    const trace: Trace = {
      traceId: "trace-123",
      spans: [],
    }

    const result = validateTraceData(trace)

    expect(result.valid).toBe(true)
    expect(result.warnings.some((w) => w.includes("no spans"))).toBe(true)
  })

  it("should warn about orphaned spans", () => {
    const trace: Trace = {
      traceId: "trace-123",
      spans: [
        {
          spanId: "1",
          operationName: "root",
          serviceName: "service",
          startTime: 0,
          duration: 100,
          status: "ok",
        },
        {
          spanId: "2",
          parentSpanId: "999",
          operationName: "orphan",
          serviceName: "service",
          startTime: 10,
          duration: 50,
          status: "ok",
        },
      ],
    }

    const result = validateTraceData(trace)

    expect(result.valid).toBe(true)
    expect(result.warnings.some((w) => w.includes("Orphaned"))).toBe(true)
  })

  it("should reject traces with circular references", () => {
    const trace: Trace = {
      traceId: "trace-123",
      spans: [
        {
          spanId: "1",
          parentSpanId: "2",
          operationName: "span-1",
          serviceName: "service",
          startTime: 0,
          duration: 100,
          status: "ok",
        },
        {
          spanId: "2",
          parentSpanId: "1",
          operationName: "span-2",
          serviceName: "service",
          startTime: 10,
          duration: 50,
          status: "ok",
        },
      ],
    }

    const result = validateTraceData(trace)

    expect(result.valid).toBe(false)
    expect(
      result.errors.some((e) => e.message.includes("Circular reference")),
    ).toBe(true)
  })

  it("should reject traces with duplicate span IDs", () => {
    const trace: Trace = {
      traceId: "trace-123",
      spans: [
        {
          spanId: "duplicate",
          operationName: "operation-1",
          serviceName: "service",
          startTime: 0,
          duration: 100,
          status: "ok",
        },
        {
          spanId: "duplicate",
          operationName: "operation-2",
          serviceName: "service",
          startTime: 10,
          duration: 50,
          status: "ok",
        },
      ],
    }

    const result = validateTraceData(trace)

    expect(result.valid).toBe(false)
    expect(
      result.errors.some((e) => e.message.includes("Duplicate span IDs")),
    ).toBe(true)
  })
})
