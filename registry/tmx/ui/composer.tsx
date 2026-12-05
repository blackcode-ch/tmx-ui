"use client"

import * as React from "react"
import { ArrowUp, Square } from "lucide-react"

import { cn } from "@/lib/utils"

type ComposerProps = Omit<React.ComponentProps<"div">, "onChange" | "onSubmit"> & {
  /** Controlled text. Leave out to let the composer hold its own. */
  value?: string
  onValueChange?: (value: string) => void
  /** Called with the trimmed text on Enter or when Send is pressed. */
  onSubmit?: (text: string) => void
  placeholder?: string
  disabled?: boolean
  /** `busy` swaps Send for a Stop button that calls `onStop`. */
  busy?: boolean
  onStop?: () => void
  /** Left side of the toolbar: attach / voice / mode buttons. */
  tools?: React.ReactNode
  /** Slot just left of Send: a model or usage chip. */
  modelSlot?: React.ReactNode
  /** Hint text in the toolbar (muted). Pass `null` to hide. */
  hint?: React.ReactNode
  /** Above the field: attachments, a pinned draft. */
  top?: React.ReactNode
}

/**
 * The TMX message box: a glass card with an auto-growing field and a toolbar
 * (tools, hint, a slot for a model/usage chip, Send). Enter sends, Shift+Enter adds a line.
 */
function Composer({
  className,
  value: valueProp,
  onValueChange,
  onSubmit,
  placeholder = "Message…",
  disabled,
  busy,
  onStop,
  tools,
  modelSlot,
  hint = "Enter to send · Shift+Enter for a new line",
  top,
  ...props
}: ComposerProps) {
  const [inner, setInner] = React.useState("")
  const value = valueProp ?? inner
  const ref = React.useRef<HTMLTextAreaElement>(null)

  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.max(23, el.scrollHeight)}px`
  }, [value])

  const set = (v: string) => {
    if (valueProp === undefined) setInner(v)
    onValueChange?.(v)
  }
  const canSend = !disabled && value.trim().length > 0
  const submit = () => {
    if (!canSend) return
    onSubmit?.(value.trim())
    set("")
  }

  return (
    <div
      data-slot="composer"
      data-busy={busy ? "" : undefined}
      className={cn(
        "tmx-glass flex flex-col gap-2.5 overflow-hidden px-[18px] pt-3.5 pb-3 text-foreground",
        className
      )}
      {...props}
    >
      {top != null && <div className="flex flex-wrap gap-2">{top}</div>}
      <textarea
        ref={ref}
        rows={1}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submit()
          }
        }}
        className="block max-h-40 min-h-[23px] w-full resize-none border-0 bg-transparent p-0 text-[15px] leading-[23px] text-foreground outline-none placeholder:text-tmx-faint disabled:opacity-50"
      />
      <div className="flex items-center gap-1.5">
        <div className="flex shrink-0 items-center gap-1">{tools}</div>
        {hint !== null && (
          <span className="min-w-0 truncate text-[13px] text-foreground/40">{hint}</span>
        )}
        <span className="flex-1" />
        {modelSlot}
        {busy ? (
          <button
            type="button"
            aria-label="Stop"
            onClick={onStop}
            className="inline-flex h-[34px] w-9 items-center justify-center rounded-[10px] border border-white/15 bg-white/[0.06] text-foreground outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Square className="size-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Send"
            disabled={!canSend}
            onClick={submit}
            className="inline-flex h-[34px] w-9 items-center justify-center rounded-[10px] bg-(image:--tmx-grad-cta) text-primary-foreground outline-none transition-[filter,opacity] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
          >
            <ArrowUp className="size-[18px]" />
          </button>
        )}
      </div>
    </div>
  )
}

export { Composer }
export type { ComposerProps }
