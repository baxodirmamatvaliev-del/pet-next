# PetNest UI/UX design system specification

Status: proposed specification, approved for documentation only. It describes the target for later implementation; it does not claim that every rule is already implemented or visually verified. Read [AGENTS.md](../../AGENTS.md), the [stylesheet guide](../../scss/README.md), and the [existing UI/UX rules](UI_UX_RULES.md) alongside it. Preserve the Pages Router, MUI/Emotion, SCSS entry points, Apollo behavior, four locales, light/dark mode, and the 760px device boundary.

## Reference principles

The 18 owner-provided images show a progressive mobile UI critique, followed by a spacing example. They supply principles rather than PetNest assets or a layout to copy. This document refers to them as R1–R18 in attachment order:

| Reference | Principle | Reference | Principle |
| --- | --- | --- | --- |
| R1 | Left-align reading content | R10 | One card treatment within a collection |
| R2 | One interface icon language | R11 | Reuse that card treatment consistently |
| R3 | Real names and photographs | R12 | Group settings by task |
| R4 | Establish structure before color | R13 | Keep actions reachable above the mobile keyboard |
| R5 | Concise headings | R14 | Match mobile browser chrome to the page |
| R6 | Short navigation and action labels | R15 | Human-readable dates |
| R7 | Let long names wrap without collision | R16 | Clear selected and pressed states |
| R8 | Use spacing in place of excess dividers | R17 | Recognizable product icon |
| R9 | Consistent crop within an image role | R18 | Measured padding and gaps |

## Design intent and implementation boundary

PetNest should feel warm, trustworthy, and calm: cream canvas, readable brown text, orange actions, authentic pet/product media, and deliberate branded motion. Hierarchy, alignment, and content establish the design before accents or effects (R1, R3–R5). Orange identifies primary actions and selection; it does not fill every container. Keep real data, routes, handlers, auth/session behavior, uploads, notifications, chat, orders, and test-only checkout behavior intact. Do not add a UI framework or dependency. Application styles belong under `scss/`; reuse existing MUI components and semantic colors from `libs/theme/colors.ts`. Existing specialized component-local modules and animation geometry retain their documented boundaries.

## Typography and hierarchy

Use the existing Korean-capable system sans stack for interface text: `Apple SD Gothic Neo`, `Malgun Gothic`, Arial, sans-serif. Retain the PetNest serif wordmark as a brand element; do not apply it to routine page headings. The values below are targets for MUI theme roles and SCSS tokens, not an instruction to force every translated heading onto one line (R1, R4–R7).

| Role | Size desktop / mobile | Weight | Line height | Use |
| --- | --- | --- | --- | --- |
| Display | 48px / 36px | 700 | 1.15 | One homepage hero statement only |
| Page title | 36px / 28px | 700 | 1.2 | One `h1` per page, concise and left aligned |
| Section title | 28px / 24px | 700 | 1.25 | Major content groups |
| Card title | 18px / 17px | 600 | 1.35 | Product, pet, service, and account cards |
| Body | 16px / 16px | 400 | 1.5 | Primary prose, form values |
| Body small | 14px / 14px | 400 | 1.45 | Supporting descriptions and list details |
| Label | 14px / 14px | 600 | 1.35 | Form labels, compact navigation |
| Meta/caption | 12px / 12px | 500 | 1.4 | Dates, counts, secondary metadata |

Align titles, paragraphs, form labels, and card text to a shared left edge. Center only short, standalone empty/success states or a specifically composed hero. Use `letter-spacing` sparingly; headings may use `-0.02em`, while body copy stays at normal tracking. Long user names and translated labels wrap naturally (`min-width: 0`, `overflow-wrap: anywhere` where needed); reserve ellipsis for truly space-constrained secondary metadata with another way to read the full value (R5–R7). Do not hide essential prices, status, or action labels behind truncation.

## Semantic color and contrast

[`libs/theme/colors.ts`](../../libs/theme/colors.ts) remains the single palette source for MUI and `--pet-*` CSS variables. The currently defined values below are the starting design values; changes require paired light/dark review (R4, R14, R16).

| Role | Light | Dark | Application |
| --- | --- | --- | --- |
| Canvas | `#faf7f2` | `#121212` | Page background |
| Surface | `#ffffff` | `#1e1e1e` | Cards, menus, dialogs |
| Muted surface | `#f3ede5` | `#181818` | Quiet sections and control backgrounds |
| Primary text | `#35251f` | `#f5f5f5` | Headings and body |
| Secondary text | `#79655b` | `#a3a3a3` | Supporting copy |
| Accent text/icon | `#b94712` | `#f59e42` | Links, selected icons, focus |
| Filled action | `#c94c12` | `#f59e42` | Primary buttons |
| Filled-action text | `#ffffff` | `#121212` | Text on primary fill |
| Structural border | `#eddccf` | `#333333` | Only where separation is needed |

