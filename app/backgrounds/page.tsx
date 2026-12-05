import Link from "next/link"

import { CodeBlock } from "@/components/site/code-block"
import { DocsSidebar, MobileDocsNav } from "@/components/site/docs-sidebar"
import { LOOK_DOCS } from "@/lib/docs"

export const metadata = { title: "Backgrounds · TMX UI" }

export default function BackgroundsPage() {
  return (
    <div className="mx-auto flex max-w-[1400px] gap-8 px-4 py-8 sm:px-6">
      <DocsSidebar active="backgrounds" />
      <main className="min-w-0 flex-1 pb-24">
        <MobileDocsNav active="" />
        <div className="site-scrim mx-auto max-w-4xl p-6 sm:p-8">
          <p className="text-xs font-medium tracking-wider text-tmx-faint uppercase">Backgrounds</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-tmx-title">Eight animated looks</h1>
          <p className="mt-3 max-w-prose text-[15px] leading-7 text-tmx-muted">
            One small WebGL engine, eight scenes. Each look is a component with the same props: <code className="font-mono text-foreground">accent</code>,{" "}
            <code className="font-mono text-foreground">intensity</code>, <code className="font-mono text-foreground">paused</code> and{" "}
            <code className="font-mono text-foreground">maxFps</code>. They pause in hidden tabs and off screen, and show one still frame when the system asks for reduced motion.
          </p>
          <CodeBlock className="mt-5" code={`npx shadcn@latest add @tmx/background        # engine + <TmxBackground look="…" />\nnpx shadcn@latest add @tmx/background-horizon  # one look as its own component`} />

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {LOOK_DOCS.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/backgrounds/${l.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/12 bg-white/4 outline-none transition-colors hover:bg-white/8 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div
                    className="h-20 border-b border-white/10"
                    style={{ background: `linear-gradient(100deg, ${l.palette.join(", ")})`, opacity: 0.85 }}
                    aria-hidden="true"
                  />
                  <div className="p-4">
                    <p className="font-medium text-tmx-title">{l.title}</p>
                    <p className="mt-1 text-sm text-tmx-muted">{l.blurb}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  )
}
