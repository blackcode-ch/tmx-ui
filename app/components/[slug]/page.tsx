import Link from "next/link"
import { notFound } from "next/navigation"

import { CodeBlock, InstallCommand } from "@/components/site/code-block"
import { DemoList } from "@/components/site/demos"
import { DocsSidebar, MobileDocsNav } from "@/components/site/docs-sidebar"
import { DOC_ITEMS } from "@/lib/docs"

export function generateStaticParams() {
  return DOC_ITEMS.map((i) => ({ slug: i.name }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const item = DOC_ITEMS.find((i) => i.name === slug)
  return { title: item ? `${item.title} · TMX UI` : "TMX UI" }
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const idx = DOC_ITEMS.findIndex((i) => i.name === slug)
  if (idx < 0) notFound()
  const item = DOC_ITEMS[idx]
  return (
    <div className="mx-auto flex max-w-[1400px] gap-8 px-4 py-8 sm:px-6">
      <DocsSidebar active={slug} />
      <main className="min-w-0 flex-1 pb-24">
        <MobileDocsNav active={slug} />
        <div className="site-scrim mx-auto max-w-3xl p-6 sm:p-8">
          <p className="text-xs font-medium tracking-wider text-tmx-faint uppercase">{item.group}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-tmx-title">{item.title}</h1>
          <p className="mt-2 text-[15px] leading-7 text-tmx-muted">{item.description}</p>

          <div className="mt-8">
            <DemoList slug={slug} />
          </div>

          <h2 className="mt-14 mb-3 text-lg font-semibold text-tmx-title">Installation</h2>
          <InstallCommand name={slug} />
          <p className="mt-3 text-sm text-tmx-muted">
            Needs the <code className="font-mono text-foreground/80">@tmx</code> registry in your{" "}
            <code className="font-mono text-foreground/80">components.json</code>; see{" "}
            <Link href="/#setup" className="rounded text-tmx-accent-text underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
              setup
            </Link>
            . The theme installs with it.
          </p>

          <h2 className="mt-10 mb-3 text-lg font-semibold text-tmx-title">Usage</h2>
          <CodeBlock code={`import { ${exportName(slug)} } from "@/components/ui/${slug}"`} />
        </div>
      </main>
    </div>
  )
}

function exportName(slug: string) {
  const map: Record<string, string> = {
    "dropdown-menu": "DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem",
    "scroll-area": "ScrollArea",
    "glass-window": "GlassWindow",
    "agent-avatar": "AgentAvatar",
    logo: "Logo, Brand",
    kbd: "Kbd, KbdGroup",
    card: "Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter",
    dialog: "Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter",
    tabs: "Tabs, TabsList, TabsTrigger, TabsContent",
    tooltip: "Tooltip, TooltipTrigger, TooltipContent",
    select: "Select, SelectTrigger, SelectValue, SelectContent, SelectItem",
  }
  return map[slug] ?? slug.charAt(0).toUpperCase() + slug.slice(1)
}