Use existing semantic success/warning/error/info foreground and background pairs for state feedback. Never use a status color as the sole meaning cue: add text or an icon. Normal text must reach at least 4.5:1 contrast, large text 3:1, and visible control boundaries/focus indicators 3:1 against adjacent surfaces. Measure actual rendered combinations, including image overlays; source token calculations alone do not certify a page. Avoid local hex values for ordinary surfaces. The blue checkout water artwork and other authored effects may keep scoped colors, while surrounding form and summary surfaces should use PetNest roles.

## Spacing and layout rhythm

Use the existing 4px-based token set: `4, 8, 12, 16, 24, 32, 48, 64px` (`--pet-space-1/2/3/4/6/8/12/16`). Do not introduce a new margin or padding value without a repeated role or a measured layout constraint (R8, R18).

| Relationship | Standard |
| --- | --- |
| Icon to label | 8px |
| Label to value/help text | 4–8px |
| Related controls or card text rows | 8–12px |
| Form fields and card content groups | 16px |
| Card padding | 16px mobile; 24px desktop |
| Grid gap | 16px mobile; 24px tablet/desktop |
| Section heading to content | 24px mobile; 32px desktop |
| Between page sections | 48px mobile; 64px desktop |
| Page horizontal gutter | 16px at 390px; 24px at tablet; 32px at desktop, within the existing 1280px content maximum |

Use a consistent left/right content edge within each page. Prefer whitespace to repeated horizontal rules; keep a divider for a meaningful semantic separation or dense data table (R1, R8). Layouts should retain enough room for four-language copy and user-provided text.

## Buttons and actions

Use MUI Button/IconButton and existing component conventions. Standard heights: small 40px, default 44px, prominent 48px. Use the 12px control radius. Provide at least a 44×44px hit area for primary touch actions; a visually smaller icon may sit inside that area (R2, R6, R16, R18).

| Variant | Treatment | Use |
| --- | --- | --- |
| Primary | Orange fill, semantic `filled-action-text` for the active theme, no resting shadow | One main action per section or form |
| Secondary | Quiet surface with semantic border or muted fill | Alternative action |
| Text | No box at rest, accent on hover/focus | Low-emphasis navigation or support action |
| Destructive | Existing error role with explicit action label | Confirmed removal/cancellation |
| Icon | MUI icon centered in 40–44px control | Search, favorite, notification, theme, close |

All variants need visible hover (where hover exists), `:focus-visible` ring using `--pet-focus-ring`, pressed feedback, selected state where relevant, disabled contrast, and a loading state that prevents duplicate activation. Pressed feedback should be visible without a large jump; use a subtle inset/color change or at most 1px movement. Do not communicate selection solely through motion or color. Keep labels short in the visible UI and full translated accessible names where necessary.

## Icons and branding

MUI Material Icons are the interface icon family (R2). Use a consistent outlined/rounded treatment within each navigation group; typical sizes are 20px inline, 24px for primary actions/navigation, and 28px only for a prominent standalone action. Align icon centers to text baselines or control centers with an 8px gap. Use custom SVG/3D graphics as brand illustrations or as part of existing authored animation, not as a second routine action-icon set. Use one recognizable PetNest mark across wordmark, header, favicon, and social surfaces; verify the mark at 16, 32, and 64px (R17). Do not replace the established warm orange identity with the reference app's sport imagery.

## Cards, imagery, and content hierarchy

Use a 16px radius for standard cards, 12px for inputs/buttons, and 16px for panels. Within a collection, match surface, image shape, padding, border, and shadow; distinguish selected or featured cards through one accent cue rather than a new card system (R8–R11, R18).

| Card role | Image | Content order | Surface |
| --- | --- | --- | --- |
| Product catalog | 4:3, consistent crop | Name → price → rating/stock → action | Surface; subtle border only if canvas separation is insufficient |
| Pet listing | 4:3, consistent crop | Name/title → adoption or price → facts/location → owner | Same core radius/padding as product cards |
| Profile/agent | 1:1 avatar or authored lanyard portrait | Name → role/context → action | Quiet surface; authentic portrait or explicit fallback |
| Order/cart row | 1:1 thumbnail | Item identity → variant/status → amount/actions | Compact aligned row; divider only for dense lists |
| Informational/service | Media ratio chosen once per collection | Concise heading → supporting copy → link | Same spacing and corner treatment within that section |

