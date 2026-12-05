import { TmxBackground, type TmxBackgroundProps } from "./background"

/** The TMX Black hole look. Same props as TmxBackground, minus `look`. */
export function BlackholeBackground(props: Omit<TmxBackgroundProps, "look">) {
  return <TmxBackground look="black-hole" {...props} />
}
