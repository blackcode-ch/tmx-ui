// Single source of truth for the TMX theme.
// Writes (1) the `theme` registry item into registry.json and (2) app/tmx-theme.css for the showcase,
// so what the docs site shows is exactly what `npx shadcn add @tmx/theme` installs.
import { readFileSync, writeFileSync } from "node:fs";

// Ported from tmx-go-redesign: ui/src/components/tmx/kit/tokens.css + ui/src/index.css (:root --tmx-*, .tmx-scope).
// The library is dark-glass only, so :root and .dark carry the same values.
const accent = "#38BDF8"; // default accent. Change ONE variable (--tmx-accent) to re-theme.

const tmx = {
  "tmx-accent": accent,
  "tmx-accent-ink": "#06101C",
  "tmx-accent-soft": "color-mix(in srgb, var(--tmx-accent) 15%, transparent)",
  "tmx-accent-line": "color-mix(in srgb, var(--tmx-accent) 35%, transparent)",
  "tmx-accent-text": "color-mix(in srgb, var(--tmx-accent) 55%, white)",
  "tmx-ink": "#07070A",
  "tmx-fg": "#EEF1FB",
  "tmx-title": "#F4F4F5",
  "tmx-muted": "rgb(238 241 251 / 0.6)",
  "tmx-faint": "rgb(238 241 251 / 0.45)",
  "tmx-amber": "#F5B544",
  "tmx-green": "#34D399",
  "tmx-red": "#F87171",
  "tmx-violet": "#A78BFA",
  "tmx-idle": "#8A8A90",
  "tmx-stroke": "rgb(255 255 255 / 0.12)",
  "tmx-divider": "rgb(255 255 255 / 0.08)",
  // glass: fill #101422AD -> #080A14C4, stroke #FFFFFF1F, blur 10, radius 20
  "tmx-glass-fill": "linear-gradient(180deg, #101422ad, #080a14c4)",
  "tmx-glass-stroke": "#ffffff1f",
  "tmx-glass-blur": "10px",
  "tmx-glass-radius": "20px",
  "tmx-glass-shadow": "inset 0 0 0 1px var(--tmx-glass-stroke), inset 0 4px 10px #ffffff1a, 0 12px 40px #00000073",
  "tmx-pop-fill": "rgb(16 20 34 / 0.95)",
  "tmx-tooltip": "rgb(5 7 15 / 0.95)",
  "tmx-grad-cta": "linear-gradient(180deg, rgb(255 255 255 / 0.92), rgb(190 215 240 / 0.78))",
  "tmx-ease": "cubic-bezier(0.2, 0.7, 0.2, 1)",
  "tmx-dur": "200ms",
};

const shadcn = {
  radius: "0.625rem",
  background: "#07070A",
  foreground: "#EEF1FB",
  card: "rgb(255 255 255 / 0.045)",
  "card-foreground": "#F4F4F5",
  popover: "rgb(16 20 34 / 0.95)",
  "popover-foreground": "#EEF1FB",
  primary: "#F4F4F5",
  "primary-foreground": "#0B1220",
  secondary: "rgb(255 255 255 / 0.07)",
  "secondary-foreground": "#F4F4F5",
  muted: "rgb(255 255 255 / 0.06)",
  "muted-foreground": "rgb(238 241 251 / 0.6)",
  accent: "rgb(255 255 255 / 0.09)",
  "accent-foreground": "#F4F4F5",
  destructive: "#F87171",
  border: "rgb(255 255 255 / 0.1)",
  input: "rgb(255 255 255 / 0.14)",
  ring: "color-mix(in srgb, var(--tmx-accent) 60%, transparent)",
  "chart-1": "var(--tmx-accent)",
  "chart-2": "rgb(238 241 251 / 0.8)",
  "chart-3": "rgb(238 241 251 / 0.55)",
  "chart-4": "rgb(238 241 251 / 0.35)",
  "chart-5": "rgb(238 241 251 / 0.2)",
  sidebar: "rgb(255 255 255 / 0.03)",
  "sidebar-foreground": "rgb(238 241 251 / 0.78)",
  "sidebar-primary": "var(--tmx-accent)",
  "sidebar-primary-foreground": "#06101C",
  "sidebar-accent": "rgb(255 255 255 / 0.1)",
  "sidebar-accent-foreground": "#F4F4F5",
  "sidebar-border": "rgb(255 255 255 / 0.08)",
  "sidebar-ring": "var(--tmx-accent)",
};

const vars = { ...shadcn, ...tmx };

