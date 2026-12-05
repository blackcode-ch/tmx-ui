import * as React from "react"

import { cn } from "@/lib/utils"

/* The TMX mark (final logo, FigCraft node 317145, 1681-unit grid): boxed pixel "TM / X_" as one even-odd path. */
const LOGO_PATH =
  "M0 1568.933L0 0L71 0L112.067 0L1681 0L1681 44L1681 112.067L1681 1681L1568.933 1681L1568.933 1681L0 1681L0 1624.967L0 1568.933ZM112.067 112.067L112.067 1568.933L1568.933 1568.933L1568.933 112.067L112.067 112.067ZM1344.8 336.2L1344.8 224.133L1456.867 224.133L1456.867 784.467L1344.8 784.467L1344.8 448.267L1232.733 448.267L1232.733 336.2L1344.8 336.2ZM224.133 336.2L224.133 224.133L448.267 224.133L560.333 224.133L784.467 224.133L784.467 336.2L560.333 336.2L560.333 784.467L448.267 784.467L448.267 336.2L224.133 336.2ZM896.533 784.467L896.533 224.133L1008.6 224.133L1008.6 336.2L1120.667 336.2L1120.667 448.267L1232.733 448.267L1232.733 560.333L1120.667 560.333L1120.667 448.267L1008.6 448.267L1008.6 784.467L896.533 784.467ZM224.133 1008.6L224.133 896.533L336.2 896.533L336.2 1008.6L448.267 1008.6L448.267 1120.667L336.2 1120.667L336.2 1008.6L336.2 1008.6L224.133 1008.6ZM672.4 1008.6L672.4 896.533L784.467 896.533L784.467 1008.6L672.4 1008.6L672.4 1120.667L560.333 1120.667L560.333 1008.6L672.4 1008.6ZM448.267 1232.733L448.267 1120.667L560.333 1120.667L560.333 1232.733L448.267 1232.733ZM336.2 1344.8L336.2 1232.733L448.267 1232.733L448.267 1344.8L336.2 1344.8L336.2 1344.8ZM560.333 1344.8L560.333 1232.733L672.4 1232.733L672.4 1344.8L784.467 1344.8L784.467 1456.867L672.4 1456.867L672.4 1344.8L560.333 1344.8ZM224.133 1456.867L224.133 1344.8L336.2 1344.8L336.2 1344.8L336.2 1456.867L224.133 1456.867ZM896.533 1456.867L896.533 1344.8L1456.867 1344.8L1456.867 1456.867L896.533 1456.867Z"

/** The TMX mark. `size`: "large" (68), "small" (34) or a pixel number. Takes its colour from `currentColor`. */
function Logo({ size = "small", className, ...props }: { size?: "large" | "small" | number } & Omit<React.ComponentProps<"svg">, "width" | "height" | "viewBox">) {
  const px = typeof size === "number" ? size : size === "large" ? 68 : 34
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 1681 1681"
      shapeRendering="crispEdges"
      role="img"
      aria-label="TMX"
      data-slot="tmx-logo"
      className={cn("block flex-none text-tmx-title", className)}
      {...props}
    >
      <path d={LOGO_PATH} fill="currentColor" fillRule="evenodd" />
    </svg>
  )
}

/** Logo + name (bold, tight) over a caption. Defaults: "TMX" / "Terminal Matrix". */
function Brand({
  name = "TMX",
  sub = "Terminal Matrix",
  size = "small",
  className,
}: {
  name?: string
  sub?: string | null
  size?: "large" | "small" | number
  className?: string
}) {
  return (
    <div data-slot="tmx-brand" className={cn("flex items-center gap-2.5", className)}>
      <Logo size={size} />
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm leading-tight font-bold tracking-[-0.02em] text-tmx-title">{name}</span>
        {sub && <span className="truncate text-[11px] leading-tight text-tmx-faint">{sub}</span>}
      </div>
    </div>
  )
}

export { Logo, Brand }
