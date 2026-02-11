import { describe, it, expect, vi } from "vitest"
import { render } from "@testing-library/react"
import { SpanBar } from "../span-bar"

// Mock cn utility
vi.mock("@/lib/utils", () => ({
  cn: (...classes: any[]) => classes.filter(Boolean).join(" "),
}))

describe("SpanBar", () => {
  it("should render with correct offset and width", () => {
    const { container } = render(
      <SpanBar
        offsetPercent={25}
        widthPercent={50}
        duration={100}
        status="ok"
      />,
    )

    const bar = container.querySelector('[style*="left"]')
    expect(bar).toBeInTheDocument()
    expect(bar).toHaveStyle({ left: "25%" })
    expect(bar).toHaveStyle({ width: "50%" })
  })

  it("should render duration label", () => {
    const { getByText } = render(
      <SpanBar offsetPercent={0} widthPercent={100} duration={1500} status="ok" />,
    )

    // Duration should be formatted (1500ms = 1.50s)
    expect(getByText("1.50s")).toBeInTheDocument()
  })

  it("should apply correct status color for ok", () => {
    const { container } = render(
      <SpanBar offsetPercent={0} widthPercent={100} duration={100} status="ok" />,
    )

    const bar = container.querySelector(".bg-trace-ok")
    expect(bar).toBeInTheDocument()
  })

  it("should apply correct status color for error", () => {
    const { container } = render(
      <SpanBar
        offsetPercent={0}
        widthPercent={100}
        duration={100}
        status="error"
      />,
    )

    const bar = container.querySelector(".bg-trace-error")
    expect(bar).toBeInTheDocument()
  })

  it("should apply correct status color for deadlined", () => {
    const { container } = render(
      <SpanBar
        offsetPercent={0}
        widthPercent={100}
        duration={100}
        status="deadlined"
      />,
    )

    const bar = container.querySelector(".bg-trace-warning")
    expect(bar).toBeInTheDocument()
  })

  it("should apply correct status color for unset", () => {
    const { container } = render(
      <SpanBar
        offsetPercent={0}
        widthPercent={100}
        duration={100}
        status="unset"
      />,
    )

    const bar = container.querySelector(".bg-trace-neutral")
    expect(bar).toBeInTheDocument()
  })

  it("should handle very small widths with minimum", () => {
    const { container } = render(
      <SpanBar offsetPercent={0} widthPercent={0.1} duration={1} status="ok" />,
    )

    const bar = container.querySelector('[style*="width"]')
    // Component enforces minimum width of 0.15%
    expect(bar).toHaveStyle({ width: "0.15%" })
  })

  it("should handle zero duration", () => {
    const { getByText } = render(
      <SpanBar offsetPercent={0} widthPercent={1} duration={0} status="ok" />,
    )

    expect(getByText("0us")).toBeInTheDocument()
  })

  it("should handle very large duration", () => {
    const { getByText } = render(
      <SpanBar
        offsetPercent={0}
        widthPercent={100}
        duration={120000}
        status="ok"
      />,
    )

    // 120000ms = 2 minutes
    expect(getByText("2.00m")).toBeInTheDocument()
  })

  it("should apply custom className", () => {
    const { container } = render(
      <SpanBar
        offsetPercent={0}
        widthPercent={100}
        duration={100}
        status="ok"
        className="custom-class"
      />,
    )

    const wrapper = container.firstChild as HTMLElement
    expect(wrapper.className).toContain("custom-class")
  })
})
