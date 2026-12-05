import Link from "next/link"
import { Github } from "lucide-react"

import { Logo } from "@/registry/tmx/ui/logo"
import { AccentSwitcher } from "@/components/site/accent-switcher"

const NAV = [
  { href: "/components/button", label: "Components" },
  { href: "/backgrounds", label: "Backgrounds" },
  { href: "/#setup", label: "Install", wide: true },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070a14]/70 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-2 px-3 sm:gap-6 sm:px-6">
        <Link href="/" className="flex items-center gap-2 rounded-md text-sm font-semibold tracking-tight text-tmx-title outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo size={24} />
          TMX UI
        </Link>
        <nav className="flex items-center gap-1 text-sm" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-md px-2 py-2.5 text-[13px] text-tmx-muted outline-none transition-colors hover:bg-white/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:px-2.5 sm:py-1.5 sm:text-sm${n.wide ? " max-sm:hidden" : ""}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-3">
          <AccentSwitcher />
          <a
            href="https://github.com/blackcode-ch/tmx-ui"
            aria-label="GitHub"
            className="hidden size-8 place-items-center sm:grid rounded-md text-tmx-muted outline-none transition-colors hover:bg-white/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Github className="size-4" />
          </a>
        </div>
      </div>
    </header>
  )
}
