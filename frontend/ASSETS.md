Originals go in `wallpapers/<category>/` (not `public/`, so they never ship with the site):
`wallpapers/landscapes/` and `wallpapers/minimalist/` for now.

- A pair: `{name}-light.webp` + `{name}-dark.webp`. A single image for both modes: `{name}.webp`.
- `{name}` is lowercase kebab-case and describes the image; it becomes the id and the display name
  (`rolling-hills` → "Rolling Hills"). JPEG, PNG, WebP, AVIF or TIFF, ideally 3840×2160 or larger.
- Then run `npm run wallpapers`: it makes the sizes, uploads them to R2 (`img.harashish.in`) and updates
  `src/os/wallpapers/wallpapers.json`. Commit the originals and the JSON. Unchanged images are skipped.
- A new category also needs adding to `CATEGORIES` in `scripts/wallpapers.mjs` and
  `WALLPAPER_CATEGORIES` in `src/os/wallpapers/wallpapers.ts`.

| Wallpaper | Category | Size now |
|---|---|---|
| Sandstone (default) | landscapes | 3840×2160 |
| Rolling Hills | minimalist | 2000×1116 |
| Arcs | minimalist | 2000×1116 |
| Peaks | minimalist | 2000×1116 |

Keep the top 24 px and the bottom ~90 px calm (no busy detail): the transparent menu bar and the
glass Dock sit there and need contrast.

## 3. App icons

**Phase 1 icons are drawn in code** (`src/os/icons/appArt.tsx`): one shared palette, a vertical
gradient tile per app and a layered symbol on top, so no image files are needed. A finished PNG can
still replace any of them: add it below and set `icon: "/os/icons/<app-id>.png"` on the app in
`src/os/registry.ts`. Without that line nothing is requested, so missing files cause no 404s.

**Spec (all app icons):** 1024×1024 PNG with transparency, sRGB or Display P3. Draw the icon as an
**824×824 rounded square ("squircle") centred on the 1024 canvas** (Apple's macOS icon template),
with transparent corners. **No drop shadow** (foliOS adds it). Optional dark-mode variant:
`<app-id>-dark.png`, same spec.

### Phase 1: needed now

| App | Path |
|---|---|
| Apps (launcher) | `public/os/icons/apps.png` |
| About Ashu | `public/os/icons/about.png` |
| Projects | `public/os/icons/projects.png` |
| Experience | `public/os/icons/experience.png` |
| Skills | `public/os/icons/skills.png` |
| Resume | `public/os/icons/resume.png` |
| Contact | `public/os/icons/contact.png` |
| Settings | `public/os/icons/settings.png` |

### Phase 2 and 3: coming apps

| App | Path |
|---|---|
| Sherdil (chat app) | `public/os/icons/sherdil.png` |
| Terminal | `public/os/icons/terminal.png` |
| Music | `public/os/icons/music.png` |
| Photos | `public/os/icons/photos.png` |
| Video Reel | `public/os/icons/reel.png` |
| Chess | `public/os/icons/chess.png` |
| Notes (welcome note) | `public/os/icons/notes.png` |
| Trash, empty | `public/os/icons/trash.png` |
| Trash, full | `public/os/icons/trash-full.png` |

## 4. File and folder icons (inside apps)

512×512 PNG, transparent, no shadow. Shown in Projects, Resume and future file-browser views.

| Icon | Path |
|---|---|
| Folder | `public/os/files/folder.png` |
| PDF document | `public/os/files/pdf.png` |
| Text document | `public/os/files/text.png` |
| Image file | `public/os/files/image.png` |
| Video file | `public/os/files/video.png` |
| Link / bookmark | `public/os/files/link.png` |

## 5. Menu bar status icons (optional)

foliOS draws simple versions of these already (`src/os/components/menubar/StatusIcons.tsx`). To use your
own: monochrome SVG, 16×16 viewBox, single colour, at `public/os/menubar/<name>.svg`.

`search.svg` · `control-center.svg` · `wifi.svg` · `battery.svg` · `sherdil.svg`

## 6. Content

| Asset | Path | Format |
|---|---|---|
| Resume | `resume/resume.pdf`, then `npm run resume` (uploads to R2) | PDF |
| Profile photo | `public/os/content/profile.jpg` | JPG, ≥ 1024×1024, square |
| Project screenshots (optional) | `public/os/content/projects/<project-id>.webp` | WebP, 1600×1000, one per project (`bre`, `brem`, `upp`, `esi`, `ai-gateway`, `admin-portal`) |
| Photos | `public/os/content/photos/*.webp` | WebP, long edge 2000 px (Bhangra, volleyball, cricket, GDSC) |
| Video reel | links | YouTube URLs |
| Music | links | Spotify track or playlist URLs |

## 7. Sherdil

| Asset | Status |
|---|---|
| Resting, thinking, answering sprite sheets | ✅ in `public/mascot/` |
| "Presenting / pointing" clip (for tours and when he opens things) | needed for Phase 2 |
| "Excited" clip (tour finished) | needed for Phase 2 |

## 8. Sounds (optional, original or royalty-free only)

MP3 or OGG, ≤ 50 KB each, at `public/os/sounds/`: `startup`, `notification`, `trash-empty`, `error`.