const theme = {
  "font-sans": '"Inter Variable", "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  "font-mono": 'ui-monospace, "SF Mono", Consolas, Menlo, monospace',
  "color-tmx-accent": "var(--tmx-accent)",
  "color-tmx-accent-ink": "var(--tmx-accent-ink)",
  "color-tmx-accent-soft": "var(--tmx-accent-soft)",
  "color-tmx-accent-line": "var(--tmx-accent-line)",
  "color-tmx-accent-text": "var(--tmx-accent-text)",
  "color-tmx-ink": "var(--tmx-ink)",
  "color-tmx-fg": "var(--tmx-fg)",
  "color-tmx-title": "var(--tmx-title)",
  "color-tmx-muted": "var(--tmx-muted)",
  "color-tmx-faint": "var(--tmx-faint)",
  "color-tmx-amber": "var(--tmx-amber)",
  "color-tmx-green": "var(--tmx-green)",
  "color-tmx-red": "var(--tmx-red)",
  "color-tmx-violet": "var(--tmx-violet)",
  "color-tmx-stroke": "var(--tmx-stroke)",
  "color-tmx-divider": "var(--tmx-divider)",
  "radius-tmx-window": "var(--tmx-glass-radius)",
  "text-2xs": "0.6875rem",
};

const css = {
  "@import \"@fontsource-variable/inter\"": {},
  "@layer base": {
    html: { "color-scheme": "dark" },
    body: {
      "background-color": "var(--background)",
      color: "var(--foreground)",
      "font-family": "var(--font-sans)",
      "-webkit-font-smoothing": "antialiased",
    },
    "::selection": { background: "var(--tmx-accent-soft)" },
  },
  "@utility tmx-glass": {
    background: "var(--tmx-glass-fill)",
    "box-shadow": "var(--tmx-glass-shadow)",
    "-webkit-backdrop-filter": "blur(var(--tmx-glass-blur))",
    "backdrop-filter": "blur(var(--tmx-glass-blur))",
    "border-radius": "var(--tmx-glass-radius)",
  },
  "@utility tmx-backdrop": {
    "background-color": "var(--tmx-ink)",
    "background-image":
      "radial-gradient(ellipse 70% 55% at 15% 0%, color-mix(in srgb, var(--tmx-accent) 30%, transparent), transparent 70%), radial-gradient(ellipse 60% 55% at 95% 100%, rgb(167 139 250 / 0.20), transparent 70%)",
  },
  "@keyframes tmx-pop": {
    from: { opacity: "0", transform: "scale(0.96)" },
    to: { opacity: "1", transform: "none" },
  },
  "@keyframes tmx-rise": {
    from: { opacity: "0", transform: "translateY(8px) scale(0.98)" },
    to: { opacity: "1", transform: "none" },
  },
};

// ---- 1. registry.json: replace/insert the `theme` item ----
const reg = JSON.parse(readFileSync("registry.json", "utf8"));
const item = {
  name: "theme",
  type: "registry:theme",
  title: "TMX Theme",
  description:
    "The TMX dark-glass theme: maps shadcn's CSS variables to TMX colours, adds --tmx-* glass tokens, Inter, and a one-variable accent (--tmx-accent).",
  dependencies: ["@fontsource-variable/inter"],
  cssVars: { theme, light: vars, dark: vars },
  css,
  docs: "Set --tmx-accent on :root (or any wrapper) to change the accent. Use the .tmx-backdrop utility on your page background and .tmx-glass on glass surfaces.",
};
const i = reg.items.findIndex((x) => x.name === "theme");
if (i >= 0) reg.items[i] = item;
else reg.items.unshift(item);
writeFileSync("registry.json", JSON.stringify(reg, null, 2) + "\n");

// ---- 2. app/tmx-theme.css: the same tokens for the showcase ----
const decl = (o) => Object.entries(o).map(([k, v]) => `  --${k}: ${v};`).join("\n");
const rule = (sel, o) =>
  `${sel} {\n${Object.entries(o)
    .map(([k, v]) => (typeof v === "object" ? rule("  " + k, v).replace(/^/gm, "  ").replace(/^ {4}/, "  ") : `  ${k}: ${v};`))
    .join("\n")}\n}`;
let out = `/* GENERATED by scripts/sync-theme.mjs. Do not edit: change the script. */\n`;
out += `:root,\n.dark {\n${decl(vars)}\n}\n\n@theme inline {\n${decl(theme)}\n}\n\n`;
for (const [k, v] of Object.entries(css)) {
  if (k.startsWith("@import")) continue;
  if (k === "@layer base") {
    out += `@layer base {\n${Object.entries(v).map(([s, o]) => rule("  " + s, o)).join("\n")}\n}\n\n`;
  } else out += rule(k, v) + "\n\n";
}
writeFileSync("app/tmx-theme.css", out);
console.log("theme synced:", Object.keys(vars).length, "vars");
