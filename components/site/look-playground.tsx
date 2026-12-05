"use client"

import * as React from "react"
import Link from "next/link"
import { Pause, Play } from "lucide-react"

import { CodeBlock } from "@/components/site/code-block"
import { LOOK_DOCS } from "@/lib/docs"
import { cn } from "@/lib/utils"
import { TmxBackground } from "@/registry/tmx/ui/background"
import { TMX_LOOKS, type TmxLook } from "@/registry/tmx/ui/background-looks"
import { Button } from "@/registry/tmx/ui/button"

const ACCENTS = ["#38BDF8", "#A78BFA", "#34D399", "#F5B544", "#FB7185", "#CBD5E1"]

/** Look switcher: links (each look has its own page), the rest is local state. */
export function LookSwitcher({ active }: { active: TmxLook }) {
  return (
    <div className="flex flex-wrap gap-2" role="navigation" aria-label="Looks">
      {LOOK_DOCS.map((l) => (
        <Link
          key={l.id}
          href={`/backgrounds/${l.id}`}
          scroll={false}
          aria-current={active === l.id ? "page" : undefined}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
            active === l.id ? "border-white/35 bg-white/15 text-tmx-title" : "border-white/12 bg-[#080a14]/70 text-tmx-muted hover:bg-white/8 hover:text-foreground"
          )}
        >
          <span className="size-2.5 rounded-full" style={{ background: l.palette[TMX_LOOKS[l.id].accentSlot] }} aria-hidden="true" />
          {l.title}
        </Link>
      ))}
    </div>
  )
}

export function LookPlayground({ look }: { look: TmxLook }) {
  const def = TMX_LOOKS[look]
  const defAccent = def.colors[def.accentSlot]
  const [accent, setAccent] = React.useState<string | null>(null)
  const [intensity, setIntensity] = React.useState(1)
  const [paused, setPaused] = React.useState(false)
  const comp = `${def.label.replace(" ", "")}Background`
  const props = [accent ? `accent="${accent}"` : null, intensity !== 1 ? `intensity={${intensity}}` : null, paused ? "paused" : null].filter(Boolean)
  const propStr = props.length ? " " + props.join(" ") : ""
  const swatches = [defAccent, ...ACCENTS.filter((c) => c.toLowerCase() !== defAccent.toLowerCase())].slice(0, 6)

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-[320px] overflow-hidden rounded-2xl border border-white/14 sm:h-[380px]">
        <TmxBackground look={look} accent={accent ?? undefined} intensity={intensity} paused={paused} maxFps={30} />
        <div className="absolute bottom-3 left-3 rounded-lg border border-white/15 bg-[#080a14]/80 px-3 py-1.5 text-xs text-tmx-title backdrop-blur-md">
          {def.label}
        </div>
      </div>

      <div className="site-panel flex flex-wrap items-center gap-x-6 gap-y-4 px-5 py-4 text-sm">
        <div className="flex items-center gap-2.5" role="radiogroup" aria-label="Accent">
          <span className="text-tmx-muted">Accent</span>
          {swatches.map((c, i) => {
            const on = (accent ?? defAccent).toLowerCase() === c.toLowerCase()
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`Accent ${c}`}
                onClick={() => setAccent(i === 0 ? null : c)}
                className={cn("size-6 rounded-full outline-none ring-offset-2 ring-offset-[#0b0e1a] focus-visible:ring-2 focus-visible:ring-white/70", on && "ring-2 ring-white/80")}
                style={{ background: c }}
              />
            )
          })}
        </div>
        <label className="flex items-center gap-3">
          <span className="text-tmx-muted">Intensity</span>
          <input
            type="range"
            min={0.2}
            max={1}
            step={0.05}
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="h-6 w-36 accent-[var(--tmx-accent)]"
          />
          <span className="w-9 font-mono text-xs text-tmx-faint tabular-nums">{intensity.toFixed(2)}</span>
        </label>
        <Button variant="secondary" size="sm" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? <Play /> : <Pause />} {paused ? "Resume" : "Pause"}
        </Button>
      </div>

      <CodeBlock
        label="Usage"
        code={`import { ${comp} } from "@/components/ui/background-${look}"

<div className="relative h-80 overflow-hidden rounded-2xl">
  <${comp}${propStr} />
</div>`}
      />
    </div>
  )
}
