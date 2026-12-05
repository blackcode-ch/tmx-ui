import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,opacity,filter] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        // the TMX call to action: soft white gradient, dark ink text
        default:
          "bg-(image:--tmx-grad-cta) text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] hover:brightness-110",
        // outline on glass (TMX "secondary")
        secondary:
          "border border-white/15 bg-white/[0.04] text-foreground hover:bg-white/[0.09]",
        // accent-coloured, for the one action that matters (follows --tmx-accent)
        accent:
          "bg-tmx-accent text-tmx-accent-ink hover:brightness-110",
        ghost: "text-foreground/80 hover:bg-accent hover:text-accent-foreground",
        destructive:
          "border border-tmx-red/30 bg-tmx-red/12 text-tmx-red hover:bg-tmx-red/20 focus-visible:ring-destructive/30",
        link: "text-foreground underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3.5 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 rounded-lg px-3 text-[0.78125rem] has-[>svg]:px-2.5",
        lg: "h-10 rounded-[10px] px-5 has-[>svg]:px-4",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
