import { TmxBackground, type TmxBackgroundProps } from "./background"

/** The TMX Pinch look. Same props as TmxBackground, minus `look`. */
export function PinchBackground(props: Omit<TmxBackgroundProps, "look">) {
  return <TmxBackground look="pinch" {...props} />
}
