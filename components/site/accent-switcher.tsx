"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export const ACCENTS = [
  { name: "Sky", value: "#38BDF8" },
  { name: "Violet", value: "#A78BFA" },
  { name: "Green", value: "#34D399" },
  { name: "Amber", value: "#F5B544" },
  { name: "Rose", value: "#FB7185" },
  { name: "Mist", value: "#CBD5E1" },
]

const KEY = "tmx-ui-accent"

export function AccentSwitcher() {
  const [accent, setAccent] = React.useState(ACCENTS[0].value)

  React.useEffect(() => {
    const saved = localStorage.getItem(KEY)
    if (saved) {
      setAccent(saved)
      document.documentElement.style.setProperty("--tmx-accent", saved)
    }
  }, [])

  const pick = (v: string) => {
    setAccent(v)
    localStorage.setItem(KEY, v)
    // The whole theme follows this one variable.
    document.documentElement.style.setProperty("--tmx-accent", v)
  }

  return (
    <div className="flex items-center gap-2" role="radiogroup" aria-label="Accent colour">
      <span className="hidden text-xs text-tmx-muted sm:inline">Accent</span>
      {ACCENTS.map((a) => (
        <button
          key={a.value}
          type="button"
          role="radio"
          aria-checked={accent === a.value}
          aria-label={a.name}
          title={a.name}
          onClick={() => pick(a.value)}
          className={cn(
            "size-5 rounded-full outline-none ring-offset-2 ring-offset-tmx-ink transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-white/70",
            accent === a.value && "ring-2 ring-white/80"
          )}
          style={{ backgroundColor: a.value }}
        />
      ))}
    </div>
  )
}
