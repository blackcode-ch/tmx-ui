"use client"

import * as React from "react"
import { Bell, ChevronDown, Mic, Paperclip, Plus, Search, Settings, Trash2 } from "lucide-react"

import { AgentAvatar } from "@/registry/tmx/ui/agent-avatar"
import { Badge } from "@/registry/tmx/ui/badge"
import { Button } from "@/registry/tmx/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/tmx/ui/card"
import { Chip } from "@/registry/tmx/ui/chip"
import { Composer } from "@/registry/tmx/ui/composer"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/tmx/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/registry/tmx/ui/dropdown-menu"
import { GlassWindow } from "@/registry/tmx/ui/glass-window"
import { Input } from "@/registry/tmx/ui/input"
import { Kbd, KbdGroup } from "@/registry/tmx/ui/kbd"
import { ScrollArea } from "@/registry/tmx/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/tmx/ui/select"
import { Separator } from "@/registry/tmx/ui/separator"
import { Switch } from "@/registry/tmx/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/tmx/ui/tabs"
import { Textarea } from "@/registry/tmx/ui/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/tmx/ui/tooltip"
import { CodeBlock } from "@/components/site/code-block"

export type Demo = { title: string; code: string; node: React.ReactNode; wide?: boolean }

function ComposerDemo() {
  const [sent, setSent] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {sent.length > 0 && <p className="px-1 text-xs text-tmx-muted">Sent: {sent.join(" · ")}</p>}
      <Composer
        placeholder="Ask the team anything…"
        onSubmit={(t) => setSent((s) => [...s.slice(-2), t])}
        tools={
          <>
            <Button variant="ghost" size="icon-sm" aria-label="Attach"><Paperclip className="size-4" /></Button>
            <Button variant="ghost" size="icon-sm" aria-label="Voice"><Mic className="size-4" /></Button>
          </>
        }
        modelSlot={<Chip variant="model" className="mr-2">claude-sonnet · 42% ctx</Chip>}
      />
    </div>
  )
}

function SwitchDemo() {
  const [on, setOn] = React.useState(true)
  return (
    <label className="flex items-center gap-3 text-sm">
      <Switch checked={on} onCheckedChange={setOn} />
      Notifications {on ? "on" : "off"}
    </label>
  )
}

function FilterChips() {
  const [sel, setSel] = React.useState("all")
  return (
    <div className="flex gap-2">
      {[["all", "All", 24], ["mine", "Mine", 6], ["review", "Needs review", 3]].map(([k, l, n]) => (
        <Chip key={k as string} variant="filter" selected={sel === k} count={n} onClick={() => setSel(k as string)}>
          {l}
        </Chip>
      ))}
    </div>
  )
}