Default standard card padding is 16px mobile and 24px desktop. Use at most one subtle resting shadow, `--pet-shadow-panel`, when elevation is necessary; many cards can rely on surface contrast alone. Hover elevation must remain restrained and cannot be the only interaction cue. Long names wrap without overlapping price, badges, or buttons (R7). Product/pet images from real listings are preferable; never label generated/demo imagery as real production data (R3). Keep `object-fit: cover` for photographic grids and use subject-aware `object-position` where needed; use `contain` for packshots that must not be cropped (R9). Preserve descriptive alt text and existing backend media paths.

## Forms and validation

Keep visible labels above or within MUI's accessible labeled field pattern; placeholders are examples, not labels. Use 44px default input height, 48px for prominent search/checkout fields, 12px radius, 16px between fields, and 8px between label/help/error text and its input (R1, R13, R18). Group related fields with concise headings and 24px between groups (R5, R12). The first invalid field should be identifiable through text and styling; associate errors with inputs, preserve entered values, and avoid moving the primary submit action unexpectedly. Disabled and loading states must be explicit. Password controls, uploads, checkout test fields, and all existing validation/business rules remain functional.

At 390px and with the virtual keyboard open, the focused input, its error text, and the next action must remain reachable through scrolling. Fixed bottom navigation or chat must not cover input focus or submit controls (R13). Verify this in login/signup, pet/product creation/editing, support inquiries, chat, profile editing, and checkout. Preserve test-only card warnings and ephemeral card state; no card numbers/CVC go to API or storage.

## Navigation and page composition

Desktop: maintain a clear header hierarchy—PetNest brand at left, a substantial but bounded search field in the middle, and aligned theme/language/notification/favorite/account/cart controls at right. Place category navigation on a visually distinct second row or deliberately integrated line. Keep every existing destination, search behavior, auth-dependent link, badge, locale switch, notification action, and liquid animation. Use 14px semibold nav labels, 8–16px item spacing, and unmistakable current/hover/focus states. Avoid decorative dividers between every link (R1, R2, R6, R8, R16).

Mobile: keep the compact brand and priority controls in the top bar, a full-width search field where currently available, the existing drawer for secondary links/language, and five existing bottom destinations. Bottom labels should be short and translated, icons consistently 24px, touch areas at least 44px, and cart badge legible. Preserve safe-area insets, the 760px branch, chat offset, drawer focus behavior, and liquid navigation effect. Account/notification actions remain reachable without crowding the logo (R2, R6, R13, R14, R16).

Page layouts should use one clear `h1`, an optional short description, primary task controls, then content. Keep filters close to result counts, actions close to the item they affect, and primary purchase/listing actions easy to find. This is a hierarchy rule, not a request to remove existing content or flows (R1, R4–R6).

## Responsive rules

Retain `(max-width: 760px)` for the existing mobile React/CSS branch and `(min-width: 761px)` for tablet/desktop. Additional layout adjustments may occur near 1024px and 1440px when content requires them, but they must be documented and must not create another device-mode branch. Review at 390, 760, 761, 768, 1024, and 1440px, plus browser resizing across 760/761px (R7, R13, R18). No horizontal document overflow, clipped controls, overlapping labels, or inaccessible actions are acceptable. Test all four locales and both themes; long strings must wrap or use an accessible alternative.

## Loading, empty, error, and success states

Use the same title/body/action rhythm and spacing across pages. Loading should reserve approximate content geometry where practical, expose a status to assistive technology, and avoid unrelated layout jumps. Empty states need a specific short title, one sentence of guidance, and a relevant existing action. Errors need a clear message and retry/recovery action where supported; do not mask API failures as empty results. Success states confirm the completed action and next step, without implying a real external payment when checkout is test-only. Centered state panels may be appropriate, while longer text within them remains left aligned (R1, R4–R6, R16). Use semantic colors and icons plus text; preserve current handlers and state transitions.

Dates/times shown in cards, notifications, comments, inquiries, orders, and admin lists should use the active locale and the intended Asia/Seoul timezone. Use relative labels such as “just now” only when they are meaningful and update appropriately; otherwise show a localized calendar date and time. Never show raw ISO strings to users (R15).

## Motion and decorative effects

