import type { ComponentType } from "react"

/** Props of the engine. Prefer <TmxBackground> (./background), which maps looks onto these. */
export interface GradientASCIIProps {
  colors?: string[]
  shape?: string
  characters?: string
  cellSize?: number
  density?: number
  glyphOpacity?: number
  glow?: number
  depthOfField?: number
  flicker?: number
  softness?: number
  scale?: number
  flow?: number
  speed?: number
  gradientOpacity?: number
  grain?: number
  variation?: number
  mouseInteraction?: boolean
  scrambleRadius?: number
  clickEffect?: string
  intro?: boolean
  lightMode?: boolean
  fontFamily?: string
  /** frame cap; 0 = uncapped */
  maxFps?: number
  /** freeze on the current frame */
  paused?: boolean
  /** render scale (default: devicePixelRatio, max 2) */
  dpr?: number
  className?: string
  style?: React.CSSProperties
  [key: string]: unknown
}

export declare const GradientASCII: ComponentType<GradientASCIIProps>
