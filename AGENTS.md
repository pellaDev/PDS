# AGENTS.md — PDS repository

Operating rules for AI coding agents working in this repository, plus the usage reference
for agents building on an installed copy of PDS. Read before editing or building.

**Which AGENTS.md this is.** This project carries three AGENTS.md files and two documents. This one is the repository document: in the dev tree it lives at `Dev/Design-System-Complete/release-assets/AGENTS.md`, and `scripts/release/release.sh` copies it verbatim to the published root as `AGENTS.md` at every release, so the published copy is byte-identical to this file. The package copy at `artifacts/pds/docs/AGENTS.md` is the other document — it describes the `@workspace/pds` package, not these rules, and carries a different title. Cite this file as `Dev/Design-System-Complete/release-assets/AGENTS.md` (dev) or as the root `AGENTS.md` (published); the bare `release-assets/AGENTS.md` does not resolve from the package and is how the two get mixed up.

## What this is

PDS (Pella Design System) — a React design system made for AI agentic development, built on the shadcn/ui
paradigm: native primitives + Tailwind CSS v4 + CVA, shipped as a **prebuilt ESM
package**. This repository IS the published package (flat layout): `src/` is the source,
`dist/` is the build output, `tokens.json` is the token SSOT.

## Single Source of Truth — non-negotiable

- `tokens.json` is the only source for design tokens.
- `src/index.css` and everything under `src/generated/` are **generated** by
  `pnpm run tokens` (scripts/build-tokens.mjs). Never hand-edit them.
- Token change workflow: edit `tokens.json` → `pnpm run tokens` → review the diff → build.

## Hard rules

1. Never hand-edit generated files (`src/index.css`, `src/generated/**`) or anything in `dist/`.
2. Never add absolute local filesystem paths in code or config.
3. camelCase; English for all code comments and docs.
4. New components follow the existing conventions exactly — open any file in
   `src/components/ui/` as reference: cva variants, native primitive where one exists,
   same import/export shape. **Do not invent new API patterns**: this repo is deliberately
   shadcn-conventional because AI agents transfer their shadcn knowledge onto it. Every
   deviation costs that transferability.
5. Theming stays zero-rerender: static CSS + CSS custom properties. Runtime theming goes
   through `configurePds()` / `setPdsConfig()` (src/config.tsx), which only sets inline
   variables on `<html>`. Never introduce runtime style computation.
6. A component fills a container with a **surface role**, never a static palette step — see
   "Surface roles (base vs alternative)". The guard is `scripts/check-surface.mjs` (runs in
   prebuild and pretypecheck); recorded exceptions live in `scripts/surface-baseline.json` and the
   baseline may only shrink.

7. Version bumps and releases are managed by the maintainers.
   Do not commit ad-hoc changes to `package.json` version or to `dist/`.

8. Serve fresh before any visual check by a human: the showcase dev server reads
   `src/` live, but after rapid successive edits Vite can keep serving a stale
   transform (see the 2026-11-14 dev-server note in IMPROVEMENTS.md). Reload and
   re-measure before trusting a screenshot. Anything verified against `dist/` or an
   installed copy requires `pnpm run build` first.

## Commands

| Command | Effect |
| --- | --- |
| `pnpm run tokens` | Regenerate CSS/TS from tokens.json |
| `pnpm run typecheck` | tsc --noEmit (runs the token build first) |
| `pnpm run dev` | Vite preview of the living style guide |
| `pnpm run build` | Rebuild `dist/` (JS + CSS + .d.ts) |
| Gates (run in prebuild / pretypecheck) | `scripts/check-breakpoint.mjs` (single mobile breakpoint) · `scripts/check-surface.mjs` (surface roles) |

## Layout

- `src/components/ui/` — 67 components: a shadcn/ui v4 registry subset plus PDS additions (brand-icons, chat, chat-input, chat-rich-bar, color-picker, device, draggable, hero, icon, layout, menu, mobile-navigation-menu, tag, template-sidebar, toast, toaster).
- `tokens.json` — token SSOT · `scripts/build-tokens.mjs` + `scripts/core-tokens.mjs` — generators
- `src/config.tsx` — runtime configuration (brand colors, field style, font)
- `dist/` — prebuilt ESM + CSS + .d.ts (build output)
- `update.mjs` — version update/revert for consumers
- `README.md` — public docs (install / usage / exports) · `llms.txt` — LLM-oriented index · `SECURITY.md` — vulnerability disclosure

## Components

Every component lives in its own file; import form is `@workspace/pds/components/ui/<file>`.
Files that need custom styles pull them in automatically — no per-component CSS imports are ever required.

Each row states the contract a consumer writes against: what you pass and what the component guarantees, including what you must not do yourself. How a guarantee is implemented and what was measured is not in the row — it is in the composition bullet for that component.

### Actions

| Component | File | What it does |
| --- | --- | --- |
| Button | `button` | Primary action control — sizes, destructive/link/passive states, tooltips on compact sizes; passive is the transcript copy-button read (transparent box, brand ink, no elevation, underline on hover) as a state at every size; its token set lives in `Dev/tokens/components/buttons.json` under `passive` |
| Tag | `tag` | Pill status markers, five states; the label carries the documented component weight exception, so never set a font weight on a pill yourself; text truncates with an ellipsis at the line the pill is given, so the host never adds a truncate class of its own |
| Toggle | `toggle` | Pressable on/off control with icon or label |
| ToggleGroup | `toggle` | Single- or multi-select set of toggles — same file as `Toggle` |
| Draggable | `draggable` | Distance-to-drag state for any component: wrap it, or use `asChild` to put the affordance on the element itself (so a feed tile stays a direct child of its feed). A press becomes a drag only once the pointer has travelled the activation distance (`--dim-ss`, read from the computed style at press time) — a press that never travels is a click and fires nothing. While carried, the tile ITSELF rides the pointer: displacement written per move into element-level custom properties and applied as a `translate3d` transform, so zero React renders per move (the one render of a gesture happens at activation), while a transparent `Button` mini ghost carrying the drag glyph follows the pointer through its own custom properties and never carries a name of its own, so it can never grow a tooltip at any width. The tile lands on a `Dropzone`: `onDragStart({x, y})` fires at activation, `onDragOver({zone})`/`onDragLeave({zone})` on zone entry/exit, and `onDragEnd({x, y, direction, dropped, zone})` when the gesture ends — `dropped: false` means it was cancelled (Escape or pointercancel) and the tile went back to its slot. The keyboard path is in: Tab to the host (`role="button"`, `tabIndex 0`), Enter picks up, arrow keys step the tile by `--dim-s`, Enter drops, Escape returns it, and every transition is announced through one polite live region. Touch is a first-class pointer type (the host declares `touch-action: none`); a press that lands on an interactive descendant (a button, link or field) stays with that control. A `disabled` host cannot start a drag (default cursor). `held` is the controlled form — the carried state displayed without a gesture |
| Dropzone | `draggable` | The target a Draggable tile can be dropped into: `id` is required (it becomes the DOM id and the key a page uses to decide what a drop means), `aria-label` is the spoken name, and `onDropIn({item, x, y, direction})` fires when a tile is released over it — `item` is the dragged host's DOM id. A zone gets `[data-over]` while a tile covers it; its affordance is an always-present transparent hairline (`--dim-ssss` dashed) that paints on over, so the box never changes and cached rects stay measurable. Largest rect overlap wins collision |

