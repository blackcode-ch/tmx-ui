"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRight, Bell, ChevronDown, Mic, Paperclip, Plus, Search, Settings, Trash2 } from "lucide-react"

import { LazyMount } from "@/components/site/lazy-mount"
import { cn } from "@/lib/utils"
import { LOOK_DOCS } from "@/lib/docs"
import { AgentAvatar } from "@/registry/tmx/ui/agent-avatar"
import { TmxBackground } from "@/registry/tmx/ui/background"
import { TMX_LOOKS, type TmxLook } from "@/registry/tmx/ui/background-looks"
import { Badge } from "@/registry/tmx/ui/badge"
import { Button } from "@/registry/tmx/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/tmx/ui/card"
import { Chip } from "@/registry/tmx/ui/chip"
import { Composer } from "@/registry/tmx/ui/composer"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/registry/tmx/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from "@/registry/tmx/ui/dropdown-menu"
import { GlassWindow } from "@/registry/tmx/ui/glass-window"
import { Input } from "@/registry/tmx/ui/input"
import { Kbd, KbdGroup } from "@/registry/tmx/ui/kbd"
import { Brand } from "@/registry/tmx/ui/logo"
import { ScrollArea } from "@/registry/tmx/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/tmx/ui/select"
import { Separator } from "@/registry/tmx/ui/separator"
import { Switch } from "@/registry/tmx/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/registry/tmx/ui/tabs"
import { Textarea } from "@/registry/tmx/ui/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/tmx/ui/tooltip"

/** One masonry card: a live demo on glass, name + docs link in the footer (link shows on hover/focus; always on touch). */
function Tile({ name, href, children, className, flush = false }: { name: string; href: string; children: React.ReactNode; className?: string; flush?: boolean }) {
  return (
    <figure className={cn("site-panel group relative mb-5 break-inside-avoid overflow-hidden", className)}>
      <div className={flush ? "" : "p-5"}>{children}</div>
      <figcaption className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 text-xs">
        <span className="font-medium text-tmx-muted">{name}</span>
        <Link
          href={href}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-tmx-accent-text opacity-0 transition-opacity outline-none group-focus-within:opacity-100 group-hover:opacity-100 hover:underline focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
        >
          Docs <ArrowUpRight className="size-3" />
        </Link>
      </figcaption>
    </figure>
  )
}

function ComposerTile() {
  const [sent, setSent] = React.useState<string[]>([])
  return (
    <Tile name="Glass window + Composer" href="/components/glass-window">
      <GlassWindow
        className="border-0 shadow-none"
        title="Atlas · PR #482"
        leading={<AgentAvatar name="Atlas" size={28} />}
        afterTitle={<Chip variant="status" tone="accent">Working</Chip>}
        actions={<Button variant="ghost" size="icon-sm" aria-label="Settings"><Settings /></Button>}
      >
        <p className="text-sm text-muted-foreground">Found 2 flaky tests in the sidebar suite. Fixing the first now.</p>
        {sent.map((s, i) => (
          <p key={i} className="ml-auto max-w-[85%] rounded-xl bg-white/10 px-3 py-2 text-sm text-tmx-title">{s}</p>
        ))}
        <div className="min-h-10 flex-1" />
        <Composer
          placeholder="Reply to Atlas…"
          hint={null}
          onSubmit={(t) => setSent((s) => [...s.slice(-1), t])}
          tools={<><Button variant="ghost" size="icon-sm" aria-label="Attach"><Paperclip /></Button><Button variant="ghost" size="icon-sm" aria-label="Voice"><Mic /></Button></>}
          modelSlot={<Chip variant="model" className="mr-2">sonnet</Chip>}
        />
      </GlassWindow>
    </Tile>
  )
}

function BackgroundTile() {
  const [look, setLook] = React.useState<TmxLook>("horizon")
  return (
    <Tile name="Background" href={`/backgrounds/${look}`} flush>
      <div className="relative h-72 overflow-hidden">
        <LazyMount className="absolute inset-0" minHeight={288}>
          <TmxBackground look={look} maxFps={20} intensity={0.9} />
        </LazyMount>
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap gap-1.5">
          {LOOK_DOCS.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={look === l.id}
              onClick={() => setLook(l.id)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] backdrop-blur-md outline-none focus-visible:ring-2 focus-visible:ring-ring",
                look === l.id ? "border-white/40 bg-[#080a14]/85 text-tmx-title" : "border-white/15 bg-[#080a14]/60 text-tmx-muted hover:text-foreground"
              )}
            >
              {TMX_LOOKS[l.id].label}
            </button>
          ))}
        </div>
      </div>
    </Tile>
  )
}

