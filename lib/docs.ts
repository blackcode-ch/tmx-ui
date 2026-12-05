import registry from "@/registry.json"

export type DocItem = { name: string; title: string; description: string; group: "Components" | "TMX parts" }

const TMX_PARTS = new Set(["glass-window", "chip", "composer", "agent-avatar"])

export const DOC_ITEMS: DocItem[] = registry.items
  .filter((i) => i.type === "registry:ui")
  .map((i) => ({
    name: i.name,
    title: i.title,
    description: i.description,
    group: (TMX_PARTS.has(i.name) ? "TMX parts" : "Components") as DocItem["group"],
  }))

export const GROUPS: DocItem["group"][] = ["TMX parts", "Components"]

export const REGISTRY_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://tmx-ui.vercel.app"
