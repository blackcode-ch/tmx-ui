"""Rewrites the part items of registry.json (theme is owned by sync-theme.mjs)."""
import json
RADIX = "radix-ui"
CVA = "class-variance-authority"
P = [
 ("button","Button","TMX button: CTA gradient, glass outline, accent, ghost, destructive, link; sizes xs-lg and icon.",[RADIX,CVA],[]),
 ("input","Input","Single-line text field with the TMX focus ring.",[],[]),
 ("textarea","Textarea","Multi-line text field that grows with its content.",[],[]),
 ("badge","Badge","Small pill for counts and labels.",[RADIX,CVA],[]),
 ("card","Card","Translucent card with header, content and footer parts.",[],[]),
 ("dialog","Dialog","Modal dialog on a dark glass panel.",[RADIX,"lucide-react"],["button"]),
 ("dropdown-menu","Dropdown Menu","Menu on a blurred popover surface.",[RADIX,"lucide-react"],[]),
 ("tabs","Tabs","Tabs with a pill (default) or underline (line) list.",[RADIX,CVA],[]),
 ("tooltip","Tooltip","Dark tooltip with a delay.",[RADIX],[]),
 ("switch","Switch","Toggle that follows the accent colour.",[RADIX],[]),
 ("select","Select","Select menu on a blurred popover surface.",[RADIX,"lucide-react"],[]),
 ("scroll-area","Scroll Area","Custom scroll container.",[RADIX],[]),
 ("separator","Separator","Hairline divider.",[RADIX],[]),
 ("kbd","Kbd","Keyboard key hint.",[],[]),
 ("glass-window","Glass Window","The TMX floating window: glass frame with header, bands, scrolling body and footer.",[],[]),
 ("chip","Chip","Compact label: default, status (coloured dot), model (mono) and filter chips.",[CVA],[]),
 ("composer","Composer","Message box: auto-growing field, tools, a slot for a model/usage chip, and Send.",["lucide-react"],[]),
 ("agent-avatar","Agent Avatar","Deterministic DiceBear notionists face on a solid circle that follows the accent.",["@dicebear/core@^9.4.2","@dicebear/collection@^9.4.2"],[]),
]
reg = json.load(open("registry.json"))
theme = [i for i in reg["items"] if i["name"] == "theme"]
keep = [i for i in reg["items"] if i["name"].startswith("background") or i["name"]=="logo"]  # owned by hand, not generated here
items = []
for n,t,d,deps,rd in P:
    it = {"name":n,"type":"registry:ui","title":t,"description":d}
    if deps: it["dependencies"]=deps
    it["registryDependencies"]=["@tmx/theme"]+[f"@tmx/{x}" for x in rd]
    it["files"]=[{"path":f"registry/tmx/ui/{n}.tsx","type":"registry:ui"}]
    items.append(it)
reg = {"$schema":"https://ui.shadcn.com/schema/registry.json","name":"tmx","homepage":"https://tmx-ui.vercel.app","items":theme+items+keep}
json.dump(reg,open("registry.json","w"),indent=2); open("registry.json","a").write("\n")
