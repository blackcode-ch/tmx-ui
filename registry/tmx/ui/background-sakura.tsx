import { TmxBackground, type TmxBackgroundProps } from "./background"

/** The TMX Sakura look. Same props as TmxBackground, minus `look`. */
export function SakuraBackground(props: Omit<TmxBackgroundProps, "look">) {
  return <TmxBackground look="sakura" {...props} />
}
