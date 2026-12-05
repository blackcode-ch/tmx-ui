import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const chipVariants = cva(
  "inline-flex max-w-full min-w-0 shrink-0 items-center gap-1.5 rounded-[7px] border border-transparent font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // plain label chip
        default: "border-white/12 bg-white/[0.06] text-foreground/85",
        // status: a coloured dot + label
        status: "gap-1.5 border-white/12 bg-white/[0.06] text-foreground/85",
        // model / harness names: mono, outlined, no fill
        model: "gap-0 rounded-[4px] border-white/15 bg-transparent font-mono font-normal text-tmx-muted",
        // filter chips: accent when selected
        filter: "border-white/12 bg-white/[0.06] text-foreground/75 hover:bg-white/10",
      },
      size: {
        sm: "px-2 py-0.5 text-[11px]",
        md: "px-2.5 py-1 text-xs",
        lg: "rounded-[9px] px-3 py-1.5 text-[13px]",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  }
)

const dotColor = {
  neutral: "bg-tmx-idle",
  idle: "bg-tmx-idle",
  accent: "bg-tmx-accent",
  green: "bg-tmx-green",
  amber: "bg-tmx-amber",
  red: "bg-tmx-red",
  violet: "bg-tmx-violet",
} as const

type ChipTone = keyof typeof dotColor

type ChipProps = Omit<React.ComponentProps<"span">, "onClick"> &
  VariantProps<typeof chipVariants> & {
    /** Dot colour for `variant="status"`. Colour carries meaning here: green done, amber waiting, red error, accent working. */
    tone?: ChipTone
    /** Leading icon (a lucide icon element). */
    icon?: React.ReactNode
    /** Trailing count, dimmer than the label. */
    count?: React.ReactNode
    /** `variant="filter"`: the selected look (accent fill). */
    selected?: boolean
    /** Makes the chip a button. */
    onClick?: React.MouseEventHandler<HTMLButtonElement>
  }

function Chip({
  className,
  variant,
  size,
  tone = "neutral",
  icon,
  count,
  selected,
  onClick,
  children,
  ...props
}: ChipProps) {
  const cls = cn(
    chipVariants({ variant, size }),
    variant === "filter" &&
      selected &&
      "border-tmx-accent-line bg-tmx-accent-soft text-tmx-accent-text hover:bg-tmx-accent-soft",
    onClick && "cursor-pointer hover:bg-white/10",
    className
  )
  const inner = (
    <>
      {variant === "status" && (
        <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dotColor[tone])} />
      )}
      {icon}
      <span className="min-w-0 truncate">{children}</span>
      {count != null && <span className="font-normal text-tmx-faint">{count}</span>}
    </>
  )
  if (onClick) {
    return (
      <button
        type="button"
        data-slot="chip"
        aria-pressed={variant === "filter" ? !!selected : undefined}
        onClick={onClick}
        className={cls}
        {...(props as React.ComponentProps<"button">)}
      >
        {inner}
      </button>
    )
  }
  return (
    <span data-slot="chip" className={cls} {...props}>
      {inner}
    </span>
  )
}

export { Chip, chipVariants }
export type { ChipProps, ChipTone }
