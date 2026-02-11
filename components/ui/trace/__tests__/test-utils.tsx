import React from "react"
import { render, RenderOptions } from "@testing-library/react"
import type { Trace, Span } from "../types"

// Mock data for tests
export const mockSpan: Span = {
  spanId: "span-1",
  operationName: "test-operation",
  serviceName: "test-service",
  startTime: 0,
  duration: 100,
  status: "ok",
}

export const mockTrace: Trace = {
  traceId: "trace-123",
  spans: [
    {
      spanId: "root",
      operationName: "root-operation",
      serviceName: "api-gateway",
      startTime: 0,
      duration: 1000,
      status: "ok",
      attributes: {
        "http.method": "GET",
        "http.url": "/api/users",
      },
    },
    {
      spanId: "child-1",
      parentSpanId: "root",
      operationName: "database-query",
      serviceName: "postgres",
      startTime: 100,
      duration: 500,
      status: "ok",
      attributes: {
        "db.system": "postgresql",
        "db.statement": "SELECT * FROM users",
      },
    },
    {
      spanId: "child-2",
      parentSpanId: "root",
      operationName: "cache-lookup",
      serviceName: "redis",
      startTime: 650,
      duration: 50,
      status: "ok",
    },
    {
      spanId: "grandchild-1",
      parentSpanId: "child-1",
      operationName: "connection-pool",
      serviceName: "postgres",
      startTime: 120,
      duration: 450,
      status: "error",
      attributes: {
        "error.message": "Connection timeout",
      },
    },
  ],
}

export const mockTraceWithErrors: Trace = {
  traceId: "trace-error-123",
  spans: [
    {
      spanId: "error-span",
      operationName: "failed-operation",
      serviceName: "failing-service",
      startTime: 0,
      duration: 100,
      status: "error",
      attributes: {
        "error.type": "TimeoutError",
        "error.message": "Request timeout after 5s",
      },
    },
  ],
}

export const mockLargeTrace: Trace = {
  traceId: "trace-large-123",
  spans: Array.from({ length: 100 }, (_, i) => ({
    spanId: `span-${i}`,
    parentSpanId: i > 0 && i % 10 === 0 ? `span-${i - 10}` : undefined,
    operationName: `operation-${i}`,
    serviceName: `service-${i % 5}`,
    startTime: i * 10,
    duration: 50 + Math.random() * 50,
    status: i % 20 === 0 ? "error" : "ok",
  })),
}

// Custom render with common providers
export function renderWithProviders(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) {
  return render(ui, { ...options })
}

// Helper to create a span with custom properties
export function createMockSpan(overrides: Partial<Span> = {}): Span {
  return {
    ...mockSpan,
    ...overrides,
  }
}

// Helper to create a trace with custom properties
export function createMockTrace(overrides: Partial<Trace> = {}): Trace {
  return {
    ...mockTrace,
    ...overrides,
  }
}
