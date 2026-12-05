import { notFound } from "next/navigation"

import { CodeBlock, InstallCommand } from "@/components/site/code-block"
import { DocsSidebar, MobileDocsNav } from "@/components/site/docs-sidebar"
import { LookPlayground, LookSwitcher } from "@/components/site/look-playground"
import { LOOK_DOCS } from "@/lib/docs"

export function generateStaticParams() {
  return LOOK_DOCS.map((l) => ({ look: l.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ look: string }> }) {
  const { look } = await params
  const l = LOOK_DOCS.find((x) => x.id === look)
  return { title: l ? `${l.title} background · TMX UI` : "TMX UI" }
}

const PROPS: [string, string, string][] = [
  ["look", '"horizon"', "Which scene. Only on <TmxBackground>; the per-look components fix it."],
  ["accent", "CSS colour", "Replaces the look's accent colour."],
  ["intensity", "0 to 1 (1)", "Fades the picture toward its base colour. Use about 0.6 behind text."],
  ["paused", "false", "Freeze on the current frame."],
  ["maxFps", "30", "Frame cap. 0 means uncapped. Keep it at 30 or less for docs pages."],
  ["dpr", "1", "Render scale. 1 is sharp enough for glyphs and far cheaper than 2."],
  ["interactive", "false", "Cursor trail and click ripple."],
]

export default async function LookPage({ params }: { params: Promise<{ look: string }> }) {
  const { look } = await params
  const l = LOOK_DOCS.find((x) => x.id === look)
  if (!l) notFound()
  return (
    <div className="mx-auto flex max-w-[1400px] gap-8 px-4 py-8 sm:px-6">
      <DocsSidebar active={`bg:${l.id}`} />
      <main className="min-w-0 flex-1 pb-24">
        <MobileDocsNav active={`bg:${l.id}`} />
        <div className="mx-auto max-w-3xl">
          <div className="site-scrim p-6 sm:p-8">
            <p className="text-xs font-medium tracking-wider text-tmx-faint uppercase">Backgrounds</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-tmx-title">{l.title}</h1>
            <p className="mt-2 text-[15px] leading-7 text-tmx-muted">{l.blurb}</p>
            <div className="mt-6"><LookSwitcher active={l.id} /></div>
          </div>

          <div className="mt-5"><LookPlayground key={l.id} look={l.id} /></div>

          <div className="site-scrim mt-5 p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-tmx-title">Installation</h2>
            <InstallCommand name={`background-${l.id}`} className="mt-3" />
            <p className="mt-3 text-sm leading-6 text-tmx-muted">
              Installs the shared engine (<code className="font-mono text-foreground">@tmx/background</code>) and the <code className="font-mono text-foreground">{l.component}</code> component.
              To switch looks at run time, install <code className="font-mono text-foreground">@tmx/background</code> and use <code className="font-mono text-foreground">&lt;TmxBackground look=&quot;…&quot; /&gt;</code>.
            </p>

            <h2 className="mt-8 text-lg font-semibold text-tmx-title">As a page backdrop</h2>
            <CodeBlock
              className="mt-3"
              code={`import { TmxBackground } from "@/components/ui/background"

// behind everything, with a scrim so text stays readable
<TmxBackground look="${l.id}" intensity={0.8} maxFps={24} className="fixed inset-0 -z-10" />
<div className="fixed inset-0 -z-10 bg-[#070a14]/55" />`}
            />

            <h2 className="mt-8 text-lg font-semibold text-tmx-title">Props</h2>
            <div className="mt-3 overflow-x-auto rounded-xl border border-white/12">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-white/5 text-xs text-tmx-faint">
                  <tr><th className="px-4 py-2 font-medium">Prop</th><th className="px-4 py-2 font-medium">Default</th><th className="px-4 py-2 font-medium">What it does</th></tr>
                </thead>
                <tbody>
                  {PROPS.map(([n, d, t]) => (
                    <tr key={n} className="border-t border-white/8 align-top">
                      <td className="px-4 py-2.5 font-mono text-[12.5px] text-tmx-title">{n}</td>
                      <td className="px-4 py-2.5 font-mono text-[12.5px] text-tmx-muted">{d}</td>
                      <td className="px-4 py-2.5 text-tmx-muted">{t}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
