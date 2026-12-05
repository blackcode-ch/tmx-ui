import type { Metadata } from "next"
import "./globals.css"
import { SiteBackdrop } from "@/components/site/site-backdrop"
import { SiteHeader } from "@/components/site/site-header"
import { TooltipProvider } from "@/registry/tmx/ui/tooltip"

export const metadata: Metadata = {
  metadataBase: new URL("https://tmx-ui.vercel.app"),
  title: "TMX UI",
  openGraph: { title: "TMX UI", description: "Dark-glass components you own. A shadcn registry.", siteName: "TMX UI", type: "website" },
  twitter: { card: "summary_large_image" },
  description:
    "TMX UI: a dark-glass component library, distributed as a shadcn registry. npx shadcn add @tmx/button",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-svh antialiased">
        <SiteBackdrop />
        <TooltipProvider>
          <SiteHeader />
          {children}
        </TooltipProvider>
      </body>
    </html>
  )
}
