# PetNest Frontend Decisions

## Recording policy

Record source-supported existing architecture separately from new authorized decisions and proposals. Include observation/decision date, status, context/evidence, consequences and verification limits. Do not invent adoption dates, motives or approvals.

Entries D-001 through D-007 describe existing source observed on 2026-11-24; their original adoption dates are unknown. They were not implemented by this documentation task.

## D-001 — Retain Pages Router and existing layout boundaries

**Status:** Existing architecture, observed.

- Evidence: [pages](../../pages), [StorefrontLayout](../../libs/components/layout/StorefrontLayout.tsx), [LayoutAdmin](../../libs/components/layout/LayoutAdmin.tsx), [Next config](../../next.config.ts).
- The frontend uses query-driven detail routes, HOC storefront wrappers and a separate admin shell. Public data loads through client-side Apollo; no page data-loader exports were found.
- Consequence: preserve route/query semantics and layouts; App Router migration or repository reorganization needs explicit authorization. Apollo `ssrMode` is not proof of SSR product data.

## D-002 — Retain Apollo and backend-authoritative domain contracts

**Status:** Existing architecture, observed.

- Evidence: [Apollo client](../../apollo/client.ts), [operations](API_CONTRACTS.md#operation-inventory), [handwritten results](../../libs/types/common.ts), [backend rules](../../../pet-nest/AGENTS.md).
- Normalized cache, reactive variables, local state and explicit refetching are the current data model. User/admin operations and multipart uploads share backend GraphQL contracts.
- Consequence: review selections, inputs, types/enums and backend resolver/DTOs together; preserve list/metaCounter arrays, string IDs and nullability. Inventory/prices/transactions/permissions stay server-side. No additional state framework is authorized by this observation.

## D-003 — Keep access JWTs in memory and refresh cookies backend-controlled

**Status:** Existing architecture, observed.

- Evidence: [sessions](../../libs/auth/session.ts), [auth entry points](../../libs/auth/index.ts), [Apollo links](../../apollo/client.ts), [existing refresh guide](../../libs/docs/REFRESH_TOKENS.md).
- Refresh is single-flight in a tab, uses Web Locks when available, guards late responses with session versions and retries Apollo authentication once. Logout clears memory/cache and broadcasts a timestamp.
- Consequence: do not persist tokens, remove cookie credentials or turn decoded JWT claims into authorization. Startup network recovery and Web Locks fallback remain limitations, not resolved decisions.

## D-004 — Share semantic colors across MUI and SCSS

**Status:** Existing architecture, observed.

- Evidence: [colors](../../libs/theme/colors.ts), [MUI theme](../../scss/MaterialTheme/index.ts), [document](../../pages/_document.tsx), [SCSS guide](../../scss/README.md).
- Shared light/dark token names drive MUI and CSS. Current brand colors are warm orange/cream; locale dictionaries support English, Uzbek, Korean and Russian.
- Consequence: preserve semantic styling, typed translations and theme initialization. Existing Korean-only Liquid Glass messages are documented limitations; older green/system-default prose is historical. Adding another UI framework is not part of normal component work.

## D-005 — Separate guest public chat from private notifications

**Status:** Existing architecture, observed.

- Evidence: [Chat](../../libs/components/Chat.tsx), [NotificationBell](../../libs/components/NotificationBell.tsx), [storefront shell](../../libs/components/layout/StorefrontLayout.tsx).
- Native WebSocket chat allows guests on mobile/desktop. Socket.IO authenticates private notifications; backend receiver rooms provide isolation.
- Consequence: preserve protocols, reconnect/cleanup and one chat instance. Do not merge transports, require login for public chat or log token URLs/member payloads. Current notification reconciliation/count and backend payload privacy issues remain open.

## D-006 — Keep Liquid Glass as local test-card presentation

**Status:** Existing implementation, observed; no external payment provider implemented.

- Evidence: [water engine](../../libs/components/checkout/LiquidGlassWater.tsx), [visual form](../../libs/components/checkout/LiquidGlassCheckout.tsx), [DemoCard context](../../libs/components/checkout/DemoCard.tsx), [checkout orchestration](../../pages/checkout/index.tsx).
- WebGL/spring/CSS effects and editable preview state are local; order/payment mutations do not consume number/CVC. Internal payment confirmation is not an external charge.
- Consequence: preserve animation/fallback/resource cleanup, attribution, dynamic totals and test warnings. Real card collection/provider/refund/webhook work needs separate authorization; do not reinterpret the visual demo as secure hosted payment input.

## D-007 — Preserve Yarn/Webpack and standalone Docker/Caddy deployment

**Status:** Existing workflow, observed; lockfile/build-context risks remain open.

- Evidence: [package scripts](../../package.json), [README](../../README.md), [Dockerfile](../../Dockerfile), [Compose](../../compose.prod.yml), [Caddy](../../deploy/Caddyfile).
- Frontend uses Yarn and Webpack scripts, standalone output and non-root runtime. Both Yarn/npm lockfiles exist; backend separately uses npm.
- Consequence: preserve both locks until authorized cleanup, public build-time configuration and deployment boundaries. Existing backup/tooling exclusions are incomplete; documentation is not a configuration fix.

## D-008 — Establish a frontend-specific instruction and reference system

**Status:** Authorized documentation decision, 2026-11-24.

- Context: the user requested permanent PetNest frontend rules, replacing reliance on unrelated ancestor Petoria assumptions, with seven focused supporting documents.
- Decision: extend [AGENTS.md](../../AGENTS.md) after its unchanged managed Next.js block. Preserve [CLAUDE.md](../../CLAUDE.md) and all existing guides. Keep policy concise, evidence in focused references, and historical discrepancies in [FRONTEND_CONTEXT.md](FRONTEND_CONTEXT.md#documentation-conflicts).
- Consequence: backend instructions are read-only integration references, not frontend package-manager policy. Explicit task restrictions override normal implementation checks. Documentation-only bootstrap restrictions apply to the recorded task, not all future work.
- Verification: managed-block/CLAUDE and existing-guide preservation, local links/anchors, inventories, scripts and documentation-only Git diff. No application tests/build/browser/API/database verification was performed. See [COMPLETED_TASKS.md](COMPLETED_TASKS.md).

## D-009 — Adapt the supplied sign-in design within the existing account flow

**Status:** User-authorized UI integration, 2026-11-24.

- Evidence: [join page](../../pages/account/join.tsx), [account styles](../../scss/pc/account/_join.scss), [UI reference](UI_UX_RULES.md#account-form-design).
- Decision: retain MUI/SCSS and real nickname login/signup handlers while adapting the supplied minimal gradient/focus/hover design. Reuse PetNest branding, video, seasonal effects and existing icon capabilities; Google/KakaoTalk/Apple remain unavailable provider previews.
- Consequence: no Tailwind/shadcn/Lucide dependency, new authentication endpoint or demo-success handler is added. Labels remain localized, and password-manager semantics and visibility controls work with the existing fields. The supplied email validation and forgot-password action do not become invented backend features.
- Verification: existing regression suites, changed-file lint, typecheck, isolated production build and mocked Playwright interaction/appearance checks. These do not establish live provider/account authentication.

## D-010 — Keep the compact account form and inactive brand previews

**Status:** User-authorized refinement, 2026-11-24.

- Evidence: [account page](../../pages/account/join.tsx), [styles](../../scss/pc/account/_join.scss), [current UI reference](UI_UX_RULES.md#account-form-design).
- Decision: use a 420px logo/heading/form card without welcome/decorative copy. Preserve native autofill with a theme-colored paint override and use a small CSS mode animation. Provider previews stay outside the form, visually responsive but without OAuth handlers.
- Consequence: existing authentication, parent-owned input state, locale/theme support and video/seasonal effects remain intact. No new packages, session layer or backend contract is introduced. Real provider integration still requires separate authorization.

## D-011 — Adapt the supplied lanyard physics to the agent listing

**Status:** User-authorized replacement, 2026-11-24.

- Evidence: [agent page](../../pages/agent/index.tsx), [TeamLanyardRail](../../libs/components/agent/TeamLanyardRail.tsx), [scoped materials/styles](../../libs/components/agent/TeamLanyardRail.module.scss).
- Decision: retain the supplied Team Lanyard Rail simulation, procedural textures and compact badge geometry rather than installing a physics/UI framework. Convert utility styling to SCSS modules. Use a native horizontal viewport for dynamic agent counts, including touch scrolling, while retaining badge dragging, vertical reel tugs and spring flips.
- Integration: map only existing public `getAgents` fields; preserve filters/pagination and profile/product-category and support-recipient links. Hide self-inquiry and retain support-page authentication. Localize hints and actions using existing dictionaries.
- Consequence: remove the obsolete AgentCard and its grid/card styles. Keep marketing/demo hiring content off the page. No backend, GraphQL operation, dependency, lockfile or global theme change. Upstream palette values/license were not supplied; scoped fallback tokens and source attribution are documented in the UI reference.

## 2026-11-25 — Homepage seller rail

The seller discovery rail now belongs to the homepage between Community and Healing/Video. The shared physics component is reused with transparent presentation; the homepage requests the nine newest agents without page controls. `/agent` uses a permanent locale-aware server redirect to `#agents`; footer links address that anchor directly. GraphQL contracts and member profile/inquiry routes are preserved.

## 2026-11-25 — Reuse Nimbus Waterline for storefront navigation

Desktop central navigation and the mobile bottom bar share the supplied Waterline shader/physics component adapted to MUI theme tokens, SCSS modules and locale-aware Next links. The existing layout/device branches choose one navbar engine. To retain the liquid travel across the existing page-wrapper remounts, a module-local per-layout index supplies the preceding visual selection. Checkout and navbar share only the extracted WebGL resource-setup utility; no layout migration, backend change or new dependency is introduced.

## 2026-11-25 — Catalog category marquee instead of unverified brands

The user explicitly chose existing catalog categories after inspection of all 15 public local products found no identifiable brand names and source contracts had no brand field. Replace the four homepage category cards with eight supported, localized category/type links and existing MUI icons. Use a CSS-only two-group loop with pause controls, keyboard/static reduced-motion access and visibility cleanup; preserve the listing contract and other homepage sections. No backend, brand field, logo download or dependency is required.

## 2026-11-25 — Remove homepage marquee without restoring category cards

The user superseded the category-marquee decision above: remove the marquee and all unused implementation/translations, retain the removal of the earlier category cards, and place Best Sellers directly after Hero with 24px spacing. Other sections and backend contracts are unchanged.

## 2026-11-25 — Pet Care Tips below Hero

The user requested a new four-card educational section immediately below Hero. Keep the earlier category cards and marquee removed. Use the four supplied photographs in the specified order, store their downloaded JPEG bytes locally and render uniform cover crops. A single existing MUI Dialog displays localized general-care content; no new library or backend integration is needed. This supersedes the earlier direct Hero-to-Best-Sellers spacing rule.

## 2026-11-30 — Local-only reference Hero preview (superseded)

The user authorized a temporary preview of the exact Nicepage Cat Shop photograph while usage permission remains unverified. Keep its original 1980×1009 JPEG at `/tmp/petnest-cat-original.jpg`, outside the repository, public assets and Docker context. Do not publish or deploy it. The homepage uses it only with `?heroPreview=cat` in development on a loopback hostname, after the image loads. The Pages API utility `/api/local-hero-preview` rejects production and nonlocal requests, uses no-store/noindex response headers, and serves unchanged bytes. Explicit output-tracing exclusions cover both macOS temporary path aliases. This utility does not change the GraphQL/backend contract. Normal homepage styling remains the fallback; permission verification is required before any production asset integration.

## 2026-11-30 — Supplied PNG supersedes the temporary CDN photograph (superseded)

The user supplied a PNG and explicitly requested `public/img/hero-cat.png` for a local-only Hero preview. This supersedes the temporary `/tmp` JPEG/API utility above: that route and its tracing exclusions were removed. The exact attachment bytes are copied to the requested public path, with Git and Docker exclusions while rights remain unconfirmed. Hero automatically applies the cat background after it loads, only on loopback hostnames in development; no query is needed. Production Hero retains its existing background. The asset is still a local public file, so these exclusions and the development gate do not authorize publication or replace a future rights check. No production build/deployment is authorized by this preview task.

## 2026-11-30 — Local About PetNest preview with reference dog

The user authorized a temporary local preview with the exact downloaded 2754×2154 transparent PNG, without searching/generating/substituting another dog. The original remains at `/tmp/petnest-about-dog-candidate.png`, outside Git, public assets and Docker context. AboutPetNest renders only after this image loads on a loopback development hostname; production omits the section. The local Pages API utility `/api/local-about-dog` rejects production and nonlocal requests, serves unchanged PNG bytes with no-store/noindex headers, and is explicitly excluded from tracing both macOS temporary path aliases. This is a frontend preview utility, not a backend contract change. Commercial usage permission remains unverified; no publication/deployment is authorized. Source: PNGmart `https://www.pngmart.com/files/23/Pup-PNG.png`; matching listing `https://pngimg.com/image/50375` specifies CC BY-NC 4.0. Attribution here documents provenance, not commercial permission.

## 2026-11-30 — Enforce SCSS ownership for homepage sections

The user required permanent strict SCSS architecture in AGENTS.md and migration of AboutPetNest/PetCareTips styles into the existing desktop/mobile tree. Their former component-local modules are removed. Desktop/base/tablet/animation rules now live in `scss/pc/homepage/_about-petnest.scss` and `_pet-care-tips.scss`; ≤760px overrides live in `scss/mobile/_homepage.scss`. Entry points load each once via `@use`; React uses section-specific classes, with prefixed About keyframes and portal-safe care-dialog selectors. Preserve the existing appearance/behavior. The three other legacy component-local modules remain outside this scoped migration and are documented as debt, not a precedent for new files.

## 2026-11-30 — Replace the temporary About dog with the user’s original image

The user supplied a newly generated original dog image and authorized normal development/production integration and Git tracking. This supersedes the local-only About preview decision. Copy the PNG bytes to `public/img/about-dog.png` (1536×1024, alpha preserved), render it without re-encoding, and use the orange bar already included in the image. Remove the old `/tmp` PNG, local-only API route, development/hostname gating and tracing exclusions. Preserve text, layout, SCSS ownership and the existing entrance/two-cycle peeking animation. No publication/deployment is performed by this task.

## 2026-11-30 — Integrate the supplied Fuzzy Critter Footer

The user authorized replacing only the footer with the original supplied 21st.dev implementation, retaining original 3D fur, shapes/colors and physics/interactions. Added Three.js 0.187.0 and matching TypeScript definitions because no installed equivalent existed. No Tailwind/shadcn/React Three Fiber/physics runtime was added. Preserve package-lock.json; Yarn updated yarn.lock, including its platform/optional dependency resolution records. The original pure physics and fur/geometry helper sections were compared byte-for-byte with the attachment. The adaptation removes demo content, maps PetNest branding/navigation/translations/themes, moves source CSS into existing desktop/mobile SCSS, and adds near-viewport initialization, live reduced-motion behavior, hidden/offscreen drawing pause and context recovery. This does not authorize deployment/backend changes.

## 2026-11-30 — Replace Benefits with the supplied tabbed service layout

The user authorized replacing only the homepage Benefits design with Tabbed Feature Categories from the provided 21st.dev source. Adapted its visual hierarchy, tab state/color transitions and card hover behavior to existing MUI/SCSS and PetNest tokens instead of adding shadcn/Radix/Tailwind or demo dependencies. Source Acme/team/plan content is removed; the nine cards describe only existing shopping/community/support features. The Live Chat action reuses the existing opener, avoids closing an already-open chat, and does not add connections. Keep all four locales and existing route/auth contracts. Preserve the adjacent Fuzzy Critter Footer unchanged.

## 2026-11-30 — Adapt Origin UI notification popover locally

The user authorized replacing only NotificationBell's popover with the supplied Origin UI Notifications with Avatars design. Retained the bell, existing getMyNotifications/readNotification operations, Socket.IO authentication/refetch lifecycle and navigation. Adapted source fade/95% zoom/8px entrance and color-hover transitions with existing MUI Fade and scoped SCSS instead of adding Radix/shadcn/Tailwind. Source license/attribution is retained in ORIGIN_UI_LICENSE.md. Sender rows use the existing getMember resolver with only _id/memberNick/memberImage selections and Apollo cache/deduplication; no private profile fields are requested by this new query. Missing or failed images use an initial or MUI's person fallback. Mark-all gathers paginated notifications then calls the supported single-item mutation sequentially, updates only confirmed reads, stops on error and refetches. New notifications arriving after that snapshot remain unread. Existing first-page badge/list behavior (30 items) is retained. No backend changes or new dependencies.

## 2026-11-30 — AI-generated Hero asset for all environments

The user identified the new silver tabby PNG as their AI-generated asset and authorized its inclusion in Git and Docker production builds at `public/img/hero-cat.png`. It replaces the earlier Nicepage photograph/preview asset; the earlier pending-permission restrictions above concern the replaced asset and no longer apply to the Hero. Preserve the supplied bytes without re-encoding. Hero uses `/img/hero-cat.png` in every environment, without development/hostname gates or a separate production background. Git/Docker exclusions are removed; the existing Dockerfile copies `public/` into the runtime image. This records user-supplied provenance and authorization, not an independent legal certification. No commit, push or deployment is authorized.


## 2026-12-06 — Premium storefront design system

User authorized the comprehensive premium redesign. Existing warm orange branding, artwork and animation implementations are retained. New SCSS design tokens centralize Korean system typography, spacing, radii and shadows; existing semantic colors remain shared with MUI. Canvas is now #FAF7F2 and muted surface #F3EDE5, with orange accents unchanged. Desktop/mobile premium partials remain inside scss and load after domain styles. Header search uses the existing route handler; bestseller and service information move immediately after Hero. Footer adds existing help destinations. Product detail delivery/return text reuses existing seller-inquiry wording rather than unsupported fixed guarantees. No API, auth, backend, dependencies or routing architecture changes.

## 2026-12-06 — Dark-only charcoal redesign

The user explicitly authorized a premium dark-mode redesign while preserving light mode. Reuse the existing typed `darkColors` map for both MUI and semantic CSS variables; keep the light `colors` object unchanged. Use #121212/#181818/#1E1E1E surface hierarchy, #333333 structural borders, #707070 control outlines and #F59E42 warm accents. Dark-specific integration styles live in `scss/pc/shared/_dark.scss`, after the premium layer, rather than changing component-local legacy modules or adding inline/MUI sx styling. Keep existing routes, handlers, breakpoint architecture, imagery and animations. This task adds no campaigns, dependencies, API changes or backend edits and does not authorize publication.
