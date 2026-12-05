import Link from "next/link"

import { cn } from "@/lib/utils"
import { DOC_ITEMS, GROUPS, LOOK_DOCS } from "@/lib/docs"

const linkCls = (on: boolean) =>
  cn(
    "block rounded-lg px-2.5 py-1.5 text-[13px] outline-none transition-colors hover:bg-white/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
    on ? "bg-white/12 font-medium text-tmx-title" : "text-tmx-muted"
  )

export function DocsSidebar({ active }: { active?: string }) {
  return (
    <aside className="sticky top-[4.5rem] hidden max-h-[calc(100svh-5.5rem)] w-56 shrink-0 self-start overflow-y-auto rounded-2xl border border-white/12 bg-[#080a14]/70 p-3 backdrop-blur-[10px] md:block">
      <nav className="flex flex-col gap-5" aria-label="Docs">
        {GROUPS.map((g) => (
          <div key={g}>
            <p className="mb-1.5 px-2.5 text-[11px] font-medium tracking-wider text-tmx-faint uppercase">{g}</p>
            <ul className="flex flex-col gap-0.5">
              {DOC_ITEMS.filter((i) => i.group === g).map((i) => (
                <li key={i.name}>
                  <Link href={`/components/${i.name}`} className={linkCls(active === i.name)} aria-current={active === i.name ? "page" : undefined}>
                    {i.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="mb-1.5 px-2.5 text-[11px] font-medium tracking-wider text-tmx-faint uppercase">Backgrounds</p>
          <ul className="flex flex-col gap-0.5">
            <li>
              <Link href="/backgrounds" className={linkCls(active === "backgrounds")}>Overview</Link>
            </li>
            {LOOK_DOCS.map((l) => (
              <li key={l.id}>
                <Link href={`/backgrounds/${l.id}`} className={linkCls(active === `bg:${l.id}`)} aria-current={active === `bg:${l.id}` ? "page" : undefined}>
                  {l.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </aside>
  )
}

/** Phone replacement for the sidebar: one scrolling row of links. */
export function MobileDocsNav({ active }: { active?: string }) {
  const all = [
    ...DOC_ITEMS.map((i) => ({ key: i.name, href: `/components/${i.name}`, label: i.title })),
    ...LOOK_DOCS.map((l) => ({ key: `bg:${l.id}`, href: `/backgrounds/${l.id}`, label: `${l.title} bg` })),
  ]
  return (
    <nav aria-label="Docs" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 md:hidden">
      {all.map((i) => (
        <Link
          key={i.key}
          href={i.href}
          className={cn(
            "inline-flex h-11 shrink-0 items-center rounded-full border px-4 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring",
            active === i.key ? "border-white/30 bg-white/15 text-tmx-title" : "border-white/12 bg-[#080a14]/70 text-tmx-muted"
          )}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  )
}
