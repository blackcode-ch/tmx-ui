"use client"

import * as React from "react"

import { GradientASCII } from "./background-engine"
import { TMX_LOOKS, type TmxLook } from "./background-looks"

export { TMX_LOOKS, TMX_LOOK_IDS, type TmxLook, type LookDef } from "./background-looks"

export type TmxBackgroundProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** which scene to draw */
  look?: TmxLook
  /** replaces the look's accent colour (any CSS colour) */
  accent?: string
  /** 0 to 1: fades the picture toward the base colour. Use ~0.5 behind text. */
  intensity?: number
  /** freeze on the current frame */
  paused?: boolean
  /** frame cap; 30 or less keeps docs pages light. 0 = uncapped */
  maxFps?: number
  /** render scale. 1 is crisp enough for glyphs and 4x cheaper than 2 on retina */
  dpr?: number
  /** cursor trail and click ripple (off by default) */
  interactive?: boolean
}

/**
 * Animated TMX background. Fills its positioned parent (absolute, inset 0); pass
 * className="fixed inset-0" for a page backdrop. Pauses when the tab is hidden or the
 * element is off screen, and draws one still frame under prefers-reduced-motion.
 */
export function TmxBackground({
  look = "horizon",
  accent,
  intensity = 1,
  paused = false,
  maxFps = 30,
  dpr = 1,
  interactive = false,
  className,
  style,
  ...rest
}: TmxBackgroundProps) {
  const def = TMX_LOOKS[look] ?? TMX_LOOKS.horizon
  const colors = React.useMemo(() => {
    const c = [...def.colors]
    if (accent) c[def.accentSlot] = accent
    return c
  }, [def, accent])
  const k = Math.min(1, Math.max(0, intensity))
  const p = def.props as Record<string, number>
  return (
    <div
      aria-hidden="true"
      data-slot="tmx-background"
      data-look={look}
      className={className}
      style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: interactive ? undefined : "none", backgroundColor: def.base, ...style }}
      {...rest}
    >
      <div style={{ position: "absolute", inset: 0, opacity: k }}>
        <GradientASCII
          key={look}
          {...def.props}
          shape={def.shape}
          colors={colors}
          glow={(p.glow ?? 0.2) * k}
          mouseInteraction={interactive}
          clickEffect={interactive ? "wave" : "none"}
          maxFps={maxFps}
          dpr={dpr}
          paused={paused}
        />
      </div>
    </div>
  )
}
