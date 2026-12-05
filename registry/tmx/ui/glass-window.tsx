import * as React from "react"

import { cn } from "@/lib/utils"

type GlassWindowProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** Header title (15/600). */
  title?: React.ReactNode
  /** Small muted text next to (or under) the title. */
  subtitle?: React.ReactNode
  subtitlePosition?: "inline" | "stacked"
  /** Before the title: an icon, back button or avatar. */
  leading?: React.ReactNode
  /** After the title: a badge or status chip. */
  afterTitle?: React.ReactNode
  /** Buttons at the end of the header. */
  actions?: React.ReactNode
  /** Toolbar / filters / tabs row under the header. */
  bands?: React.ReactNode
  /** Footer row (e.g. Cancel / Save), right aligned. */
  footer?: React.ReactNode
  /** Header height in px. */
  header?: 56 | 60 | 64
  /** `none` makes the body edge to edge. */
  padding?: "default" | "none"
  /** Fixed width (px or CSS length). Without it the window fills its parent. */
  width?: number | string
  height?: number | string
}

/**
 * The TMX floating window: dark glass (fill #101422AD to #080A14C4, 1px #FFFFFF1F stroke, blur 10, radius 20)
 * with header, optional bands, a scrolling body and an optional footer.
 */
function GlassWindow({
  title,
  subtitle,
  subtitlePosition = "inline",
  leading,
  afterTitle,
  actions,
  bands,
  footer,
  header = 56,
  padding = "default",
  width,
  height,
  className,
  style,
  children,
  ...props
}: GlassWindowProps) {
  const hasHeader = title != null || actions != null || leading != null
  return (
    <section
      data-slot="glass-window"
      aria-label={typeof title === "string" ? title : undefined}
      className={cn(
        "tmx-glass relative flex min-h-0 min-w-0 flex-col items-stretch overflow-hidden p-px text-foreground",
        width == null && "w-full",
        className
      )}
      style={{ width, height, ...style }}
      {...props}
    >
      {hasHeader && (
        <>
          <div
            data-slot="glass-window-header"
            className="flex shrink-0 items-center gap-2.5 px-5"
            style={{ height: header }}
          >
            {leading != null && <div className="flex min-w-0 shrink-0 items-center gap-2">{leading}</div>}
            <div
              className={cn(
                "flex min-w-0 flex-[0_1_auto] gap-2.5",
                subtitlePosition === "stacked" ? "flex-col items-start justify-center gap-0" : "items-center"
              )}
            >
              <p className="m-0 truncate text-[15px] leading-5 font-semibold text-tmx-title">{title}</p>
              {subtitle != null && (
                <p className="m-0 min-w-0 shrink truncate text-xs leading-5 text-tmx-muted">{subtitle}</p>
              )}
            </div>
            {afterTitle != null && <div className="flex shrink-0 items-center gap-1.5">{afterTitle}</div>}
            <div className="flex min-w-max flex-1 items-center justify-end gap-2">{actions}</div>
          </div>
          <div className="h-px shrink-0 bg-tmx-divider" />
        </>
      )}
      {bands != null && (
        <div data-slot="glass-window-bands" className="flex shrink-0 flex-col items-stretch">
          {bands}
        </div>
      )}
      <div
        data-slot="glass-window-body"
        className={cn(
          "flex min-h-0 flex-1 flex-col items-stretch overflow-y-auto overscroll-contain [scrollbar-color:rgb(255_255_255/0.18)_transparent] [scrollbar-width:thin]",
          padding === "none" ? "gap-0 p-0" : "gap-[18px] px-5 pt-4 pb-5"
        )}
      >
        {children}
      </div>
      {footer != null && (
        <>
          <div className="h-px shrink-0 bg-tmx-divider" />
          <div
            data-slot="glass-window-footer"
            className="flex shrink-0 items-center justify-end gap-2.5 p-3"
          >
            {footer}
          </div>
        </>
      )}
    </section>
  )
}

export { GlassWindow }
export type { GlassWindowProps }
