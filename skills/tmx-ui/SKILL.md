---
name: tmx-ui
description: "Use when building UI with the TMX UI library. Install only @tmx parts via the shadcn registry; never hand-roll lookalikes."
---

# TMX UI

TMX UI is a dark-glass component library shipped as a shadcn registry (namespace `@tmx`). Parts are copied
into the app with the shadcn CLI, so you own the code. Look: Inter + lucide, monochrome, colour only for
meaning, one accent (`--tmx-accent`, default `#38BDF8`).

## Rule

Use only `@tmx` parts. Never hand-roll a lookalike (a button, chip, window, avatar, composer...). If the part
you need is not in the list below, say so and ask; do not improvise it.

## Set up

1. App has shadcn (`npx shadcn@latest init`, Tailwind 4).
2. `components.json`:
   ```json
   { "registries": { "@tmx": "https://tmx-ui.vercel.app/r/{name}.json" } }
   ```
   Local dev: `http://localhost:3000/r/{name}.json`.
3. `npx shadcn@latest add @tmx/theme` (every part pulls it in). Put `class="dark"` on `<html>` and
   `tmx-backdrop` on the page background.
4. Optional MCP so the agent can browse and install: `npx shadcn@latest mcp init --client claude`
   (writes `{"mcpServers":{"shadcn":{"command":"npx","args":["shadcn@latest","mcp"]}}}`).
   Then ask for items as `@tmx/<name>`.

## Parts (`npx shadcn@latest add @tmx/<name>`)

- `theme`: CSS variables + `tmx-glass` / `tmx-backdrop` utilities.
- `background` / `background-<look>`: animated WebGL backdrop (looks: horizon, pinch, ember, eclipse, meadow, sakura, matrix, black-hole). Fill a positioned parent; use `className="fixed inset-0 -z-10"` plus a dark scrim behind text.
- `logo`: `Logo` (TMX mark, currentColor) and `Brand` (mark + name).
- `button`: variants default (CTA), secondary, accent, ghost, destructive, link; sizes xs..lg, icon*.
- `input`, `textarea`, `select`, `switch`: form controls; focus ring follows the accent.
- `badge`: small count/label pill.
- `card`: Card / CardHeader / CardTitle / CardDescription / CardAction / CardContent / CardFooter.
- `dialog`, `dropdown-menu`, `tooltip`: overlays on blurred glass. Wrap the app in `TooltipProvider`.
- `tabs`: pill list, or `variant="line"`.
- `scroll-area`, `separator`, `kbd` (`Kbd`, `KbdGroup`).
- `glass-window`: the floating window. Props: title, subtitle, leading, afterTitle, actions, bands, footer, padding.
- `chip`: variant default | status (`tone` dot) | model (mono) | filter (`selected`, `count`).
- `composer`: message box. Props: onSubmit(text), tools, modelSlot, busy/onStop, hint, top.
- `agent-avatar`: `<AgentAvatar name="Atlas" size={32} color?>`; same name, same face; circle follows the accent.

## Theming

Change the accent anywhere with one variable: `:root { --tmx-accent: #A78BFA; }`. Everything derived
(ring, switch, filter chip, avatar circle, accent button) follows. Use colour only for meaning:
green done, amber waiting, red error, accent working/selected.
Use `bg-tmx-*` / `text-tmx-*` utilities and shadcn tokens (`bg-card`, `text-muted-foreground`, `border`).
Do not hardcode hex values in app code.

## Not available yet

Sidebar, slash menu, message bubbles / conversation parts, lists, onboarding parts, toasts, command palette.
Say so; do not fake them.
