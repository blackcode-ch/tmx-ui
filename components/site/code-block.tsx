import { CopyButton } from "@/components/site/copy-button"
import { cn } from "@/lib/utils"

/** Code on a dark scrim (not the glass): stays legible over the moving backdrop. */
export function CodeBlock({ code, className, label }: { code: string; className?: string; label?: string }) {
  return (
    <div className={cn("group relative rounded-xl border border-white/12 bg-[#05070f]/90 shadow-[inset_0_1px_0_#ffffff10]", className)}>
      {label && <div className="border-b border-white/8 px-4 py-2 font-mono text-[11px] text-tmx-faint">{label}</div>}
      <CopyButton text={code} className="absolute top-1.5 right-1.5" />
      <pre className="overflow-x-auto p-4 pr-12 font-mono text-[12.5px] leading-6 text-[#dfe5f5]" tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function InstallCommand({ name, className }: { name: string; className?: string }) {
  const cmd = `npx shadcn@latest add @tmx/${name}`
  return (
    <div className={cn("flex items-center gap-2 rounded-xl border border-white/12 bg-[#05070f]/90 py-1.5 pr-1.5 pl-4 shadow-[inset_0_1px_0_#ffffff10]", className)}>
      <span className="font-mono text-[12.5px] text-tmx-faint select-none" aria-hidden="true">$</span>
      <code className="flex-1 overflow-x-auto font-mono text-[12.5px] whitespace-nowrap text-[#dfe5f5]" tabIndex={0}>{cmd}</code>
      <CopyButton text={cmd} label="Copy install command" />
    </div>
  )
}
