import registry from "@/registry.json"
import { TMX_LOOKS, TMX_LOOK_IDS, type TmxLook } from "@/registry/tmx/ui/background-looks"

export type DocItem = { name: string; title: string; description: string; group: "Components" | "TMX parts" }

const TMX_PARTS = new Set(["glass-window", "chip", "composer", "agent-avatar", "logo"])

export const DOC_ITEMS: DocItem[] = registry.items
  .filter((i) => i.type === "registry:ui" && !i.name.startsWith("background"))
  .map((i) => ({
    name: i.name,
    title: i.title,
    description: i.description,
    group: (TMX_PARTS.has(i.name) ? "TMX parts" : "Components") as DocItem["group"],
  }))

export const GROUPS: DocItem["group"][] = ["TMX parts", "Components"]

export type LookDoc = { id: TmxLook; title: string; blurb: string; component: string; palette: string[] }

export const LOOK_DOCS: LookDoc[] = TMX_LOOK_IDS.map((id) => ({
  id,
  title: TMX_LOOKS[id].label,
  blurb: TMX_LOOKS[id].blurb,
  component: `${TMX_LOOKS[id].label.replace(" ", "")}Background`,
  palette: TMX_LOOKS[id].colors,
}))

export const REGISTRY_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://tmx-ui.vercel.app"
