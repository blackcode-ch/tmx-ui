import { TmxBackground, type TmxBackgroundProps } from "./background"

/** The TMX Meadow look. Same props as TmxBackground, minus `look`. */
export function MeadowBackground(props: Omit<TmxBackgroundProps, "look">) {
  return <TmxBackground look="meadow" {...props} />
}
