/** Look data for TmxBackground. Plain module (no client code), so server components can read it. */

export type TmxLook = "horizon" | "pinch" | "ember" | "eclipse" | "meadow" | "sakura" | "matrix" | "black-hole"

export type LookDef = {
  label: string
  /** one line for the docs */
  blurb: string
  shape: string
  colors: string[]
  /** which palette slot the `accent` prop replaces */
  accentSlot: number
  /** colour behind the canvas while WebGL starts (and when it is unavailable) */
  base: string
  props: Record<string, unknown>
}

/** The eight TMX looks: one WebGL ASCII-gradient engine, eight scenes. */
export const TMX_LOOKS: Record<TmxLook, LookDef> = {
  horizon: {
    label: "Horizon",
    blurb: "Soft blue sky over a bright horizon line. The TMX default.",
    shape: "horizon",
    colors: ["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"],
    accentSlot: 3,
    base: "#0a1030",
    props: { characters: " =+xX0S8#@", cellSize: 18, density: 0.8, glyphOpacity: 0.85, glow: 0.2, flicker: 0.2, softness: 0.5, flow: 0.5, gradientOpacity: 0.9, grain: 0.08 },
  },
  pinch: {
    label: "Pinch",
    blurb: "Binary glyphs pulled toward a bright centre.",
    shape: "pinch",
    colors: ["#003b12", "#00c853", "#7dffa8", "#eafff0"],
    accentSlot: 1,
    base: "#021a0a",
    props: { characters: " 01", cellSize: 14, density: 0.9, glow: 0.45, flicker: 0.5, speed: 1.4 },
  },
  ember: {
    label: "Ember",
    blurb: "Warm heat rising from the bottom edge.",
    shape: "rise",
    colors: ["#3a0a0a", "#ff5a1f", "#ffb347", "#fff1c9"],
    accentSlot: 1,
    base: "#1a0606",
    props: { characters: " .:-=+*#%@", cellSize: 16, glow: 0.5, flow: 0.9, variation: 2 },
  },
  eclipse: {
    label: "Eclipse",
    blurb: "A violet corona around a dark disc.",
    shape: "eclipse",
    colors: ["#2a0a5e", "#8a4dff", "#ff7ad9", "#fff0fb"],
    accentSlot: 1,
    base: "#12062c",
    props: { characters: " \u00b7+o0O@", cellSize: 20, glow: 0.6, softness: 0.8, scale: 1.17, flow: 0.6, grain: 0, scrambleRadius: 0.4 },
  },
  meadow: {
    label: "Meadow",
    blurb: "Grass and small flowers moving in wind.",
    shape: "meadow",
    colors: ["#1d3b14", "#4f8a2b", "#a8d65f", "#fbf6ea", "#ece4d6", "#86b4c6"],
    accentSlot: 2,
    base: "#0c1a08",
    props: { characters: " .,:;ilI|/!1tf#@", cellSize: 13, density: 1, glyphOpacity: 1, gradientOpacity: 0.3, glow: 0.3, flow: 0.8, speed: 0.8, flicker: 0.15, grain: 0.06 },
  },
  sakura: {
    label: "Sakura",
    blurb: "Blossoms drifting over still water.",
    shape: "sakura",
    colors: ["#1c1a3e", "#7f8fd6", "#f08fc0", "#fff1ee", "#ff7fb5", "#ffd6e8", "#4a2a3a"],
    accentSlot: 4,
    base: "#100e26",
    props: { characters: " .,:;ilI|/!1tf#@", cellSize: 13, density: 1, glyphOpacity: 1, gradientOpacity: 0.3, glow: 0.35, flow: 0.8, speed: 0.8, flicker: 0.15, grain: 0.06 },
  },
  matrix: {
    label: "Matrix",
    blurb: "Falling green glyph columns.",
    shape: "matrix",
    colors: ["#05300f", "#12b548", "#40ff80", "#f0fff4"],
    accentSlot: 1,
    base: "#021208",
    props: { characters: " .:-=+*0123789ZXWM@", cellSize: 18, density: 1, glyphOpacity: 1, gradientOpacity: 0.12, glow: 0.8, flicker: 0.6, flow: 0, grain: 0.05 },
  },
  "black-hole": {
    label: "Black hole",
    blurb: "An accretion disc bending the light around it.",
    shape: "blackhole",
    colors: ["#3a0a2a", "#e8340a", "#ff7a12", "#ffb040", "#9db4ff"],
    accentSlot: 2,
    base: "#12050c",
    props: { characters: " .,:;ilI|/!1tf#@", cellSize: 12, density: 1, glyphOpacity: 1, gradientOpacity: 0.25, glow: 0.5, flicker: 0.2, speed: 0.8, flow: 0, grain: 0.06, scale: 1.1 },
  },
}

export const TMX_LOOK_IDS = Object.keys(TMX_LOOKS) as TmxLook[]
