import { TmxBackground, type TmxBackgroundProps } from "./background"

/** The TMX Eclipse look. Same props as TmxBackground, minus `look`. */
export function EclipseBackground(props: Omit<TmxBackgroundProps, "look">) {
  return <TmxBackground look="eclipse" {...props} />
}