### Chat

| Component | File | What it does |
| --- | --- | --- |
| Chat | `chat` | The conversation transcript: `ChatMessage` is one row - the assistant text on the column's left edge with its avatar in the left gutter, the user text in the field-fill bubble - and below the shared breakpoint the assistant avatar reads inline left while the user avatar reads inline right, mirroring the desktop sides - each row carries a meta line - the copy control, the time and, only when the message stands on a different day than today, the date in month/day form - the copy control reading before the time on assistant rows and after it on user rows, time and date reading the disabled label step (--color-gray), revealed on hover or focus on the desktop side and always on below the breakpoint; the process row text - label, summary and nested rows - reads the same disabled label step while its icons keep the brand and its chevron the muted step (user spec 2026-12-20); `ChatProcess` is the think/code/tool row that opens in place, the code kind nesting tool rows indented by one step behind a PDS vertical separator - sub-elements of a block always show with the separator, while a think or tool row opens with whatever content the host passes in the children slot - the revealed text reading the caption scale in the disabled label step like the row itself - and the vertical rule belongs to the code kind alone (user spec 2026-12-20); `ChatStatus` is the generating line; `ChatFooter`/`ChatFooterItem` are the stats row - one plain centered line on both layers, the four items reading as one centered group under the composer, wrapping centered instead of spilling and inset on the mobile layer by the same inline margin the feature bar band keeps from the box (user spec 2026-12-20, retiring the 2026-12-19 mobile spread), no container fill of its own; each item takes its legend word as the `legend` prop and the mobile layer drops it, so a stat reads icon + value only on the phone (user spec 2026-12-20). The host passes the avatar and the speaker name as slots; the row geometry and both forms come from the mobile layer, so the host writes no breakpoint code and no static tone; the original token set lives at `Dev/tokens/components/chat.json` |
| ChatInput | `chat-input` | The composer: `ChatInput` is the box (input zone + actions row) and takes the attached band as the `topbar` prop - `ChatInputTopbar` holds the host content and the right-end `actions` cluster, an accessory plate standing BEHIND the box on both layers (user spec 2026-12-20, replacing the flush one-container canon) - its own rounded-top rectangle - the bottom corners square, the box closes the junction - narrower by twice the inline step per side, peeking above the box as a strip while the box keeps all four corners and rides in front; no split corners and no seam; the band is optional: without it the composer stands alone as the field, full radius; with it, optionally collapsible: a disclosure chevron opens a vertical accordion panel whose open state is a variable (`open`/`defaultOpen`/`onOpenChange`), the queued-bar geometry (user spec 2026-12-19) - the chevron carries NO tooltip, the empty tooltip field suppresses the auto bubble while `aria-label` stays the spoken name (user spec 2026-12-20); `ChatInputActions` is the left/right control clusters - the slots take any PDS component, every element host-swappable except the send/stop action; `ChatInputAction` is one control - a circle (icon) or a labelled control (leading mark + label) - composing Button, so sizes, radius and the touch floor are the Button canon, and below the breakpoint the labelled control collapses to a circle keeping its leading mark; the composer's input is `ChatInputField`, the dedicated multiline field composition that replaces the Textarea inside the composer - it reads the installation's field style unless an explicit `tone` is passed, so in the outlined installation the box carries the field canon's outline border, the accessory band carries the same ssss brand hairline through the root's `data-field-style`, and with the band attached the box reads the band's fill so the stack is one container color (user spec 2026-12-20) - one rounded container that IS the field, the typing zone above and the `actions` row at its bottom edge, so the user types directly into the box the controls ride in; it recycles the field canon (tone classes with hover/focus/disabled states, doubled-size resting minimum, measured growth, field spacing and type) and the field reads the field canon's tone per column - base = secondary, alternative = background - so each column's composer reads as one container in that column's card tone and stands off its own surface in both themes (user spec 2026-12-19, settled third pass: the inversion made the alternative box black in dark, flush with its own surface, and left the base box off its canon; the spec asks the base dark and the alternative dark-gray; the placeholder reads the disabled label step and hover and the focused state do not redraw the box (user spec 2026-12-19)); the original token set lives at `Dev/tokens/components/chatInput.json`; the typing zone's top padding reads at the inline step so the zone breathes equal to the box's lateral air (user spec 2026-12-21) |
| ChatRichBar | `chat-rich-bar` | The standalone rich bar — a horizontal rounded container on the card surface role, composed of existing PDS primitives rather than a hand-rolled row: a circular icon tile on the left (`icon`, the Item icon-tile step), a title + optional description column on two token scales that truncate with an ellipsis and never wrap, a host `actions` cluster on the right (any PDS control, keeping the 44px touch floor below the breakpoint), and a disclosure chevron (`triggerLabel`) that opens an in-place accordion panel — the `children` slot — on the Collapsible contract (`open`/`defaultOpen`/`onOpenChange`) with a Separator seam between row and panel. Standalone anywhere; shown under the Chat showcase group |

### Forms & inputs

| Component | File | What it does |
| --- | --- | --- |
| Input | `input` | Text entry with validation states |
| InputOTP | `input-otp` | Segmented one-time code entry |
| Textarea | `textarea` | Multiline text entry; `autoGrow` with no upper limit, plus the corner resize handle |
| Checkbox | `checkbox` | Checkbox with brand fill states; the glyph variant (the icon tile migrated from the switch family, user spec 2026-12-19) grows the box to the tile side and carries a host glyph - `glyph`, or a `glyphOn`/`glyphOff` pair swapped on check - keeping every state, its token set lives in `Dev/tokens/components/checkboxes.json` under `glyphTile` |
| Radio | `radio` | Single-choice radio control |
| Slider | `slider` | Single-value and range slider |
| Switch | `switch` | On/off switch, optional inline label; `className` lands on the visible root (the native input is hidden, so a class there never reaches what the user reads) and `labelClassName` on the text span; the touch floor reads `--pds-touch-min` from the root, so a dense bar row retunes it per instance; `SwitchIcon` (same file) is the sliding two-glyph form - a transparent track carries the pair in two cells and a rounded-square knob travels left/right with the state while the glyphs ride above the knob (user spec 2026-12-19, restructured the same day); its token set lives in `Dev/tokens/components/toggles.json` under `switchIcon` |
| Calendar | `calendar` | Single-date calendar picker |
| Field | `field` | Floating-label input (fill/outline × small/large); an explicit `tone` wins over the installed field style; a label that cannot fit its row truncates with an ellipsis and never displaces the trailing-icon slot, which keeps priority; `hint` renders a caption line under the box — the sanctioned supplementary channel — and a caller placeholder keeps the centre band: the label yields to it instead of colliding, and the placeholder holds that band at rest on the same line the typed text will occupy, so focus never jumps the text |
| Form | `form` | Validated form composition — labels, messages, field wiring |
| Label | `label` | Accessible label for form controls |
| ColorPicker | `color-picker` | Flat swatch + native color input; optional WCAG contrast check (V indicator) against a list of backgrounds |

