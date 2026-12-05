import { TmxBackground, type TmxBackgroundProps } from "./background"

/** The TMX Ember look. Same props as TmxBackground, minus `look`. */
export function EmberBackground(props: Omit<TmxBackgroundProps, "look">) {
  return <TmxBackground look="ember" {...props} />
}
