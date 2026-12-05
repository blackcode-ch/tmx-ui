"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"

import { cn } from "@/lib/utils"

export function CopyButton({ text, className, label = "Copy" }: { text: string; className?: string; label?: string }) {
  const [done, setDone] = React.useState(false)
  return (
    <button
      type="button"
      aria-label={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
        } catch {
          /* clipboard blocked: ignore */
        }
        setDone(true)
        setTimeout(() => setDone(false), 1500)
      }}
      className={cn(
        "inline-flex size-7 items-center justify-center rounded-md text-tmx-muted outline-none transition-colors hover:bg-white/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      {done ? <Check className="size-3.5 text-tmx-green" /> : <Copy className="size-3.5" />}
    </button>
  )
}
