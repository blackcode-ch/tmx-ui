# TMX UI

Dark-glass React components for TMX apps, distributed as a [shadcn registry](https://ui.shadcn.com/docs/registry)
under the namespace `@tmx`. You copy the code into your app (you own it), like any shadcn component.

- Look: dark glass (fill `#101422AD` to `#080A14C4`, stroke `#FFFFFF1F`, blur 10, radius 20), Inter, lucide,
  monochrome. Colour only carries meaning. One accent (`--tmx-accent`, default `#38BDF8`), user-pickable.
- Stack: React 19, Tailwind 4, Radix (`radix-ui`), shadcn conventions.
- Status: first batch, 18 parts + theme. Repo: <https://github.com/blackcode-ch/tmx-ui>. Live: <https://tmx-ui.vercel.app>.

## Install

In a project that already ran `npx shadcn@latest init` (Tailwind 4):

1. Add the registry to `components.json`:
   ```json
   { "registries": { "@tmx": "https://tmx-ui.vercel.app/r/{name}.json" } }
   ```
   Local: `http://localhost:3000/r/{name}.json` (run `pnpm dev` or `pnpm start` here).
2. Install the theme and parts:
   ```bash
   npx shadcn@latest add @tmx/theme @tmx/button @tmx/glass-window
   ```
3. Put `class="dark"` on `<html>` and `tmx-backdrop` on your page background.
4. Accent: `:root { --tmx-accent: #A78BFA; }`.

Parts: `theme button input textarea badge card dialog dropdown-menu tabs tooltip switch select scroll-area
separator kbd glass-window chip composer agent-avatar`. Every part depends on `@tmx/theme`.

AI agents: see [`skills/tmx-ui/SKILL.md`](skills/tmx-ui/SKILL.md). MCP: `npx shadcn@latest mcp init --client claude`.

## Backgrounds and logo

```bash
npx shadcn@latest add @tmx/background            # <TmxBackground look="horizon" /> and all eight looks
npx shadcn@latest add @tmx/background-horizon    # one look: also pinch, ember, eclipse, meadow, sakura, matrix, black-hole
npx shadcn@latest add @tmx/logo                  # <Logo /> and <Brand />
```

Props: `look`, `accent`, `intensity`, `paused`, `maxFps` (default 30), `dpr`, `interactive`. Pauses in hidden tabs and off screen; one still frame under reduced motion.

## Develop

```bash
pnpm install
pnpm dev            # showcase at http://localhost:3000
pnpm registry:build # sync theme -> shadcn build -> public/r/*.json
```

Layout:

```
registry.json                 registry index (name: tmx). The `theme` item is generated, do not hand-edit it.
registry/tmx/ui/*.tsx         the parts (import siblings as @/registry/tmx/ui/<name>)
scripts/sync-theme.mjs        single source of truth for tokens: writes the theme item + app/tmx-theme.css
scripts/gen-items.py          writes the part items in registry.json
app/, components/site/        the showcase site (Next.js)
public/r/                     built registry JSON (committed, served as static files)
skills/tmx-ui/SKILL.md        AI skill
```

## Add a component

1. Create `registry/tmx/ui/<name>.tsx`. Props only, no app hooks or store. Use shadcn tokens (`bg-card`,
   `text-muted-foreground`) and `tmx-*` utilities; never hardcode colours. Import siblings with
   `@/registry/tmx/ui/<other>`.
2. Add it to the list in `scripts/gen-items.py` (name, title, description, npm `dependencies`,
   `registryDependencies` such as `button`). Pin versions that matter (`pkg@^x.y.z`).
3. Add demos in `components/site/demos.tsx` (`DEMOS["<name>"]`, each with a code string). If it is a TMX part
   (not a shadcn base) add its name to `TMX_PARTS` in `lib/docs.ts`.
4. `python scripts/gen-items.py && pnpm registry:build`, then `pnpm build`.
5. Prove it: add it to a scratch Vite app from the local registry and look at the result.

Changing a token: edit `scripts/sync-theme.mjs` only, then `pnpm registry:build`.

## Deploy (Vercel)

Not done yet. When ready:

1. Push this repo to `blackcode-ch/tmx-ui`.
2. Import it in Vercel (framework: Next.js; build command `pnpm build`; `public/r/*.json` is committed so
   nothing else is needed, or use `pnpm registry:build && pnpm build`).
3. Set `NEXT_PUBLIC_BASE_URL` to the deployment URL (used on the site for the `components.json` snippet) and
   update `homepage` in `registry.json`.
4. The registry is then at `https://<deployment>/r/{name}.json`. To make `@tmx` work without manual setup,
   submit the namespace to the [registry index](https://ui.shadcn.com/docs/registry/registry-index).

## Licences

See [NOTICE.md](NOTICE.md). Avatars: DiceBear Notionists by Zoish, CC0 1.0. Scaffolded from
shadcn-ui/registry-template.
