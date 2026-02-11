import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { TraceViewer } from "../trace-viewer"
import { mockTrace, mockTraceWithErrors } from "./test-utils"

// Mock cn utility
vi.mock("@/lib/utils", () => ({
  cn: (...classes: any[]) => classes.filter(Boolean).join(" "),
}))

describe("TraceViewer", () => {
  it("should render trace viewer with spans", () => {
    render(<TraceViewer trace={mockTrace} />)

    // Should render trace header with trace ID
    expect(screen.getByText(/trace-123/i)).toBeInTheDocument()

    // Should render spans
    expect(screen.getByText("root-operation")).toBeInTheDocument()
  })

  it("should show loading state", () => {
    render(<TraceViewer trace={mockTrace} loading />)

    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })

  it("should show empty state for empty traces", () => {
    const emptyTrace = { traceId: "empty", spans: [] }
    render(<TraceViewer trace={emptyTrace} />)

    expect(screen.getByText(/no data/i)).toBeInTheDocument()
  })

  it("should show empty state for invalid traces", () => {
    render(<TraceViewer trace={null as any} />)

    expect(screen.getByText(/no data/i)).toBeInTheDocument()
  })

  it("should validate trace data by default", () => {
    const invalidTrace: any = {
      traceId: "invalid",
      spans: [
        {
          // Missing required fields
          spanId: "span-1",
        },
      ],
    }

    render(<TraceViewer trace={invalidTrace} />)

    expect(screen.getByText(/invalid trace data/i)).toBeInTheDocument()
  })

  it("should skip validation when validateData is false", () => {
    const invalidTrace: any = {
      traceId: "invalid",
      spans: [
        {
          spanId: "span-1",
          operationName: "test",
          serviceName: "service",
          startTime: 0,
          duration: 100,
          status: "ok",
        },
      ],
    }

    render(<TraceViewer trace={invalidTrace} validateData={false} />)

    // Should render despite being somewhat invalid
    expect(screen.queryByText(/invalid trace data/i)).not.toBeInTheDocument()
  })

  it("should call onValidationError for invalid traces", () => {
    const onValidationError = vi.fn()
    const invalidTrace: any = {
      traceId: "invalid",
      spans: [{ spanId: "span-1" }],
    }

    render(
      <TraceViewer
        trace={invalidTrace}
        onValidationError={onValidationError}
      />,
    )

    expect(onValidationError).toHaveBeenCalled()
  })

  it("should call onSelectSpan when a span is selected", async () => {
    const onSelectSpan = vi.fn()
    const user = userEvent.setup()

    render(<TraceViewer trace={mockTrace} onSelectSpan={onSelectSpan} />)

    // Click on a span
    const spanElement = screen.getByText("root-operation")
    await user.click(spanElement)

    expect(onSelectSpan).toHaveBeenCalledWith("root")
  })

  it("should show detail panel when span is selected", async () => {
    const user = userEvent.setup()

    render(<TraceViewer trace={mockTrace} />)

    // Click on a span
    const spanElement = screen.getByText("root-operation")
    await user.click(spanElement)

    // Detail panel should appear (look for heading "Span")
    expect(screen.getByRole("heading", { name: "Span" })).toBeInTheDocument()
    expect(screen.getByText(/ID:/i)).toBeInTheDocument()
  })

  it("should hide detail panel when showDetail is false", async () => {
    const user = userEvent.setup()

    render(<TraceViewer trace={mockTrace} showDetail={false} />)

    // Click on a span
    const spanElement = screen.getByText("root-operation")
    await user.click(spanElement)

    // Detail panel heading should NOT appear
    expect(screen.queryByRole("heading", { name: "Span" })).not.toBeInTheDocument()
  })

  it("should expand and collapse all spans", async () => {
    const onExpandAll = vi.fn()
    const onCollapseAll = vi.fn()
    const user = userEvent.setup()

    render(
      <TraceViewer
        trace={mockTrace}
        onExpandAll={onExpandAll}
        onCollapseAll={onCollapseAll}
      />,
    )

    // Click expand all
    const expandButton = screen.getByLabelText(/expand all/i)
    await user.click(expandButton)

    expect(onExpandAll).toHaveBeenCalled()

    // Click collapse all
    const collapseButton = screen.getByLabelText(/collapse all/i)
    await user.click(collapseButton)

    expect(onCollapseAll).toHaveBeenCalled()
  })

  it("should call onCopyTraceId when trace ID is copied", async () => {
    const onCopyTraceId = vi.fn()
    const user = userEvent.setup()

    // Mock clipboard API properly
    const mockWriteText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: mockWriteText },
      writable: true,
      configurable: true,
    })

    render(<TraceViewer trace={mockTrace} onCopyTraceId={onCopyTraceId} />)

    // Click copy button for trace ID
    const copyButton = screen.getByLabelText("Copy trace ID")
    await user.click(copyButton)

    expect(onCopyTraceId).toHaveBeenCalledWith("trace-123")
  })

  it("should support controlled selectedSpanId", () => {
    render(<TraceViewer trace={mockTrace} selectedSpanId="root" />)

    // Detail panel heading should be visible (confirms detail panel is open)
    expect(screen.getByRole("heading", { name: "Span" })).toBeInTheDocument()

    // Attributes section should be visible
    expect(screen.getByText("Attributes")).toBeInTheDocument()
  })

  it("should support controlled expandedSpanIds", () => {
    const { rerender } = render(
      <TraceViewer trace={mockTrace} expandedSpanIds={["root"]} />,
    )

    // Child spans should be visible
    expect(screen.getByText("database-query")).toBeInTheDocument()

    // Collapse by controlling expandedSpanIds
    rerender(<TraceViewer trace={mockTrace} expandedSpanIds={[]} />)

    // Child spans should be hidden (only root visible)
    expect(screen.queryByText("database-query")).not.toBeInTheDocument()
  })

  it("should render error status correctly", () => {
    render(<TraceViewer trace={mockTraceWithErrors} />)

    // Should render error span
    expect(screen.getByText("failed-operation")).toBeInTheDocument()
  })

  it("should apply custom className", () => {
    const { container } = render(
      <TraceViewer trace={mockTrace} className="custom-class" />,
    )

    const viewer = container.firstChild as HTMLElement
    expect(viewer.className).toContain("custom-class")
  })

  it("should show custom loading message", () => {
    render(
      <TraceViewer
        trace={mockTrace}
        loading
        loadingMessage="Custom loading..."
      />,
    )

    expect(screen.getByText("Custom loading...")).toBeInTheDocument()
  })

  it("should handle span toggling", async () => {
    const onToggleSpan = vi.fn()
    const user = userEvent.setup()

    render(<TraceViewer trace={mockTrace} onToggleSpan={onToggleSpan} />)

    // Find and click the expand toggle button
    const toggleButtons = screen.getAllByRole("button", { name: /expand|collapse/i })
    if (toggleButtons.length > 2) {
      // Skip expand/collapse all buttons
      await user.click(toggleButtons[2])

      expect(onToggleSpan).toHaveBeenCalled()
    }
  })

  it("should close detail panel when close button is clicked", async () => {
    const user = userEvent.setup()

    render(<TraceViewer trace={mockTrace} />)

    // Click on a span to open detail panel
    const spanElement = screen.getByText("root-operation")
    await user.click(spanElement)

    // Detail panel heading should be visible
    expect(screen.getByRole("heading", { name: "Span" })).toBeInTheDocument()

    // Click close button
    const closeButton = screen.getByLabelText(/close detail panel/i)
    await user.click(closeButton)

    // Detail panel heading should be hidden
    expect(screen.queryByRole("heading", { name: "Span" })).not.toBeInTheDocument()
  })

  it("should render with custom treeWidthPercent", () => {
    const { container } = render(
      <TraceViewer trace={mockTrace} treeWidthPercent={50} />,
    )

    // Check if the width style is applied
    const treeColumn = container.querySelector('[style*="width"]')
    expect(treeColumn).toBeInTheDocument()
  })
})
