import Link from "next/link"

import { cn } from "@/lib/utils"
import { DOC_ITEMS, GROUPS } from "@/lib/docs"

export function DocsSidebar({ active }: { active?: string }) {
  return (
    <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-56 shrink-0 overflow-y-auto py-8 md:block">
      <nav className="flex flex-col gap-6">
        {GROUPS.map((g) => (
          <div key={g}>
            <p className="mb-2 px-2 text-[11px] font-medium tracking-wider text-tmx-faint uppercase">{g}</p>
            <ul className="flex flex-col gap-0.5">
              {DOC_ITEMS.filter((i) => i.group === g).map((i) => (
                <li key={i.name}>
                  <Link
                    href={`/components/${i.name}`}
                    className={cn(
                      "block rounded-md px-2 py-1.5 text-[13px] transition-colors hover:bg-white/[0.06] hover:text-foreground",
                      active === i.name ? "bg-white/10 font-medium text-tmx-title" : "text-tmx-muted"
                    )}
                  >
                    {i.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  )
}