### Overlays

| Component | File | What it does |
| --- | --- | --- |
| Dialog | `dialog` | Modal dialog with header, footer, actions |
| AlertDialog | `alert-dialog` | Blocking confirmation for consequential actions |
| Sheet | `sheet` | Edge-aligned slide-in panel, `default` 75% or `large` 50% of the screen; `inset` floats a side panel between app-published edges (`--sheet-inset-top` / `--sheet-inset-bottom`) and `coverage` sets the width share per instance; a panel is also dismissed by a swipe toward the edge it is pinned to — press inside the panel, drag toward that edge past a quarter of the panel, release — the same dismissal proportion the Drawer uses, and the mobile sidebars inherit the gesture, so never wire your own swipe handler on a sheet panel |
| Drawer | `drawer` | Bottom overlay panel (touch-friendly), dismissed by its own drag at 0.25 of the panel — the proportion the Sheet's swipe gesture is written to |
| Popover | `popover` | Anchored interactive content |
| HoverCard | `hover-card` | Rich context revealed on hover |
| Tooltip | `tooltip` | Tooltip bubble (also used internally by compact buttons) |
| Command | `command` | Keyboard-first searchable command list |

### Menus & navigation

| Component | File | What it does |
| --- | --- | --- |
| Menu | `menu` | Unified dropdown + context menu (switched by `mode`) |
| Cylinder | `cylinder` | Three-row cycling selector - mini 24px / small 32px (large 40px on mobile), wheel, drag and keyboard cycling, click a row to select and close |
| Menubar | `menubar` | Desktop application menubar |
| NavigationMenu | `navigation-menu` | Primary nav with hover flyouts |
| Breadcrumb | `breadcrumb` | Hierarchical location links |
| Pagination | `pagination` | Numbered pagination cells |
| Tabs | `tabs` | Switch between related content views |
| TabsCard | `tabs` | Same file, second card-style design: one rounded card, inline strip with hairline dividers, active label on a chip; when many tabs the strip scrolls (never wraps, a chip at an edge dissolves over the last --dim-s via a per-side measured mask fade) and chevron affordances pin at its edges, PICKING the next/previous tab (measured bring-into-view + provider selection; arrows follow the selection; finger swipe AND mouse/pen drag pan the row (pointer-drag wired by the pass, native touch pan never doubled); the panel keeps uniform --dim-s padding on all four sides; one surface tone from the place it stands on — the card paints chip + panel with --pds-surface-canvas-bg, so in the light Base column it reads recessed gray while the Alternative column stays page-white and dark keeps its own mapping, and the textarea inside publishes its own field-family tones via tabs.css (2026-11-20 settled contract, style-by-style: the FILL field takes the tone OPPOSITE the panel the card paints — 249/227 light, 56/27 dark; the OUTLINE field sits flush on the card's own painted panel tone + hairline border, the label chip cuts it again — transparent was errata 2026-11-19, it left the border crossing the label) — promoted 2026-11-20 as a PDS design of its own: the whole original token set lives at Dev/tokens/components/tabsCard.json (pds.comp.tabsCard, compositions of pure aliases over existing surface/role/scale tokens — zero new raw values)) |
| Sidebar | `sidebar` | Desktop side panel (groups can collapse); `side` mirrors the whole structure, never only the edge the panel hangs from |
| MobileNavigationMenu | `mobile-navigation-menu` | Mobile off-canvas sheet with expandable tree groups; the panel mirrors on the same `side` axis, and it closes with a swipe toward the docked edge because the gesture belongs to the sheet it composes |

### Data display

| Component | File | What it does |
| --- | --- | --- |
| Avatar | `avatar` | Profile image with fallback; three scales — `default` (profile), `sm` (2rem, level with the small Button) and `xs` (row) — a host names the scale, never a pixel; `shape` circle or rounded square; static, or interactive with the Button state set; `AvatarStack` (user spec 2026-12-19) is the group form - a series overlapping in one row with the overflow tile closing it, the shape named once through context so every member reads it, and the series responsive (user spec 2026-12-20): the stack measures its own width and shows as many members as the row holds, the rest closing it in the +N tile, so a group never spills its column - its token set lives in this file under `stack` |
| Badge | `badge` | Simple markers and numbered pills |
| Card | `card` | Grouped content block (header/body/footer); `fadeHeader` puts the head on a solid separator band with the head's ink the theme white in both field styles, `mediaTop` dissolves its illustrative zone downward into the card's own fill, `media="fill"` makes that zone the card's ground so the content reads on the picture, `mediaFade="off"` drops the dissolve for one card, and `--pds-card-media-fade` is the seam the layer reads; `CardMediaOverlay` reaches all four corners, `CardMediaCaption` seats the head typography on a legibility band over the picture, and an empty `CardMedia` still paints the seat through `--pds-card-placeholder` |
| Masonry | `masonry` | Unequal-height tiles: the container splits itself into columns and the browser balances them, so the feed reads down one column and then the next — a tile keeps its natural height (never set one yourself) and never breaks across a column, and never gets the DOM reordered to even the columns out. `columns` is an intentional override that shadows the layer; without it the shared breakpoint collapses the feed to one column |
| Hero | `hero` | The large card for one entity: swappable slots — head (media, title, tags) and foot (subheadline, cards, actions); the card composition as its box, an optional image as the element background layer under a fade; unfilled slots render nothing; the head row splits on a fixed media share — the media column takes `--pds-hero-media-share` (33% desktop, one block on the phone) and never grows into the text column |
| Table | `table` | Structured tabular data |
| Markdown | `markdown` | Renders .md files as React nodes (hand-written parser, no dependency): headings on the type scale, tables through Table, rules through Separator |
| Accordion | `accordion` | Expandable sections; the root carries `openDirection="up"` for bottom-anchored lists - the panel opens above its trigger with the same quartet - and a title that cannot fit its row truncates with an ellipsis instead of wrapping the trigger open |
| Collapsible | `collapsible` | Single expandable region |
| Carousel | `carousel` | Paged, keyboard-accessible carousel |
| Item | `item` | Flexible list rows with media, metadata, actions |
| Empty | `empty` | Empty-state guidance and actions |
| Kbd | `kbd` | Keyboard key display |
| AspectRatio | `aspect-ratio` | Proportional media container |

### Feedback

| Component | File | What it does |
| --- | --- | --- |
| Alert | `alert` | Inline informational or destructive message |
| Progress | `progress` | Progress bar, thin or thick with the percent label inside; `loading` is the indeterminate breath; `color="dynamic"` colors the indicator by band (three semantic roles, one third of the scale each) and `direction` reverses the reading |
| Skeleton | `skeleton` | Loading placeholder shapes |
| Spinner | `spinner` | Indeterminate loading indicator |
| Toast | `toast` | Provider-backed transient notifications |
| Toaster | `toaster` | Host component for the toast system |

### Structure

| Component | File | What it does |
| --- | --- | --- |
| Separator | `separator` | Horizontal/vertical divider |
| ScrollArea | `scroll-area` | Bounded scrolling region with styled scrollbar; `rail="always"` pins the rail readable at rest on the desktop side for overflow lists the user has to grab without hovering first (default `"hover"`), the bar stays inert while nothing overflows and the mobile layer keeps its scroll-time form |
| StickyActionBar | `sticky-action-bar` | Row of actions pinned to the edge of its region (`data-pds-region`): the window root, the Template canvas or the Device screen, at full width; `tone` fill or outline, `side` bottom or top |
| Template | `template` | Application frame — header, sub-header, sidebars, canvas, footer; a chrome slot is either its content prop or its slot component as a child, never both, and props render before children in header → subHeader order |
| TemplateSidebarLeft / TemplateSidebarRight | `template-sidebar` | One sidebar half of the Template body on its own, usable in any composition that can host a panel group: pass `defaultSize`/`minSize` (percent of the group, the same unit the frame's sidebar sizes use) and `children` — it guarantees a resizable panel above the breakpoint and a `display:contents` off-canvas mount below it, as a direct child of a `ResizablePanelGroup`; the page owns the `ResizableHandle` and the content panel, never fixes a panel width in pixels, and never writes the mobile mount's slot itself (the panel carries no `data-slot`, the off-canvas mount carries `template-offcanvas`) |
| Resizable | `resizable` | Resizable panel group (used by `TemplateBody` and `template-sidebar`) - the seam flips with the field style: OUTLINE is a solid line that doubles on hover, FILL reveals the line only on hover/focus/active as the Separator gradient fading toward its outer ends, the grip hiding the middle |
| Layout | `layout` | Composition primitives — `Stack`, `Row`, `Grid`, `Panel`; gap and radius are token-driven |
| Device | `device` | Tokenized phone frame — `Device`, `DeviceContent`, `DeviceStatusBar` |

### Charts

| Component | File | What it does |
| --- | --- | --- |
| Chart | `chart` | Recharts-based chart container, tooltip, legend (peer: recharts) |

### Icons

| Component | File | What it does |
| --- | --- | --- |
| Icon / IconSetProvider | `icon` | Named `Icon` component + provider to swap glyphs; for arbitrary icons use `lucide-react` directly |
| Brand icons | `brand-icons` | Product marks adapted from the placeholder SVGs to the 24-unit currentColor canon — `AgentIcon`, `FabulaIcon`, `ProjectIcon`, `SimulacraIcon`, `UnknownIcon` — imported directly, outside the `Icon` name set |

Peer dependencies — install only the ones you actually use: `chart`→recharts · `carousel`→embla-carousel-react.

## Canonical compositions

Verified compositions for the components that are easy to get wrong. Copy-paste ready;
replace icons/labels/data with your own. Icons come from `lucide-react`, which ships with PDS.

### Button

One brand style; size and state are props, not separate components.

| Prop | Values | Notes |
| --- | --- | --- |
| `size` | `mini` (the 24px icon-only tile, the only size that opts out of the touch floor) · `small` (default, the desktop labelled row) · `large` (what `small` becomes past the breakpoint) · `special` (mobile side, icon stacked above the label) | Prefer no `size` at all: `small` is the default and the mobile layer only raises the touch floor. The small ⇄ large mapping is documented in `tokens/components/buttons.json` → `pds.comp.button.sizeSwap` (documentation-only: DTCG has no mapping type, and the CSS layer does not swap padding) |
| `shape` | `label` (default) · `icon` | `icon` is not a size: it is the icon-only form of the size you pass, so `small shape="icon"` is the small button drawn as a square, on the side that size stands on |
| `variant` | `default` · `destructive` · `link` · `passive` | States of the same button, not separate types. `passive` reproduces the transcript copy-button read - transparent box, brand ink, no hover elevation, underline on hover - at every size and in both shapes; unlike `link` it keeps the size's padding, so labelled forms survive the size axis, and the press keeps the shared elevate-2 wash like every other state of the button |
| `wide` | boolean · default false | Fill the horizontal width of whatever container holds the button — a layout behaviour, not a size: it takes over only the width, keeping the applied composition's height and side padding (so `small wide` keeps the 12px side padding). The fill is a layout value (`width: 100%`), not a design token. Give it a line of its own: in a shared row it would take over the siblings' space |
| `asChild` | boolean | Render a child element (e.g. `<a>`) with button styling — Slot |
| `tooltip` | string | Tooltip text; wins over `title`/`aria-label` when deriving the auto-tooltip |

Plus all native `<button>` props (`disabled`, `onClick`, …).

```tsx
import { ArrowRight, Copy, Loader2, Mail, Pencil, Sparkles } from "lucide-react"
import { Button } from "@workspace/pds/components/ui/button"

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Icon-only: shape="icon" is the same size drawn as a square; mini is the 24px tile */}
      <Button size="small" shape="icon" aria-label="Edit"><Pencil /></Button>
      <Button size="mini" aria-label="Send mail"><Mail /></Button>

      {/* Labelled row with optional left/right icon — no size prop: small is the default and the same
          button reads as the large composition past the breakpoint */}
      <Button>Label</Button>
      <Button><Mail />Label</Button>
      <Button>Label<ArrowRight /></Button>

      {/* Wide: fills the width of its container — in a wrapping row that means its own line, full width */}
      <Button wide>Continue</Button>

      {/* Mobile side only: icon stacked above the label */}
      <Button size="special"><Sparkles />Save</Button>

      {/* States */}
      <Button disabled>Disabled</Button>
      <Button disabled><Loader2 className="animate-spin" />Loading</Button>
      <Button variant="link">Link</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="passive">Passive</Button>
      <Button size="mini" variant="passive" shape="icon" aria-label="Copy"><Copy /></Button>
    </div>
  )
}
```

- Icon-only buttons must carry an `aria-label` — it also feeds the tooltip text.
- The component emits the PDS Tooltip automatically when a name is derivable (`tooltip` → `title` → `aria-label`) and the button is `small` or icon-only **on the desktop side** — a tooltip needs hover, and hover does not exist past the breakpoint. A `passive` button carries no bubble at all on the mobile layer: below the breakpoint its labelled form collapses to a circle that keeps no label (user spec 2026-12-20). Elsewhere wrap in `<Tooltip>` explicitly if you want one.
- Use `asChild` to keep real semantics (links, inputs) while getting button styling.
- Loading state = `disabled` + spinning icon; there is no dedicated loading variant.

### Dropdown (menu, mode="dropdown")

The trigger is **a Field**, not a box of its own: `Menu.Trigger` composes the Field cva (tone from
`usePdsConfig().fieldStyle`, height `--field-h`) and `menu.css` adds only the row layout plus the arrow
pinned to the right end inside the box. Hover, focus, disabled and error are the field's states (error
through `aria-invalid`, disabled through `:disabled`) — the trigger owns no colors of its own. Use
`asChild` only when the caller already owns the element (a Button, an area): then no field is composed
and the caller owns the classes. The context trigger is an area, so it never composes a field.

The listbox aligns to the **start edge** of the trigger (`align="start"` is the default here, not
`center`), so the field and its list read as one element instead of a panel floating under a
center point.

```tsx
import { Check, Chevron } from "lucide-react"
import { Menu } from "@workspace/pds/components/ui/menu"

export function Example() {
  return (
    <Menu mode="dropdown">
      <Menu.Trigger>
        Color role
        <Chevron />   {/* arrow at the right end, inside the field */}
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Label>Color role</Menu.Label>
        <Menu.Item data-selected><Check />Brand primary</Menu.Item>
      </Menu.Content>
    </Menu>
  )
}
```

- Row format `format="avatar-label-tags"` (avatar — label — tags) sizes the row avatar to the `xs` scale.
- `wide` on `Menu.Content` (default `false`): the popup takes the trigger's exact horizontal width, pinned to the trigger start edge; without it, the popup sizes to its content (min-w `8rem`, host `className` width respected).
### Sidebar & mobile navigation

Two shapes from one family: a bounded **desktop panel** (groups can collapse) and a
**mobile off-canvas sheet** with expandable tree groups. The desktop shape is what you
pass to `TemplateBody` as `sidebar`.

Desktop panel:

```tsx
import { Home, Settings } from "lucide-react"
import { ScrollArea } from "@workspace/pds/components/ui/scroll-area"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
} from "@workspace/pds/components/ui/sidebar"

function LeftNav() {
  return (
    <SidebarProvider className="h-full !min-h-0">
      <Sidebar side="left" collapsible="none" className="!w-full">
        <SidebarContent className="overflow-hidden">
          <ScrollArea className="flex-1 min-h-0">
            <div className="pr-1">
              <SidebarGroup accordion>
                <SidebarGroupLabel>General</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton isActive>
                        <Home />
                        <span>Overview</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton onClick={openSettings}>
                        <Settings />
                        <span>Settings</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </div>
          </ScrollArea>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}
```

Mobile sheet:

```tsx
import { Folder, Home, Settings } from "lucide-react"
import {
  MobileNavigationMenu,
  MobileNavigationMenuClose,
  MobileNavigationMenuContent,
  MobileNavigationMenuDescription,
  MobileNavigationMenuHeader,
  MobileNavigationMenuItem,
  MobileNavigationMenuPanel,
  MobileNavigationMenuSeparator,
  MobileNavigationMenuTitle,
  MobileNavigationMenuTrigger,
  MobileNavigationMenuTree,
} from "@workspace/pds/components/ui/mobile-navigation-menu"

export function MobileNav() {
  return (
    <MobileNavigationMenu>
      {/* The trigger lives in your app header */}
      <div className="flex items-center justify-between px-4 py-2">
        <span>Pella</span>
        <MobileNavigationMenuTrigger />
      </div>

      <MobileNavigationMenuPanel side="left">
        <MobileNavigationMenuDescription className="sr-only">Primary navigation sheet.</MobileNavigationMenuDescription>
        <MobileNavigationMenuHeader>
          <MobileNavigationMenuTitle>Pella</MobileNavigationMenuTitle>
          <MobileNavigationMenuClose />
        </MobileNavigationMenuHeader>

        <MobileNavigationMenuContent>
          <MobileNavigationMenuItem asChild isActive>
            <a href="#"><Home /><span>Home</span></a>
          </MobileNavigationMenuItem>
          {/* Tree group: expandable subtree of child rows */}
          <MobileNavigationMenuTree title="Projects" icon={<Folder />} defaultOpen>
            <MobileNavigationMenuItem asChild>
              <a href="#"><span>Website</span></a>
            </MobileNavigationMenuItem>
          </MobileNavigationMenuTree>
          <MobileNavigationMenuSeparator />
          <MobileNavigationMenuItem asChild>
            <a href="#"><Settings /><span>Settings</span></a>
          </MobileNavigationMenuItem>
        </MobileNavigationMenuContent>
      </MobileNavigationMenuPanel>
    </MobileNavigationMenu>
  )
}
```

- Give the desktop panel a bounded height: `h-full !min-h-0` on `SidebarProvider`. Inside `TemplateBody` you pass the whole composition as the `sidebar` prop.
- `collapsible="none"` + `className="!w-full"` = the panel fills its slot — the standard shape inside Template.
- Do not add your own padding to `SidebarContent`, `SidebarGroup`, or menu rows: inner padding is provided by the chain itself.
- Active state is `isActive` on `SidebarMenuButton`; keep selection in React state and wire `onClick` yourself.
- Mobile sheet items are usually real links via `asChild`; `MobileNavigationMenuTree` groups expand accordion-style.
- `side="left" | "right"` is the panel's single position axis, and it mirrors the WHOLE structure: the group
  divider, the label lined up with it, the chevron end of a toggle row, the active-row brand bar, the
  action/badge pins and a subtree's hairline all move to the far edge, on the desktop panel and the mobile
  sheet alike. What does not move: the scrollbar and its thumb — a scroller follows the reading direction,
  not the panel's screen side. Pass `side` on the panel yourself; never hand-build a second mirrored sidebar
  and never restyle the mirror with utility classes (the rules key on the `data-side` the panel publishes).

### Template

The application frame: header, optional sub-header, optional left/right sidebars, a canvas
for content, and a footer. This is the outer shell of a PDS app screen.

| Component | Prop | Values / default | Notes |
| --- | --- | --- | --- |
| `Template` | `header` / `subHeader` / `footer` | ReactNode | Chrome slot; printed only when its content prop is provided |
| `TemplateBody` | `sidebar` | ReactNode | Left panel (a `Sidebar` composition, see above) |
| `TemplateBody` | `rightSidebar` | ReactNode | Right panel (same shape) |
| `TemplateBody` | `defaultSidebarSize` | number · default 30 | Initial left panel width (%) |
| `TemplateBody` | `minSidebarSize` | number · default 20 | Minimum left panel width (%) |
| `TemplateBody` | `defaultRightSidebarSize` / `minRightSidebarSize` | same as above | Right panel sizing |
| `TemplateCanvas` | `layout` | `center` (default) · `full` · `grid` · `columns` | Content layout inside the canvas |
| `Template` | `headerHidden` / `subHeaderHidden` / `footerHidden` | boolean · default false | Mobile visibility only: a hidden frame slot does not render on mobile; desktop renders unchanged. Frame slots keep DOM order |
| `TemplateBody` | `sidebarOrder` / `sidebarHidden` | number · default 5 / boolean · default false | Mobile order + visibility (below) |
| `TemplateBody` | `rightSidebarOrder` / `rightSidebarHidden` | number · default 6 / boolean · default false | Mobile order + visibility (below) |
| `TemplateBody` | `contentOrder` | number · default 4 | Mobile order of the main content |
| `TemplateCanvas` | `topBarOrder` / `topBarHidden` | number · default 3 / boolean · default false | Mobile order + visibility (below) |
| `TemplateCanvas` | `bottomBarOrder` / `bottomBarHidden` | number · default 7 / boolean · default false | Mobile order + visibility (below) |

```tsx
import {
  Template,
  TemplateBody,
  TemplateCanvas,
} from "@workspace/pds/components/ui/template"

export function AppFrame() {
  return (
    <div className="h-screen">
      <Template
        header={<span className="text-sm font-semibold tracking-tight">My app</span>}
        subHeader={<span>Workspace</span>}
        footer={<span>Status line</span>}
      >
        <TemplateBody defaultSidebarSize={28} sidebar={<LeftNav />}>
          <TemplateCanvas layout="center">
            {/* your content */}
          </TemplateCanvas>
        </TemplateBody>
      </Template>
    </div>
  )
}
```

- Give `Template` a bounded height (`h-screen`, or a fixed-height container) — it fills its container.
- Sidebars are optional: omit the prop to drop a panel; pass `undefined` (not `null`) when toggling at runtime.
- Chrome padding (header / sub-header / footer / canvas) is provided by the component itself — do not add extra padding at these levels. Canvas inner content is your responsibility.
- With `layout="grid"` or `"columns"`, direct children of `TemplateCanvas` become grid cells; `"center"` centers a single column; `"full"` runs edge to edge.
- An item that must span every column (prose that belongs to the page, not to one column) carries `data-span="all"`: `grid-column: 1 / -1` in the grid, `column-span: all` in the flow — Chromium-only, Firefox keeps it inside its column.
- The gaps between panels are resizable drag handles; initial widths come from the size props above.
- **Mobile order and visibility (below the shared breakpoint only).** Every piece carries an order number (default: header 1, subHeader 2, topBar 3, main 4, sidebar left 5, sidebar right 6, bottomBar 7, footer 8) and a hidden flag, distinct from presence: a hidden piece does not render on mobile at all — the host serves it with a dedicated mobile component, or opens it from a menu button — while desktop renders it unchanged. Order is applied as flex `order` on mobile (and the `TemplateBody` mobile branch sorts its pieces by it), so the desktop DOM is untouched. Pass the numbers when a screen needs a different mobile sequence; omit them and the default above holds.

### Standalone sidebars (template-sidebar)

The two sidebar halves of `TemplateBody` work outside the application frame: write one as a direct child
of your own `ResizablePanelGroup`, pass the content as children, and the page owns the handles and the
content panel.

```tsx
import { TemplateSidebarLeft, TemplateSidebarRight } from "@workspace/pds/components/ui/template-sidebar"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@workspace/pds/components/ui/resizable"

export function ExplorerLayout() {
  return (
    <ResizablePanelGroup direction="horizontal">
      <TemplateSidebarLeft defaultSize={28} minSize={20}>
        <LeftNav />
      </TemplateSidebarLeft>
      <ResizableHandle />
      <ResizablePanel minSize={40}>{/* your content */}</ResizablePanel>
      <ResizableHandle />
      <TemplateSidebarRight defaultSize={24} minSize={20}>
        <RightInspector />
      </TemplateSidebarRight>
    </ResizablePanelGroup>
  )
}
```

- `defaultSize` / `minSize` are percentages of the group — the same unit the frame's sidebar sizes use; never fix a width in pixels, and the component never draws a handle.
- Same shared breakpoint: above it each half is a resizable panel, below it a `display:contents` off-canvas mount carrying `template-offcanvas` — no breakpoint code is written.
- `TemplateBody` delegates to these same components, so a standalone column and a frame sidebar always agree.

### TabsCard (the card design — same module as Tabs, never replacing it)

One rounded card: the label strip rides its own band and the tab content a panel directly below; the ACTIVE label is COLLECTED into the panel (chip + panel painted as one fold). The API is the TabsCard quartet — Tabs (segmented bar) stays exactly as documented above.

```tsx
import { Field } from "@workspace/pds/components/ui/field"
import {
  TabsCard,
  TabsCardContent,
  TabsCardList,
  TabsCardTrigger,
} from "@workspace/pds/components/ui/tabs"

export function Example() {
  return (
    <TabsCard defaultValue="overview">
      <TabsCardList>
        <TabsCardTrigger value="overview">Overview</TabsCardTrigger>
        <TabsCardTrigger value="activity">Activity</TabsCardTrigger>
        <TabsCardTrigger value="members" disabled>Members</TabsCardTrigger>
      </TabsCardList>
      <TabsCardContent value="overview">
        <Field control="multiline" label="Note">The website redesign is on track for the June release.</Field>
      </TabsCardContent>
      <TabsCardContent value="activity">Latest changes from your team.</TabsCardContent>
    </TabsCard>
  )
}
```

- Same state machine as Tabs: `value`/`defaultValue` wiring, focus and keyboard are the Tabs contract; `disabled` stays on a trigger.
- The strip **never wraps**: when many tabs the row SCROLLS (silent — the card owns no printed rail) and the two chevrons pinned at the strip edges PICK the previous/next tab (click or arrow; an arrow paints only while such a tab exists). Never wire your own scroller, scrollbar, or keyboard handler, and never bridge the chip to the panel yourself — the measured seam opens the fold.
- **No tone axis and no surface prop**: the card paints chip + panel from the surface it stands on (Base column: recessed gray; Alternative: page-white; dark keeps its own mapping). Its design set at `Dev/tokens/components/tabsCard.json` is pure aliases — never hardcode any of these values.
- The panel keeps uniform `--dim-s` padding on all four sides — never add padding inside `TabsCardContent`.
- Same markup both sides: the mobile layer raises the 44px touch floor (triggers AND chevrons) and turns a finger swipe into the strip's own overflow-x pan; mouse/pen drag is wired by the component and never doubled.
- The FILL textarea inside reads the tone OPPOSITE its painted panel and the OUTLINE field reads flush with it — both automatic via tabs.css; never set a field tone yourself.

## Composition notes (other non-trivial components)

- **Field** — self-contained floating-label input: `label` prop is required; `size="sm"|"lg"`; `tone="fill"|"outline"` (an explicit tone wins over the installed field style, see Settings below); `state="error"`; optional `trailingIcon`; optional `hint` renders a caption line under the box starting on the box's text column, the same inset as the label and the placeholder (the sanctioned supplementary channel, wired through `aria-describedby`). A label that cannot fit its row truncates with an ellipsis instead of pushing the row open, and the trailing-icon slot is never displaced by it — the slot keeps priority over the label.
- **Form** — react-hook-form composition: `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage`, `useFormField`. react-hook-form ships with PDS — no extra install; the validation pair (`zod`, `@hookform/resolvers`) does not: install the versions you compose the resolver with, PDS ships no zod resolver of its own.
- **Menu** — one component for both dropdown and context menus: `<Menu mode="dropdown">` (trigger click) or `<Menu mode="context">` (right-click inside the trigger). Subcomponents: `Trigger`, `Content`, `Item`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Label`, `Separator`, `Shortcut`, `Sub`, `SubTrigger`, `SubContent`.
- **Command** — keyboard-first palette: `Command` + `CommandInput`, `CommandList`, `CommandGroup`, `CommandItem`, `CommandEmpty`, `CommandShortcut`, `CommandSeparator`; `CommandDialog` for the dialog form.
- **Chart** — `ChartContainer` takes a `config` object mapping series keys to `{ label?, icon?, color | theme }` and wraps recharts elements; `ChartTooltip`/`ChartTooltipContent`, `ChartLegend`/`ChartLegendContent`, `ChartStyle`. Peer: recharts.
- **Drawer** — bottom overlay panel on the native modal engine: `Drawer > DrawerTrigger + DrawerContent(DrawerHeader(DrawerTitle, DrawerDescription), …, DrawerFooter)`; `DrawerClose` closes from anywhere inside. Its drag-to-dismiss is the Sheet's own swipe hook (`use-swipe-dismiss`), so both overlays dismiss at the same 0.25 proportion; `shouldScaleBackground` is accepted for API parity and is inert.
- **Sheet** — the swipe-to-dismiss gesture is one hook, `src/hooks/use-swipe-dismiss.tsx`, attached by `SheetContent`, so the plain Sheet, Sidebar's off-canvas mobile form and `MobileNavigationMenuPanel` all carry it with no prop of their own. Direction follows the pinned edge (a left rail dismisses moving left, a bottom sheet moving down); the activation distance is `--dim-ss` — the same 8px `draggable.tsx` activates on — and the dismissal share is `--sheet-swipe-close-ratio` (0.25 of the panel's own extent on the dismiss axis: width for a side rail, height for top/bottom), which is the sheet's reading of vaul's `closeThreshold`. Both numbers are token reads of the panel's computed style at press time (`src/lib/utils.tsx` `tokenPx`/`tokenRatio`), never literals, so one panel can retune the share with the custom property. The other axis has to stay behind the travel, and a region that can pan along the dismiss axis right now keeps the gesture for that pan — scrolling a list is not a swipe at the edge. Gesture state lives outside React (one session per press, listeners on window, zero renders while the finger moves), dismissal runs the dialog's own close callback so the host's `open`/`onOpenChange` stays the single truth, and the panel keeps the sheet's own slide-out — there is no follow-the-finger transform to fight it.
- **Avatar** — three scales: `default` (profile, `--dim-lll` = 40px), `sm` (`--dim-llll` = 32px, level with the small Button) and `xs` (row scale, `--dim-mmm` = 20px) for a table row, a dropdown row, or a sidebar menu item. The component owns its own `--avatar-size` variable, so a host that needs the row scale names the scale, never the pixel. `shape` is `circle` (default) or `roundedSquare` (`--radius-md`); `interactive` avatars get the Button state set (hover, pressed, disabled, dragged) and carry `role="button"`, static ones are plain figures — see `tokens/components/avatar.json`. An Avatar that carries an image owns no container fill: it takes the tone of whatever stands behind it, and the canvas tone belongs to the monogram and the empty fallback only, so transparent or letterboxed artwork never mixes with a panel tone. `bg-surface-canvas` stays the SidebarInset idiom — never paint it on an Avatar yourself.
- **Item** — list row: `Item > ItemMedia + ItemContent(ItemHeader(ItemTitle, ItemDescription), ItemActions) + ItemFooter?`; group rows in `ItemGroup`, divide with `ItemSeparator`.
- **Tag** — pill status markers, five states on one cva. The label is the documented weight exception:
  `pds.sys.fontWeights.roboto-1` (400), emitted as `--font-weight-regular` and read by the base classes —
  never `font-normal`. The error state fills `semantic.error` (the red) and takes `pds.sys.color.black` as ink,
  the same leaf the Button destructive state uses, so the label and its background are both tokens, not a
  foreground role. At the caption size that pair is under the WCAG AA text threshold, so a Tag is a marker,
  not body text. The pair cannot be fixed by colour alone: it needs a larger size or a darker red, which is a
  token decision, not a component one. A Tag inside a tag input composes the Field: the run wraps
  inside the box and the box grows with it, so a long list makes the field taller rather than pushing pills
  outside. Text stops at the line it is given — the pill label truncates with an ellipsis before its X
  (`min-width: 0` is what lets a pill shrink below its own text) and the typed text past its own slot width, so
  nothing crosses the edge of the box on either surface; inside a Device the box reads the Field large density
  through the layer, never from a size prop.
- **Toast / Toaster** — mount `<Toaster />` once at the app root; fire notifications with `toast({ title, description, action? })` from `/hooks/use-toast` (also exported as `useToast`). The raw primitives (`ToastProvider`, `ToastViewport`, `Toast`, …) are available for custom setups. The container tone is the overlay role `--pds-toast-bg`, one role for both surfaces; the `destructive` variant is a deliberate exception — it fills `--color-destructive` and carries the ink paired with that fill, both authored in `toast.css`. The component sheet is unlayered and outranks utilities, so re-toning a destructive toast from the outside with `bg-*`/`text-*` cannot work; a contrast change there is a token decision. Inside a Device the stack is anchored on BOTH inline edges by `--pds-toast-inset` and takes no width cap, so the phone never inherits the desktop window's `max-w`.

## Mobile behavior

One shared breakpoint (`layout.breakpointMobile` = 48rem / 768px) and four role flags. The mobile form
comes from this layer, not from a prop — there is no `size="mobile"`.

| Flag | Desktop | Mobile |
| --- | --- | --- |
| `--pds-touch-min` | `auto` | `2.75rem` (44px control floor) |
| `--pds-row-wrap` | `nowrap` | `wrap` |
| `--pds-item-grow` | `0` | `1` |
| `--pds-block-width` | `auto` | `100%` |

The flags flip in three scopes: `:root`, the media query, and `[data-slot="device-content"]` — so a
composition inside a `Device` reads the mobile form even on a desktop page. Desktop values are the
neutral ones, so the layer only adds. A `size` override is legitimate only where the design defines a
density per surface (Field `lg` inside a Device / `sm` outside, Item `default` inside / `sm` outside).

The layer declares twelve properties: the eleven `--pds-*` role flags (the four in the table above flip per
component in the common case) plus `--canvas-columns`, declared unprefixed as a layout var rather than a
`--pds-` role, which collapses a Template canvas and a Masonry feed together. The package's `docs/MOBILE_LAYER.md`
tables all twelve; the shipped manifest `dist/components/mobile.json` carries the eleven `--pds-*` flags, since
`--canvas-columns` is not a `--pds-` role.

## Surface roles (base vs alternative)

Base and alternative are **places, not colors**. A component never picks a background from the
palette: it reads a role, and the role resolves per element from the surface it is standing on
(`data-pds-surface="base"` or `"alternative"` on the page column, or on a `SurfaceSlot` wrapper).

| role variable | Tailwind utility | what it is |
| --- | --- | --- |
| `--pds-surface-bg` | `bg-surface` | the surface the element stands on |
| `--pds-surface-fg` | `text-surface-fg` | text or icon color on that surface |
| `--pds-card-bg` | `bg-surface-card` | container sitting on the surface |
| `--pds-surface-canvas-bg` | `bg-surface-canvas` | the deliberate opposite tone of the host, for inset panels only |
| `--pds-field-fill-bg` | `bg-surface-field` | fill-tone field |

Why an agent gets this wrong: `bg-background` and `bg-card` are not interchangeable. In light mode
background, card and popover are the same value (#F9F9F9), so the mistake is invisible; in dark mode
background is #383838 while card and popover are #1B1B1B. A static palette step is fixed where it was
written, so a component that uses one reads correct on the base column and wrong inside an alternative
one — the "alternative component on a base background" error. The role form has no such split, because
the role is not a value: it is a reference resolved at the element.

1. Container fills use a role utility. Never `bg-background`, `bg-secondary`, `bg-card`, `bg-muted`, or
   `background-color: var(--color-<step>)`.
   (A component sheet keeps the same rule by reading the role variable itself — `--pds-surface-bg`, `--pds-card-bg`, `--pds-surface-fg`, `--pds-field-fill-bg`, `--pds-surface-canvas-bg` — because a utility is only a wrapper around that variable, and a `var(--color-<step>)` read inside a component sheet resolves at `:root`, the base tone, no matter which column paints it.)
2. An exception is legitimate only where the token export declares a fixed palette step for that
   component (pagination cells, the theme-extreme switch/radio knob, the kbd state layer). Those are
   recorded as `token-faithful` in `scripts/surface-baseline.json`; anything else needs an `intentional:`
   comment on the line plus the token leaf that declares it.
3. A component owns no surface decision and takes no surface prop. Rendered outside any
   `[data-pds-surface]` container it resolves to `:root` (base). Do not compensate with a hardcoded color.
4. `bg-surface-canvas` is the opposite-tone inset idiom (SidebarInset), not a generic panel.
5. State washes are `color-mix` over the host role, so they follow the surface automatically; that is
   why the guard ignores them.
## Settings panel pattern

The settings an installation exposes, and how to wire each control. All runtime theming
goes through the config module + CSS custom properties (zero re-render); contrast-check
surfaces come from the runtime `tokens` object — never hardcode hex values.

1. **Dark / light** — app-managed, not part of the PDS config: toggle the `dark` class on `<html>` (the generated theme defines its dark variant as `.dark *`). Persist the choice in your own storage key and keep it in shared state so dependent UI re-renders.
2. **Field style (fill / outline)** — `setPdsConfig({ fieldStyle })`, read live with `usePdsConfig()`; applies to every Field/Input/Textarea without an explicit `tone`.
3. **Brand color** — one hex per theme (`lightBrand`/`darkBrand`). Wire a `ColorPicker` per active theme with `checks` + `checkAgainst` built from the main surfaces of that theme (`tokens.color.<theme>`); the V indicator stays visible while contrast is at or above `minContrast` (default 3:1).
4. **Font** — `setPdsConfig({ font })` where font is one of the exported `PDS_FONT_IDS` (default: "roboto").

```tsx
import { tokens } from "@workspace/pds/tokens"
import { PDS_DEFAULTS, setPdsConfig, usePdsConfig } from "@workspace/pds/config"
import { Button } from "@workspace/pds/components/ui/button"
import { ColorPicker } from "@workspace/pds/components/ui/color-picker"

export function SettingsSection() {
  const cfg = usePdsConfig()
  // Theme is app-managed (`.dark` on <html>); keep this in shared state with your toggle.
  const dark = document.documentElement.classList.contains("dark")
  const brand = dark ? cfg.darkBrand : cfg.lightBrand
  // Contrast-check surfaces for the active theme — from tokens, never hardcoded.
  const t = tokens.color[dark ? "dark" : "light"]
  const surfaces = [t.background, t.card, t.popover]

  return (
    <div className="flex flex-wrap items-center gap-4">
      {/* Dark / light */}
      <Button size="small" aria-label="Toggle theme" onClick={() => document.documentElement.classList.toggle("dark")}>
        {dark ? "Light mode" : "Dark mode"}
      </Button>

      {/* Field style */}
      <Button size="small" aria-label="Toggle field style" onClick={() => setPdsConfig({ fieldStyle: cfg.fieldStyle === "fill" ? "outline" : "fill" })}>
        Fields: {cfg.fieldStyle}
      </Button>

      {/* Brand color — V = passes contrast on every listed surface */}
      <ColorPicker
        value={brand}
        onChange={(hex) => setPdsConfig(dark ? { darkBrand: hex } : { lightBrand: hex })}
        label="Brand primary"
        checks
        checkAgainst={surfaces}
        resetValue={dark ? PDS_DEFAULTS.darkBrand : PDS_DEFAULTS.lightBrand}
      />
    </div>
  )
}
```

## If you are an agent in a CONSUMER app that installed PDS

- Install: `pnpm add "https://github.com/pellaDev/PDS#main"` (pin with `#vX.Y.Z`)
- Import from subpaths; include the styles once at your entry point:

```tsx
import "@workspace/pds/styles.css";
import { Button } from "@workspace/pds/components/ui/button";
import { configurePds, setPdsConfig } from "@workspace/pds/config"; // optional runtime theming
```

- Optional peer dependencies — install only if you use the component:
  `chart`→recharts, `carousel`→embla-carousel-react. Full table in `README.md`.
- Native scroll containers: any box you make scroll yourself (`overflow-y-auto` panel, list, code block) takes
  the class `pds-scrollbar` and gets the designed bar — same look as `ScrollArea`, same token, no arrow
  buttons at either end.
  `pds-scrollbar-hide` removes the bar AND the lane it would reserve (a transparent bar still eats width).
  Two optional hooks, published by the host on that box: `--pds-scrollbar-thumb` (the bar) and
  `--pds-scrollbar-track-bg` (the rail band behind it); the default bar is the brand carrying its 32%
  state wash — mixed toward white in the light theme, toward black in the dark one — and the default band
  is transparent, so a host chooses presence and look, never a private palette. Past the shared
  breakpoint, and inside a `data-slot="device-content"` frame, the bar is transparent until the container
  is used. Never write your own `::-webkit-scrollbar` rules or hardcode a bar colour, and remember a native
  scrollbar cannot be an overlay, so it cannot fade on idle the way `ScrollArea` does.
- Motion honours `prefers-reduced-motion: reduce` in the package itself: the shipped stylesheet
  collapses every state duration token and the `duration-*` utilities the components use to ~0ms,
  and the two infinite breath loops (the indeterminate progress indicator, the avatar loading ring)
  hold a static state instead of looping. Never write your own per-component
  `prefers-reduced-motion` override or re-declare an animation that ignores the setting: the single
  block in the generated stylesheet is the switch (registry 2026-12-05-motion-tokens-consumed-without-reduced-motion-guard).
- ESM tree-shaking: import only what you use. The component index, canonical compositions, and the settings pattern are in the sections above this one.