export const DEMOS: Record<string, Demo[]> = {
  button: [
    {
      title: "Variants",
      code: `<Button>Send</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="accent">Accent</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Delete</Button>
<Button variant="link">Link</Button>`,
      node: (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button>Send</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="accent">Accent</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button variant="link">Link</Button>
        </div>
      ),
    },
    {
      title: "Sizes and icons",
      code: `<Button size="xs">Extra small</Button>
<Button size="sm">Small</Button>
<Button>Default</Button>
<Button size="lg">Large</Button>
<Button variant="secondary" size="icon" aria-label="Add"><Plus /></Button>
<Button variant="secondary"><Settings /> Settings</Button>`,
      node: (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button size="xs">Extra small</Button>
          <Button size="sm">Small</Button>
          <Button>Default</Button>
          <Button size="lg">Large</Button>
          <Button variant="secondary" size="icon" aria-label="Add"><Plus /></Button>
          <Button variant="secondary"><Settings /> Settings</Button>
        </div>
      ),
    },
  ],
  input: [
    {
      title: "Default",
      code: `<Input placeholder="Search agents…" />
<Input disabled placeholder="Disabled" />
<Input aria-invalid placeholder="Invalid" />`,
      node: (
        <div className="flex w-full max-w-sm flex-col gap-3">
          <Input placeholder="Search agents…" />
          <Input disabled placeholder="Disabled" />
          <Input aria-invalid placeholder="Invalid" />
        </div>
      ),
    },
    {
      title: "With a button",
      code: `<div className="flex gap-2">
  <Input placeholder="Email" />
  <Button>Subscribe</Button>
</div>`,
      node: (
        <div className="flex w-full max-w-sm gap-2">
          <Input placeholder="Email" />
          <Button>Subscribe</Button>
        </div>
      ),
    },
  ],
  textarea: [
    {
      title: "Default",
      code: `<Textarea placeholder="Describe the task…" />`,
      node: <Textarea className="max-w-sm" placeholder="Describe the task…" />,
    },
  ],
  badge: [
    {
      title: "Variants",
      code: `<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="outline">Outline</Badge>
<Badge variant="destructive">Destructive</Badge>`,
      node: (
        <div className="flex flex-wrap gap-3">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
        </div>
      ),
    },
  ],
  card: [
    {
      title: "Default",
      code: `<Card className="w-80">
  <CardHeader>
    <CardTitle>Nightly review</CardTitle>
    <CardDescription>Runs at 02:00 on the main branch.</CardDescription>
    <CardAction><Badge variant="secondary">Active</Badge></CardAction>
  </CardHeader>
  <CardContent className="text-sm text-muted-foreground">
    Last run passed in 4m 12s.
  </CardContent>
  <CardFooter className="gap-2">
    <Button size="sm">Run now</Button>
    <Button size="sm" variant="ghost">Edit</Button>
  </CardFooter>
</Card>`,
      node: (
        <Card className="w-80">
          <CardHeader>
            <CardTitle>Nightly review</CardTitle>
            <CardDescription>Runs at 02:00 on the main branch.</CardDescription>
            <CardAction><Badge variant="secondary">Active</Badge></CardAction>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">Last run passed in 4m 12s.</CardContent>
          <CardFooter className="gap-2">
            <Button size="sm">Run now</Button>
            <Button size="sm" variant="ghost">Edit</Button>
          </CardFooter>
        </Card>
      ),
    },
  ],
  dialog: [
    {
      title: "Default",
      code: `<Dialog>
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
</Dialog>`,
      node: (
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
      ),
    },
  ],
  "dropdown-menu": [
    {
      title: "Default",
      code: `<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="secondary">Actions <ChevronDown /></Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent className="w-52">
    <DropdownMenuLabel>Chat</DropdownMenuLabel>
    <DropdownMenuItem>Rename <DropdownMenuShortcut>F2</DropdownMenuShortcut></DropdownMenuItem>
    <DropdownMenuItem>Pin</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive"><Trash2 /> Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
      node: (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">Actions <ChevronDown /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-52">
            <DropdownMenuLabel>Chat</DropdownMenuLabel>
            <DropdownMenuItem>Rename <DropdownMenuShortcut>F2</DropdownMenuShortcut></DropdownMenuItem>
            <DropdownMenuItem>Pin</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive"><Trash2 /> Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ],
  tabs: [
    {
      title: "Pill and line",
      code: `<Tabs defaultValue="chat">
  <TabsList>
    <TabsTrigger value="chat">Chat</TabsTrigger>
    <TabsTrigger value="files">Files</TabsTrigger>
    <TabsTrigger value="log">Log</TabsTrigger>
  </TabsList>
  <TabsContent value="chat">Conversation goes here.</TabsContent>
</Tabs>

<TabsList variant="line">…</TabsList>`,
      node: (
        <div className="flex flex-col gap-8">
          <Tabs defaultValue="chat">
            <TabsList>
              <TabsTrigger value="chat">Chat</TabsTrigger>
              <TabsTrigger value="files">Files</TabsTrigger>
              <TabsTrigger value="log">Log</TabsTrigger>
            </TabsList>
            <TabsContent value="chat" className="text-sm text-muted-foreground">Conversation goes here.</TabsContent>
            <TabsContent value="files" className="text-sm text-muted-foreground">Files go here.</TabsContent>
            <TabsContent value="log" className="text-sm text-muted-foreground">Log goes here.</TabsContent>
          </Tabs>
          <Tabs defaultValue="a">
            <TabsList variant="line">
              <TabsTrigger value="a">Overview</TabsTrigger>
              <TabsTrigger value="b">Usage</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      ),
    },
  ],
  tooltip: [
    {
      title: "Default",
      code: `<Tooltip>
  <TooltipTrigger asChild>
    <Button variant="secondary" size="icon" aria-label="Notifications"><Bell /></Button>
  </TooltipTrigger>
  <TooltipContent>Notifications</TooltipContent>
</Tooltip>`,
      node: (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="secondary" size="icon" aria-label="Notifications"><Bell /></Button>
          </TooltipTrigger>
          <TooltipContent>Notifications</TooltipContent>
        </Tooltip>
      ),
    },
  ],
  switch: [
    {
      title: "Default",
      code: `<label className="flex items-center gap-3 text-sm">
  <Switch defaultChecked />
  Notifications
</label>`,
      node: <SwitchDemo />,
    },
  ],
  select: [
    {
      title: "Default",
      code: `<Select defaultValue="auto">
  <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
  <SelectContent>
    <SelectItem value="auto">Auto</SelectItem>
    <SelectItem value="ask">Ask first</SelectItem>
    <SelectItem value="plan">Plan only</SelectItem>
  </SelectContent>
</Select>`,
      node: (
        <Select defaultValue="auto">
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="auto">Auto</SelectItem>
            <SelectItem value="ask">Ask first</SelectItem>
            <SelectItem value="plan">Plan only</SelectItem>
          </SelectContent>
        </Select>
      ),
    },
  ],
  "scroll-area": [
    {
      title: "Default",
      code: `<ScrollArea className="h-40 w-64 rounded-lg border">
  <div className="p-3 text-sm">…long content…</div>
</ScrollArea>`,
      node: (
        <ScrollArea className="h-40 w-64 rounded-lg border">
          <div className="flex flex-col gap-2 p-3 text-sm text-muted-foreground">
            {Array.from({ length: 14 }, (_, i) => (
              <div key={i}>Run #{140 - i} passed</div>
            ))}
          </div>
        </ScrollArea>
      ),
    },
  ],
  separator: [
    {
      title: "Horizontal and vertical",
      code: `<Separator />
<div className="flex h-5 items-center gap-3 text-sm">
  Docs <Separator orientation="vertical" /> Source
</div>`,
      node: (
        <div className="w-64 text-sm">
          <p className="mb-3 text-tmx-title">TMX UI</p>
          <Separator />
          <div className="mt-3 flex h-5 items-center gap-3 text-muted-foreground">
            Docs <Separator orientation="vertical" /> Source <Separator orientation="vertical" /> Changelog
          </div>
        </div>
      ),
    },
  ],
  kbd: [
    {
      title: "Default",
      code: `<KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup>
<Kbd>Esc</Kbd>`,
      node: (
        <div className="flex items-center gap-4">
          <KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup>
          <Kbd>Esc</Kbd>
        </div>
      ),
    },
  ],
  "glass-window": [
    {
      title: "Header, body and footer",
      code: `<GlassWindow
  title="Settings"
  subtitle="Workspace"
  actions={<Button variant="ghost" size="icon-sm" aria-label="Search"><Search /></Button>}
  footer={<><Button variant="ghost">Cancel</Button><Button>Save</Button></>}
>
  <p className="text-sm text-muted-foreground">Window content scrolls inside the glass.</p>
</GlassWindow>`,
      node: (
        <GlassWindow
          className="max-w-md"
          title="Settings"
          subtitle="Workspace"
          actions={<Button variant="ghost" size="icon-sm" aria-label="Search"><Search /></Button>}
          footer={<><Button variant="ghost">Cancel</Button><Button>Save</Button></>}
        >
          <p className="text-sm text-muted-foreground">Window content scrolls inside the glass.</p>
          <Input placeholder="Workspace name" />
          <div className="flex items-center justify-between text-sm"><span>Notifications</span><Switch defaultChecked /></div>
        </GlassWindow>
      ),
    },
    {
      title: "Bands, status and no padding",
      code: `<GlassWindow
  title="Agents"
  afterTitle={<Chip variant="status" tone="green">3 online</Chip>}
  bands={<div className="px-5 py-2.5"><Input placeholder="Filter…" /></div>}
  padding="none"
>
  …rows…
</GlassWindow>`,
      node: (
        <GlassWindow
          className="max-w-md"
          title="Agents"
          afterTitle={<Chip variant="status" tone="green">3 online</Chip>}
          bands={<div className="border-b border-tmx-divider px-5 py-2.5"><Input placeholder="Filter…" /></div>}
          padding="none"
        >
          {["Atlas", "Mira", "Juno"].map((n) => (
            <div key={n} className="flex items-center gap-3 border-b border-tmx-divider px-5 py-3 last:border-0">
              <AgentAvatar name={n} size={28} />
              <span className="text-sm text-tmx-title">{n}</span>
              <Chip className="ml-auto" variant="status" tone={n === "Juno" ? "amber" : "green"}>{n === "Juno" ? "Waiting" : "Working"}</Chip>
            </div>
          ))}
        </GlassWindow>
      ),
    },
  ],
  chip: [
    {
      title: "Variants",
      code: `<Chip>Default</Chip>
<Chip variant="status" tone="green">Done</Chip>
<Chip variant="status" tone="amber">Waiting</Chip>
<Chip variant="status" tone="red">Error</Chip>
<Chip variant="model">claude-sonnet</Chip>`,
      node: (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Chip>Default</Chip>
          <Chip variant="status" tone="accent">Working</Chip>
          <Chip variant="status" tone="green">Done</Chip>
          <Chip variant="status" tone="amber">Waiting</Chip>
          <Chip variant="status" tone="red">Error</Chip>
          <Chip variant="model">claude-sonnet</Chip>
        </div>
      ),
    },
    {
      title: "Filter chips with counts",
      code: `<Chip variant="filter" selected count={24} onClick={…}>All</Chip>
<Chip variant="filter" count={6} onClick={…}>Mine</Chip>`,
      node: <FilterChips />,
    },
  ],
  composer: [
    {
      title: "With tools and a model chip",
      code: `<Composer
  placeholder="Ask the team anything…"
  onSubmit={(text) => send(text)}
  tools={<Button variant="ghost" size="icon-sm" aria-label="Attach"><Paperclip /></Button>}
  modelSlot={<Chip variant="model">claude-sonnet · 42% ctx</Chip>}
/>`,
      node: <ComposerDemo />,
      wide: true,
    },
    {
      title: "Busy",
      code: `<Composer busy onStop={() => stop()} value="Refactor the sidebar…" />`,
      node: <Composer className="w-full max-w-xl" busy value="Refactor the sidebar…" onValueChange={() => {}} hint="Agent is working…" />,
      wide: true,
    },
  ],
  "agent-avatar": [
    {
      title: "Seeded by name, default accent",
      code: `<AgentAvatar name="Atlas" />
<AgentAvatar name="Mira" />
<AgentAvatar name="Juno" />`,
      node: (
        <div className="flex items-center gap-4">
          {["Atlas", "Mira", "Juno", "Kestrel", "Odin"].map((n) => (
            <AgentAvatar key={n} name={n} size={44} />
          ))}
        </div>
      ),
    },
    {
      title: "Colour and size",
      code: `<AgentAvatar name="Atlas" color="#A78BFA" size={56} />
<AgentAvatar name="Atlas" color="#34D399" size={32} />`,
      node: (
        <div className="flex items-center gap-4">
          <AgentAvatar name="Atlas" color="#A78BFA" size={56} />
          <AgentAvatar name="Atlas" color="#34D399" size={40} />
          <AgentAvatar name="Atlas" color="#F5B544" size={32} />
          <AgentAvatar name="Atlas" size={24} />
        </div>
      ),
    },
  ],
}

export function DemoList({ slug }: { slug: string }) {
  const demos = DEMOS[slug] ?? []
  return (
    <div className="flex flex-col gap-10">
      {demos.map((d, i) => (
        <section key={i} className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-tmx-title">{d.title}</h3>
          <div className="tmx-backdrop flex min-h-[220px] items-center justify-center rounded-2xl border border-white/10 p-8">
            {d.node}
          </div>
          <CodeBlock code={d.code} />
        </section>
      ))}
    </div>
  )
}

export function Gallery() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <GlassWindow
        title="Atlas"
        subtitle="Reviewing PR #482"
        leading={<AgentAvatar name="Atlas" size={28} />}
        afterTitle={<Chip variant="status" tone="accent">Working</Chip>}
        actions={<Button variant="ghost" size="icon-sm" aria-label="Settings"><Settings /></Button>}
      >
        <p className="text-sm text-muted-foreground">Found 2 flaky tests in the sidebar suite. Fixing the first now.</p>
        <div className="min-h-24 flex-1" />
        <Composer placeholder="Reply to Atlas…" hint={null} modelSlot={<Chip variant="model" className="mr-2">sonnet</Chip>} />
      </GlassWindow>
      <div className="flex flex-col gap-5">
        <Card>
          <CardHeader>
            <CardTitle>Nightly review</CardTitle>
            <CardDescription>Runs at 02:00 on main</CardDescription>
            <CardAction><Chip variant="status" tone="green">Passed</Chip></CardAction>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Chip variant="filter" selected count={24}>All</Chip>
            <Chip variant="filter" count={6}>Mine</Chip>
            <Chip variant="model">claude-sonnet</Chip>
          </CardContent>
          <CardFooter className="gap-2">
            <Button size="sm">Run now</Button>
            <Button size="sm" variant="secondary">Edit</Button>
            <Button size="sm" variant="accent">Accent</Button>
          </CardFooter>
        </Card>
        <Card>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between text-sm"><span>Notifications</span><Switch defaultChecked /></div>
            <Separator />
            <Tabs defaultValue="a">
              <TabsList>
                <TabsTrigger value="a">Overview</TabsTrigger>
                <TabsTrigger value="b">Usage</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="flex items-center gap-2">
              <Input placeholder="Search…" />
              <KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
