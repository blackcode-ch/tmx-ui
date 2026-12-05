import { TmxBackground, type TmxBackgroundProps } from "./background"

/** The TMX Matrix look. Same props as TmxBackground, minus `look`. */
export function MatrixBackground(props: Omit<TmxBackgroundProps, "look">) {
  return <TmxBackground look="matrix" {...props} />
}
