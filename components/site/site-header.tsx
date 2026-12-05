import Link from "next/link"

import { AccentSwitcher } from "@/components/site/accent-switcher"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-tmx-ink/60 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-6 px-5">
        <Link href="/" className="flex items-center gap-2 text-sm font-bold tracking-tight text-tmx-title">
          <span className="grid size-6 place-items-center rounded-md bg-tmx-accent text-[11px] font-bold text-tmx-accent-ink">
            T
          </span>
          TMX UI
        </Link>
        <nav className="flex items-center gap-4 text-sm text-tmx-muted">
          <Link href="/components/button" className="transition-colors hover:text-foreground">
            Components
          </Link>
          <Link href="/#setup" className="transition-colors hover:text-foreground">
            Install
          </Link>
        </nav>
        <div className="ml-auto">
          <AccentSwitcher />
        </div>
      </div>
    </header>
  )
}
