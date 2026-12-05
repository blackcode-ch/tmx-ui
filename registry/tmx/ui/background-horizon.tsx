import { TmxBackground, type TmxBackgroundProps } from "./background"

/** The TMX Horizon look. Same props as TmxBackground, minus `look`. */
export function HorizonBackground(props: Omit<TmxBackgroundProps, "look">) {
  return <TmxBackground look="horizon" {...props} />
}
