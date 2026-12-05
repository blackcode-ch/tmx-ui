import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { CodeBlock, InstallCommand } from "@/components/site/code-block"
import { Showcase } from "@/components/site/showcase"
import { DOC_ITEMS, LOOK_DOCS, REGISTRY_URL } from "@/lib/docs"
import { Logo } from "@/registry/tmx/ui/logo"

const COMPONENTS_JSON = `{
  "registries": {
    "@tmx": "${REGISTRY_URL}/r/{name}.json"
  }
}`

const code = "font-mono text-foreground"

export default function Home() {
  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-28 sm:px-6">
      <section className="flex min-h-[min(640px,78svh)] flex-col justify-center py-16 sm:py-24">
        <Logo size={64} className="text-white" />
        <h1 className="mt-8 max-w-3xl text-4xl leading-[1.05] font-semibold tracking-tight text-balance text-white sm:text-6xl">
          Dark glass components you own.
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-pretty text-[#dfe5f5] sm:text-lg">
          The component library behind TMX Go. {DOC_ITEMS.length} parts and {LOOK_DOCS.length} animated backgrounds, in Inter and lucide, with one accent colour you pick. Copy the code into your app with the shadcn CLI.
        </p>
        <InstallCommand name="button" className="mt-8 max-w-md" />
        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
          <Link
            href="/components/button"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-(image:--tmx-grad-cta) px-5 font-medium text-primary-foreground outline-none transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white/70"
          >
            Browse components <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/backgrounds"
            className="inline-flex h-11 items-center rounded-xl border border-white/20 bg-[#080a14]/60 px-5 text-foreground outline-none backdrop-blur-md transition-colors hover:bg-white/12 focus-visible:ring-2 focus-visible:ring-white/70"
          >
            Backgrounds
          </Link>
        </div>
      </section>

      <section aria-labelledby="live" className="scroll-mt-20">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 id="live" className="text-2xl font-semibold tracking-tight text-tmx-title">Live components</h2>
          <p className="hidden text-sm text-tmx-muted sm:block">Everything here is real and interactive.</p>
        </div>
        <Showcase />
      </section>

      <section aria-labelledby="bgs" className="mt-20">
        <div className="site-panel p-6 sm:p-8">
          <h2 id="bgs" className="text-2xl font-semibold tracking-tight text-tmx-title">Backgrounds</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-tmx-muted">
            One engine, eight looks. Frame-capped, paused when hidden, still under reduced motion.
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {LOOK_DOCS.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/backgrounds/${l.id}`}
                  className="flex h-full flex-col overflow-hidden rounded-xl border border-white/12 outline-none transition-colors hover:border-white/30 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="h-10" style={{ background: `linear-gradient(100deg, ${l.palette.join(", ")})`, opacity: 0.8 }} aria-hidden="true" />
                  <span className="bg-black/30 px-3 py-2 text-[13px] text-tmx-title">{l.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="setup" className="site-scrim mt-20 max-w-3xl scroll-mt-20 p-6 sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight text-tmx-title">Set up</h2>
        <ol className="mt-6 flex list-decimal flex-col gap-7 pl-5 text-[15px] leading-7 text-tmx-muted marker:text-tmx-faint">
          <li>
            <p className="mb-2">
              In a project that already ran <code className={code}>npx shadcn@latest init</code>, add the registry to <code className={code}>components.json</code>:
            </p>
            <CodeBlock code={COMPONENTS_JSON} />
          </li>
          <li>
            <p className="mb-2">Install the theme and the parts you need:</p>
            <CodeBlock code="npx shadcn@latest add @tmx/theme @tmx/button @tmx/glass-window" />
          </li>
          <li>
            <p className="mb-2">
              Add <code className={code}>class=&quot;dark&quot;</code> to <code className={code}>&lt;html&gt;</code>, then optionally a backdrop:
            </p>
            <CodeBlock code={`npx shadcn@latest add @tmx/background-horizon\n\n<HorizonBackground className="fixed inset-0 -z-10" intensity={0.8} />`} />
          </li>
          <li>
            <p className="mb-2">Change the accent from anywhere with one variable:</p>
            <CodeBlock code={`:root { --tmx-accent: #A78BFA; }`} />
          </li>
        </ol>
      </section>
    </main>
  )
}
