"use client"

import * as React from "react"

import { TmxBackground } from "@/registry/tmx/ui/background"

/** The site's fixed backdrop: the Horizon look, capped at 24fps, with a scrim so text stays readable. */
export function SiteBackdrop() {
  const [on, setOn] = React.useState(false)
  React.useEffect(() => setOn(true), [])
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-[#070a14]">
      {on && <TmxBackground look="horizon" intensity={0.8} maxFps={24} className="animate-in fade-in duration-1000" />}
      {/* scrim: darkest at the top (nav + hero copy) and the edges */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(7_10_20/0.6)_0%,rgb(7_10_20/0.36)_38%,rgb(7_10_20/0.52)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_30%,transparent,rgb(7_10_20/0.45))]" />
    </div>
  )
}
