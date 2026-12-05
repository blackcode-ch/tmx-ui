import Link from "next/link"

import { CodeBlock } from "@/components/site/code-block"
import { Gallery } from "@/components/site/demos"
import { DOC_ITEMS, REGISTRY_URL } from "@/lib/docs"

const COMPONENTS_JSON = `{
  "registries": {
    "@tmx": "${REGISTRY_URL}/r/{name}.json"
  }
}`

export default function Home() {
  return (
    <main className="mx-auto max-w-[1100px] px-5 pb-28">
      <section className="py-20 text-center">
        <p className="text-xs font-medium tracking-wider text-tmx-accent-text uppercase">shadcn registry · @tmx</p>
        <h1 className="mx-auto mt-4 max-w-2xl text-5xl font-bold tracking-tight text-balance text-tmx-title">
          Dark glass components you own.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-pretty text-tmx-muted">
          TMX UI is the component library behind TMX Go. Monochrome, Inter and lucide, with one accent colour
          you pick. Copy the code into your app with the shadcn CLI.
        </p>
        <div className="mx-auto mt-8 max-w-md">
          <CodeBlock code="npx shadcn@latest add @tmx/button" className="text-left" />
        </div>
        <div className="mt-6 flex justify-center gap-3 text-sm">
          <Link
            href="/components/button"
            className="rounded-lg bg-(image:--tmx-grad-cta) px-4 py-2 font-medium text-primary-foreground hover:brightness-110"
          >
            Browse components
          </Link>
          <Link href="#setup" className="rounded-lg border border-white/15 px-4 py-2 text-foreground hover:bg-white/10">
            Set up
          </Link>
        </div>
      </section>

      <Gallery />

      <section id="setup" className="mx-auto mt-24 max-w-2xl scroll-mt-20">
        <h2 className="text-2xl font-semibold tracking-tight text-tmx-title">Set up</h2>
        <ol className="mt-5 flex list-decimal flex-col gap-6 pl-5 text-sm text-tmx-muted marker:text-tmx-faint">
          <li>
            <p className="mb-2">
              In a project that already ran <code className="font-mono text-foreground/80">npx shadcn@latest init</code>,
              add the registry to <code className="font-mono text-foreground/80">components.json</code>:
            </p>
            <CodeBlock code={COMPONENTS_JSON} />
          </li>
          <li>
            <p className="mb-2">Install the theme and the parts you need:</p>
            <CodeBlock code="npx shadcn@latest add @tmx/theme @tmx/button @tmx/glass-window" />
          </li>
          <li>
            <p className="mb-2">
              Add <code className="font-mono text-foreground/80">class=&quot;dark&quot;</code> to{" "}
              <code className="font-mono text-foreground/80">&lt;html&gt;</code> and use the page background:
            </p>
            <CodeBlock code={`<body className="tmx-backdrop min-h-svh">…</body>`} />
          </li>
          <li>
            <p className="mb-2">Change the accent from anywhere with one variable:</p>
            <CodeBlock code={`:root { --tmx-accent: #A78BFA; }`} />
          </li>
        </ol>
      </section>

      <section className="mx-auto mt-24 max-w-2xl">
        <h2 className="text-2xl font-semibold tracking-tight text-tmx-title">{DOC_ITEMS.length} parts</h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {DOC_ITEMS.map((i) => (
            <Link
              key={i.name}
              href={`/components/${i.name}`}
              className="rounded-lg border border-white/12 bg-white/[0.05] px-3 py-1.5 text-[13px] text-foreground/85 transition-colors hover:bg-white/10"
            >
              {i.title}
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
