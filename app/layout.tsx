import type { Metadata } from "next"
import "./globals.css"
import { SiteHeader } from "@/components/site/site-header"
import { TooltipProvider } from "@/registry/tmx/ui/tooltip"

export const metadata: Metadata = {
  title: "TMX UI",
  description:
    "TMX UI: a dark-glass component library, distributed as a shadcn registry. npx shadcn add @tmx/button",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className="tmx-backdrop min-h-svh antialiased">
        <TooltipProvider>
          <SiteHeader />
          {children}
        </TooltipProvider>
      </body>
    </html>
  )
}
