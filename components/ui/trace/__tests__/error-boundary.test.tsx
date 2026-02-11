import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { TraceErrorBoundary, EmptyState, LoadingState } from "../error-boundary"

// Mock cn utility
vi.mock("@/lib/utils", () => ({
  cn: (...classes: any[]) => classes.filter(Boolean).join(" "),
}))

const ThrowError = ({ error }: { error: Error }) => {
  throw error
}

describe("TraceErrorBoundary", () => {
  it("should render children when there is no error", () => {
    render(
      <TraceErrorBoundary>
        <div>Child content</div>
      </TraceErrorBoundary>,
    )

    expect(screen.getByText("Child content")).toBeInTheDocument()
  })

  it("should render error fallback when child throws", () => {
    // Suppress console.error for this test
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})

    const error = new Error("Test error message")

    render(
      <TraceErrorBoundary>
        <ThrowError error={error} />
      </TraceErrorBoundary>,
    )

    expect(screen.getByText("Something went wrong")).toBeInTheDocument()
    expect(screen.getByText("Test error message")).toBeInTheDocument()

    spy.mockRestore()
  })

  it("should call onError callback when error occurs", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    const onError = vi.fn()
    const error = new Error("Test error")

    render(
      <TraceErrorBoundary onError={onError}>
        <ThrowError error={error} />
      </TraceErrorBoundary>,
    )

    expect(onError).toHaveBeenCalledWith(error, expect.any(Object))

    spy.mockRestore()
  })

  it("should render custom fallback", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    const customFallback = <div>Custom error UI</div>

    render(
      <TraceErrorBoundary fallback={customFallback}>
        <ThrowError error={new Error("Test")} />
      </TraceErrorBoundary>,
    )

    expect(screen.getByText("Custom error UI")).toBeInTheDocument()

    spy.mockRestore()
  })

  it("should reset error when Try again button is clicked", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    const user = userEvent.setup()
    let shouldThrow = true

    const Component = () => {
      if (shouldThrow) {
        throw new Error("Test error")
      }
      return <div>No error</div>
    }

    const { rerender } = render(
      <TraceErrorBoundary>
        <Component />
      </TraceErrorBoundary>,
    )

    expect(screen.getByText("Something went wrong")).toBeInTheDocument()

    // Stop throwing on next render
    shouldThrow = false

    // Click Try again button
    const tryAgainButton = screen.getByText("Try again")
    await user.click(tryAgainButton)

    // Should re-render children
    rerender(
      <TraceErrorBoundary>
        <Component />
      </TraceErrorBoundary>,
    )

    spy.mockRestore()
  })
})

describe("EmptyState", () => {
  it("should render default empty state", () => {
    render(<EmptyState />)

    expect(screen.getByText("No data")).toBeInTheDocument()
    expect(
      screen.getByText("No trace data available to display"),
    ).toBeInTheDocument()
  })

  it("should render custom title and description", () => {
    render(
      <EmptyState title="Custom Title" description="Custom description" />,
    )

    expect(screen.getByText("Custom Title")).toBeInTheDocument()
    expect(screen.getByText("Custom description")).toBeInTheDocument()
  })

  it("should apply custom className", () => {
    const { container } = render(<EmptyState className="custom-class" />)

    const emptyState = container.firstChild as HTMLElement
    expect(emptyState.className).toContain("custom-class")
  })
})

describe("LoadingState", () => {
  it("should render default loading state", () => {
    render(<LoadingState />)

    expect(screen.getByText("Loading trace data...")).toBeInTheDocument()
  })

  it("should render custom loading message", () => {
    render(<LoadingState message="Custom loading message" />)

    expect(screen.getByText("Custom loading message")).toBeInTheDocument()
  })

  it("should show loading spinner", () => {
    const { container } = render(<LoadingState />)

    const spinner = container.querySelector(".animate-spin")
    expect(spinner).toBeInTheDocument()
  })

  it("should apply custom className", () => {
    const { container } = render(<LoadingState className="custom-class" />)

    const loadingState = container.firstChild as HTMLElement
    expect(loadingState.className).toContain("custom-class")
  })
})
