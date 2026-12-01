# foliOS assets

Every visual asset foliOS uses, where it goes, and its format. Drop a file at the listed path and it
appears automatically; until then each slot shows a built-in fallback (tinted tile, ✦ mark, gradient).

> **Licensing:** Apple's own icons, wallpapers, logo, SF fonts and system sounds are Apple's property.
> Use original artwork or icons you have a licence for, designed *in the style of* macOS.

## 1. Brand

| Asset | Path | Format | Notes |
|---|---|---|---|
| Menu bar logo | `public/os/brand/folios-logo.svg` | SVG, single colour, square viewBox (16×16 grid) | Sits where macOS shows its logo. Solid shape, no gradients; shown at 15 px |
| Favicon | `src/app/icon.svg` (or `icon.png` 512×512) | SVG or PNG | Browser tab icon (Next.js picks it up automatically) |
| Apple touch icon | `src/app/apple-icon.png` | PNG 180×180 | iPhone home-screen bookmark |
| Social preview | `src/app/opengraph-image.png` | PNG 1200×630 | Link previews (LinkedIn, WhatsApp, Slack) |

## 2. Wallpapers

| Asset | Path | Format |
|---|---|---|
| Wallpaper, light mode | `public/os/wallpapers/wallpaper-light.webp` | WebP, 3840×2400 (16:10), ≤ 600 KB |
| Wallpaper, dark mode | `public/os/wallpapers/wallpaper-dark.webp` | WebP, 3840×2400 (16:10), ≤ 600 KB |
| Phone wallpaper (optional) | `public/os/wallpapers/wallpaper-mobile-{light,dark}.webp` | WebP, 1290×2796 |

Keep the top 24 px and the bottom ~90 px calm (no busy detail): the transparent menu bar and the
glass Dock sit there and need contrast.

## 3. App icons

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
| Resume | `public/resume.pdf` | PDF |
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