Routine hover/pressed/focus transitions should last roughly 150–200ms and should not shift surrounding layout (R4, R16). Honor `prefers-reduced-motion`. Keep the existing falling leaves, account video, carousel, header effect, liquid navigation, agent lanyard, Liquid Glass checkout, and Fuzzy Critter Footer with their documented fallbacks, cleanup, and attribution. Give each page one dominant motion moment; quiet routine controls and backgrounds around it. Avoid adding decorative gradients to standard cards or page sections. Gradients intrinsic to the existing shader/material effects and legibility overlays remain scoped to those effects (R4, R8, R10–R11). Motion cannot block reading, input, navigation, or scrolling.

## Page-by-page redesign roadmap

Each stage requires a separate implementation approval. Preserve page logic and source ownership (`pages/`, `libs/components/`, `scss/`) and keep the existing desktop/mobile style entry order.

| Stage | Routes/components | Visual work | Key regression check |
| --- | --- | --- | --- |
| 1. Shared shell | `StorefrontLayout`, `Top`, liquid nav, mobile drawer/bottom nav, notification, chat, footer | Brand hierarchy, search and action alignment, active states, safe-area spacing | Routes, search, auth links, badge counts, WebGL fallback, keyboard navigation |
| 2. Home | `/`, Hero, services, care tips, best sellers, community, agents, video, About | Section rhythm, concise headings, image composition, visual emphasis | Existing order, translations, reduced motion, real data states |
| 3. Catalogs | `/product`, `/pet`, filters, ProductCard, PetCard | Grid proportions, card families, 4:3 imagery, title wrapping, filter/result alignment | URL filters, pagination, favorites, loading, error, and empty states |
| 4. Details and member | `/product/detail`, `/pet/detail`, `/member/detail`, reviews/comments | Gallery/media rules, information hierarchy, seller/owner actions | Variants, cart/favorite/follow, long text, image fallbacks |
| 5. Creation and account | `/account/join`, pet/product create/edit, `/mypage` | Field grouping, upload previews, account grouping, keyboard-safe actions | Validation, auth, upload limits, URL categories, selected states |
| 6. Shopping | `/cart`, `/checkout`, `/order/detail` | Summary hierarchy, item rows, status, restrained surrounding surfaces | Backend totals, retry/cancel, test-only card boundary, liquid effects |
| 7. Support and admin | `/cs`, `/_admin/*` | Inquiry readability, management density, filter and status consistency | Authorization, real data, search, pagination, status actions |

`/agent` retains its existing redirect to the homepage seller section. Route-specific historical guides and `UI_UX_RULES.md` remain authoritative for existing behavior until an approved implementation updates them with verified facts.

## Measurable visual acceptance criteria

An implementation stage is ready for review only when the following have been checked on affected routes:

1. Capture dated before/after screenshots at 390, 760, 761, 768, 1024, and 1440px in light and dark modes. Include an open drawer/menu, selected navigation, and representative content states. If browser access is unavailable, label visual verification pending rather than claiming a pass.
2. `document.documentElement.scrollWidth <= window.innerWidth` at the target widths; no header, card, dialog, chat, or bottom-nav overlap hides an action. Inspect long EN/KO/UZ/RU labels and long synthetic names.
3. One `h1` per page, a consistent left content edge, typography within the role scale above, and no essential text clipped or overlaid by badges/actions.
4. Controls use 40/44/48px height roles, 12px radius, at least 44px touch targets for primary mobile actions, and visible keyboard focus, hover, pressed, selected, disabled, and loading states.
5. Within each card collection, image ratios, radius, padding, and content order match; product and pet catalog photographs display in consistent 4:3 frames. No stretched images or unmarked fabricated production records.
6. Measured text/control contrast meets the thresholds above in both themes, including image-backed regions. Mobile browser theme color and safe-area surface match the displayed theme where supported.
7. With a mobile keyboard open, focused form fields, errors, and submit actions remain reachable. Drawer and dialog focus return correctly after closing.
8. Existing route/search/auth/cart/notification/chat/listing/checkout flows and all loading/empty/error/success states still work. Reduced-motion and WebGL fallbacks remain usable, with no new persistent animation or listener leaks.
9. Run the project's relevant Yarn typecheck, lint, and tests; inspect `git diff --check` and the final diff. Report actual results and remaining limitations without treating static checks as visual proof.

## Current implementation gaps

The current source already has semantic light/dark colors, Phase 1 spacing/control tokens, responsive branches, MUI icons, and several accessible interaction states. Adoption is incomplete: page SCSS still contains many local typography, spacing, radius, border, and shadow values; card treatments differ across domains; and some specialized surfaces use scoped palettes. This specification is the review target for gradual work, not a claim that the application currently meets every criterion. Fresh browser evidence remains necessary before judging rendered quality.