export function Showcase() {
  const [tab, setTab] = React.useState("a")
  const [on, setOn] = React.useState(true)
  const [sel, setSel] = React.useState("all")
  return (
    <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 2xl:columns-4">
      <LazyMount minHeight={420}><ComposerTile /></LazyMount>

      <LazyMount minHeight={120}>
        <Tile name="Agent avatar" href="/components/agent-avatar">
          <div className="flex items-center justify-between">
            {["Atlas", "Mira", "Juno", "Kestrel", "Odin"].map((n) => <AgentAvatar key={n} name={n} size={44} />)}
          </div>
        </Tile>
      </LazyMount>

      <LazyMount minHeight={300}><BackgroundTile /></LazyMount>

      <LazyMount minHeight={150}>
        <Tile name="Button" href="/components/button">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button>Send</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="accent">Accent</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive" size="sm"><Trash2 /> Delete</Button>
            <Button variant="secondary" size="icon" aria-label="Add"><Plus /></Button>
          </div>
        </Tile>
      </LazyMount>

      <LazyMount minHeight={220}>
        <Tile name="Card" href="/components/card" flush>
          <Card className="border-0 bg-transparent">
            <CardHeader>
              <CardTitle>Nightly review</CardTitle>
              <CardDescription>Runs at 02:00 on main</CardDescription>
              <CardAction><Chip variant="status" tone="green">Passed</Chip></CardAction>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">Last run passed in 4m 12s.</CardContent>
            <CardFooter className="gap-2">
              <Button size="sm">Run now</Button>
              <Button size="sm" variant="secondary">Edit</Button>
            </CardFooter>
          </Card>
        </Tile>
      </LazyMount>

      <LazyMount minHeight={110}>
        <Tile name="Chip" href="/components/chip">
          <div className="flex flex-wrap gap-2">
            {[["all", "All", 24], ["mine", "Mine", 6], ["review", "Review", 3]].map(([k, l, n]) => (
              <Chip key={k as string} variant="filter" selected={sel === k} count={n as number} onClick={() => setSel(k as string)}>{l}</Chip>
            ))}
            <Chip variant="status" tone="amber">Waiting</Chip>
            <Chip variant="status" tone="red">Error</Chip>
            <Chip variant="model">claude-sonnet</Chip>
          </div>
        </Tile>
      </LazyMount>

      <LazyMount minHeight={200}>
        <Tile name="Logo" href="/components/logo">
          <div className="flex flex-col items-start gap-5 py-2">
            <Brand size="large" />
          </div>
        </Tile>
      </LazyMount>

      <LazyMount minHeight={190}>
        <Tile name="Tabs · Switch · Select" href="/components/tabs">
          <div className="flex flex-col gap-4">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList>
                <TabsTrigger value="a">Overview</TabsTrigger>
                <TabsTrigger value="b">Usage</TabsTrigger>
                <TabsTrigger value="c">Log</TabsTrigger>
              </TabsList>
            </Tabs>
            <label className="flex items-center justify-between text-sm">
              Notifications {on ? "on" : "off"}
              <Switch checked={on} onCheckedChange={setOn} />
            </label>
            <Select defaultValue="auto">
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">Auto</SelectItem>
                <SelectItem value="ask">Ask first</SelectItem>
                <SelectItem value="plan">Plan only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Tile>
      </LazyMount>

      <LazyMount minHeight={130}>
        <Tile name="Dialog" href="/components/dialog">
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-muted-foreground">A modal on dark glass. Try it.</p>
            <Dialog>
              <DialogTrigger asChild><Button variant="secondary">Open dialog</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete this chat?</DialogTitle>
                  <DialogDescription>This removes the history for everyone on the team.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="ghost">Cancel</Button>
                  <Button variant="destructive">Delete</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </Tile>
      </LazyMount>

      <LazyMount minHeight={170}>
        <Tile name="Input · Textarea" href="/components/input">
          <div className="flex flex-col gap-3">
            <div className="flex gap-2"><Input placeholder="Search agents…" /><KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup></div>
            <Textarea placeholder="Describe the task…" />
          </div>
        </Tile>
      </LazyMount>

      <LazyMount minHeight={150}>
        <Tile name="Dropdown · Tooltip" href="/components/dropdown-menu">
          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="secondary">Actions <ChevronDown /></Button></DropdownMenuTrigger>
              <DropdownMenuContent className="w-52">
                <DropdownMenuLabel>Chat</DropdownMenuLabel>
                <DropdownMenuItem>Rename <DropdownMenuShortcut>F2</DropdownMenuShortcut></DropdownMenuItem>
                <DropdownMenuItem>Pin</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive"><Trash2 /> Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild><Button variant="secondary" size="icon" aria-label="Notifications"><Bell /></Button></TooltipTrigger>
              <TooltipContent>Notifications</TooltipContent>
            </Tooltip>
            <Badge variant="secondary">3 new</Badge>
          </div>
        </Tile>
      </LazyMount>

      <LazyMount minHeight={230}>
        <Tile name="Scroll area · Separator" href="/components/scroll-area">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-tmx-title"><Search className="size-4 text-tmx-faint" /> Recent runs</div>
            <Separator />
            <ScrollArea className="mt-2 h-36">
              <div className="flex flex-col gap-1 pr-3 text-sm text-muted-foreground">
                {Array.from({ length: 14 }, (_, i) => (
                  <div key={i} className="flex justify-between rounded-md px-2 py-1.5 hover:bg-white/6"><span>Run #{140 - i}</span><span className="text-tmx-green">passed</span></div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </Tile>
      </LazyMount>
    </div>
  )
}
