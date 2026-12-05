import { CopyButton } from "@/components/site/copy-button"
import { cn } from "@/lib/utils"

export function CodeBlock({ code, className }: { code: string; className?: string }) {
  return (
    <div className={cn("relative rounded-xl border border-white/10 bg-black/30", className)}>
      <CopyButton text={code} className="absolute top-2 right-2" />
      <pre className="overflow-x-auto p-4 pr-12 font-mono text-[12.5px] leading-6 text-foreground/85">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function InstallCommand({ name }: { name: string }) {
  const cmd = `npx shadcn@latest add @tmx/${name}`
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 py-1.5 pr-1.5 pl-4">
      <span className="font-mono text-[12.5px] text-tmx-faint select-none">$</span>
      <code className="flex-1 overflow-x-auto font-mono text-[12.5px] whitespace-nowrap text-foreground/90">{cmd}</code>
      <CopyButton text={cmd} label="Copy install command" />
    </div>
  )
}
