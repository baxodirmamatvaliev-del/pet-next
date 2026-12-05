# PetNest Frontend UI/UX Reference

Verified on 2026-11-24. Use [AGENTS.md](../../AGENTS.md) for permanent policy. This reference maps behaviour to source; it is not an accessibility, performance or browser-test certificate.

## Visual identity and styling

PetNest / PetNest Korea uses a warm orange/cream identity. [libs/theme/colors.ts](../../libs/theme/colors.ts) is the shared light/dark token source; [MUI theme](../../scss/MaterialTheme/index.ts) consumes the same values that [_document](../../pages/_document.tsx) emits as `--pet-*` CSS variables.

| Token | Current light value | Purpose |
| --- | --- | --- |
| `primary` | `#b94712` | Primary text/icon accent |
| `primary-fill` | `#c94c12` | Filled primary controls |
| `canvas` | `#fffdfa` | Page background |
| `surface` | `#ffffff` | Surface/card background |
| `ink` | `#35251f` | Main text |
| `border` | `#eddccf` | Shared borders |

Use semantic names in application changes rather than copying these literals. Dark values use the same names. Preserve scoped special accents such as the blue water card; a component's distinct accent does not justify global palette changes.

Main typography is Arial/Helvetica/sans-serif; selected headings use Georgia/Times. MUI Icons are the principal icon set; checkout has local SVG artwork. Shared container width is 1280px in [Sass variables](../../scss/_variables.scss).

Follow [Strict SCSS Architecture](../../AGENTS.md#strict-scss-architecture): all application SCSS/CSS belongs in `scss/`, never in `pages/` or `libs/components/`. Review AGENTS.md before creating files and verify placement before finishing. Preserve desktop/mobile/shared boundaries, use scoped class names, keep rendering/state/behavior in React, avoid unnecessary inline styles, and adapt external component styles to this architecture. Existing component-local modules outside the two migrated homepage sections remain migration debt. Follow the existing [SCSS guide](../../scss/README.md): tabs, one declaration per line, blank lines between blocks and related focus/hover/modifier states together. [_app](../../pages/_app.tsx) loads global styles, then desktop, then mobile overrides. Preserve import order and selector scope. Checkout uses a CSS module with scoped global descendants; do not leak those selectors across the storefront.

## Reuse and functional states

Reuse [StorefrontLayout](../../libs/components/layout/StorefrontLayout.tsx), layout wrappers, cards, carousel, ListingError, theme/language controls and MUI components. Keep shared headers/navigation consistent; admin remains a distinct shell.

Visual work must retain real handlers, local state, operations and disabled/loading/empty/error/success states. Do not replace live product/order data with a static mockup. Review every existing desktop/mobile branch affected by the change. Avoid adding a second styling framework, duplicate providers or a general abstraction for a single local need.

Evidence: [ProductCard](../../libs/components/product/ProductCard.tsx), [PetCard](../../libs/components/pet/PetCard.tsx), [ListingError](../../libs/components/common/ListingError.tsx), [LayoutAdmin](../../libs/components/layout/LayoutAdmin.tsx).

## Liquid Glass and external UI

[LiquidGlassWater.tsx](../../libs/components/checkout/LiquidGlassWater.tsx) attributes the adaptation to Nimbus UI “Tidepool” by guglielmogiannattasio.it (21st.dev). This verifies the local notice, not an independent license audit. When adding/updating third-party material, inspect the original implementation, dependencies and actual applicable license, and preserve required notices.

Keep these related files coherent:

| File | Responsibility |
| --- | --- |
| [LiquidGlassWater.tsx](../../libs/components/checkout/LiquidGlassWater.tsx) | WebGL shaders, spring tilt/flip, ripples, water/processing motion, context recovery and fallback |
| [LiquidGlassCheckout.tsx](../../libs/components/checkout/LiquidGlassCheckout.tsx) | Editable visual form, formatting/caret handling, focus effects, validity and dynamic amount |
| [CheckoutCard.tsx](../../libs/components/checkout/CheckoutCard.tsx) | Resize-observed preview, flip control and processing water level |
| [DemoCard.tsx](../../libs/components/checkout/DemoCard.tsx) | Ephemeral context, number/expiry formatting, brand/length/Luhn/name/expiry/CVC validation |
| [SCSS module](../../libs/components/checkout/LiquidGlassCheckout.module.scss) | Glass, perspective, front/back faces, fallback, responsive and dark styles |
| [checkout page](../../pages/checkout/index.tsx) | Backend cart amount, delivery/order/payment orchestration and both responsive branches |

Preserve water shaders, spring-based 3D interaction, ripples, water levels, processing effects, glass/hover/focus treatment and live preview. CVC focus flips to the back; blur flips back; an accessible explicit flip control remains. Preserve test warnings and dynamic KRW totals.

Test-field errors appear after blur or a submit attempt and clear as soon as that value is valid. Do not set custom validity errors on untouched fields at mount. Keep native required checks enabled; the component also intercepts invalid non-empty submissions before the parent order handler. Once delivery information is ready, submit remains available to reveal errors. Switching to a non-card preference clears test-field validation. Keep these inputs unnamed, with neutral demo IDs and `autocomplete="off"`, without `cc-*` autofill hints; browser heuristics may still ignore autocomplete preferences. Do not disable browser security checks to suppress warnings.

Do not replace animation with static approximations or add Three.js/GSAP/Framer Motion solely to reproduce existing capabilities. Preserve CSS/WebGL fallback, context loss/restoration, reduced-motion checks, page visibility/intersection handling, device-pixel-ratio bounds and cleanup of RAFs, observers, listeners and GPU objects. Check unmount/remount and breakpoint resizing for retained resources. Security limits of the test fields are in [SECURITY_RULES.md](SECURITY_RULES.md#test-checkout-and-payment).

## Other motion and media

The [agent lanyard rail](../../libs/components/agent/TeamLanyardRail.tsx) adapts the user-supplied 21st.dev Team Lanyard Rail with [scoped SCSS](../../libs/components/agent/TeamLanyardRail.module.scss), without Tailwind or physics dependencies. Preserve its 124px maximum badge width, 96/62 aspect ratio, procedural stripes/stitches/metal/QR/barcode/glare, pendulum coupling, neighbor collisions, reel rebound, pointer drag, hover impulses, spring flips, autoplay stop-on-interaction and reduced-motion/cleanup behavior. The native horizontal viewport retains full-sized badges for long lists and touch swipes; vertical badge tugs use the original physics. Keep keyboard navigation, Escape/focus restoration and visible back-face link hit targets.

[The homepage seller section](../../libs/components/homepage/Agents.tsx) sits below Community and above Healing/Video, reusing the shared lanyard rail on a transparent background. It queries the nine newest real agents with loading, empty and retry states; page search, sorting and pagination are removed. Profile links retain the products category; inquiry links retain the recipient ID and self-contact exclusion, with authentication enforced by the existing support flow. The heading uses `ui.seller` (`판매자` in Korean). `/agent` permanently redirects to the locale homepage's `#agents` anchor. Main/mobile navigation omit the old page; footer seller links point directly to the section. Translate labels/hints in all four dictionaries. Do not restore the demo hiring CTA/marketing copy or the old rectangular grid.

The supplied source references theme/chart tokens without concrete palette values or license text. Scoped neutral/standard chart-token fallbacks preserve its material approach without changing PetNest's global palette; source attribution is retained. No independent upstream palette or license certification is claimed.

- [_app](../../pages/_app.tsx): falling leaves on non-admin routes, with reduced-motion support.
- [account page](../../pages/account/join.tsx): muted looping background video at half speed; motion preference pauses playback.
- [CardCarousel](../../libs/components/homepage/CardCarousel.tsx): horizontal snap scrolling, previous/next controls and reduced-motion-aware movement.
- [Top](../../libs/components/Top.tsx): scroll-progress header effect with RAF/listener cleanup.
- [PetVideo](../../libs/components/homepage/PetVideo.tsx): lazy YouTube iframe; existing embed is a separate third-party media boundary.

Preserve these effects unless specifically asked to change them. Motion must not obstruct typing, focus or scrolling. Avoid unnecessary CPU/GPU work; do not remove fallback/cleanup as cosmetic simplification.

## Liquid Glass navigation

[LiquidGlassNavbar](../../libs/components/navigation/LiquidGlassNavbar.tsx) adapts the user-supplied Nimbus UI “Waterline” source by guglielmogiannattasio.it (21st.dev), with [scoped SCSS](../../libs/components/navigation/LiquidGlassNavbar.module.scss). Preserve the original signed-distance water shader, paired spring bodies, delayed tail, droplet splitting/merging, ripples, mouse meniscus, refraction, optical highlights and icon scenes. Its water tint/accent read the existing cream/primary tokens; no framework or animation dependency is added. Attribution is retained; the supplied component included no separate license text, so no independent license certification is claimed.

[Top](../../libs/components/Top.tsx) retains the logo, controls, search-on-Community branch and scroll effect. Only desktop category navigation uses the new component, with seven existing localized links and no Agents item. Tablets use a second navigation row; the mobile top header/drawer are unchanged. [Active-route matching](../../libs/components/navigation/activeNavigation.ts) handles categories, sort URLs and serialized catalog filters. Unmatched desktop routes have no active item. Existing page wrappers remount across routes, so a module-local selection index carries only the visual starting position into the next navbar; it does not retain DOM, auth or user data.

[MobileBottomNav](../../libs/components/MobileBottomNav.tsx) keeps the five existing destinations/icons, auth-dependent links, localized labels and cart count/badge. [Mobile styles](../../scss/mobile/_bottom-nav.scss) float the pill above the bottom safe area and reserve 88px plus the inset for content; chat continues to use that same reservation. Keep the 760px breakpoint. Only the applicable layout mounts an engine, and the effect also checks the media query to avoid allocating the server-rendered desktop engine on a phone.

[Shared GPU setup](../../libs/components/common/waterGL.ts) is extracted unchanged from checkout and used by both effects; their distinct shaders/physics remain separate. Navbar cleanup deletes buffers/programs/shaders and cancels RAFs, timers, observers, media and visibility listeners and optional audio. Context loss uses the original CSS drop fallback; restoration rebuilds the engine. Offscreen/hidden rendering pauses; reduced motion draws static updates and disables icon motion. Keep these behaviors during later visual changes.

## Account form design

[Join page](../../pages/account/join.tsx) uses a centered 420px card with the PetNest paw/wordmark and a simple translated login/signup heading. Welcome copy, subtitles and the decorative divider are removed. Both nickname login and nickname/password/phone signup retain real handlers, validation and password visibility controls. [Account styles](../../scss/pc/account/_join.scss) provide theme-compatible fields, 220ms hover/focus transitions, focused icon colors and a CSS fade/slide between modes. Controlled values stay in the parent; the mode-switch button remains outside the keyed animated panel to preserve focus.

Autofill remains enabled through username/current-password/new-password/tel attributes. An inset shadow masks native autofill paint using the current input background token, with matching text/caret colors in light/dark themes; do not replace this with disabled autocomplete or a long transition-delay workaround. Keep the background video and falling leaves. Reduced motion disables the form animation/transitions and pauses the video.

The Google SVG is served [locally](../../public/icons/google.svg) from the supplied component's asset reference with its source notice retained. Apple uses the existing MUI icon package; KakaoTalk reuses [the existing asset](../../public/icons/kakaotalk.svg) on yellow. All three sit in a single row below the submit button, outside the form, with subtle hover/lift and pressed effects. They have translated unavailable labels/tooltips, `aria-disabled`, `type="button"` and no authentication handlers. Do not confuse visual feedback with working OAuth. A future real Kakao Login flow must follow its distinct [official symbol/label guidelines](https://developers.kakao.com/docs/en/kakaologin/design-guide); the current preview uses the requested KakaoTalk icon. No explicit license text accompanied the supplied component; no independent component-license certification is claimed.

## Responsive behaviour

[Device detection](../../libs/hooks/useDeviceDetect.ts) subscribes to `(max-width: 760px)` and has a desktop server snapshot. Tablets generally retain desktop React branches with CSS adjustments. [Storefront tablet styles](../../scss/pc/shared/_storefront.scss) and [checkout styles](../../scss/pc/checkout/_checkout.scss) include intermediate widths; MUI `sx` also has responsive values.

Preserve mobile drawer/bottom navigation and [safe-area spacing](../../scss/mobile/_bottom-nav.scss). [Chat styles](../../scss/pc/_chat.scss) offset the launcher/panel above navigation. Keep one Chat instance and do not make authenticated membership a prerequisite for public chat.

Suggested browser widths: 390, 768, 1024 and 1440px. Also cross 760/761px deliberately. Verify overflow, long translations, touch/pointer behaviour, focus reachability, form values, socket cleanup and animation resources during resizing. Separate desktop/mobile subtrees can remount; state preservation is a requirement to verify, not a current universal guarantee.

## Localization and appearance

[Locale config](../../libs/i18n/config.ts) defines `en`, `uz`, `ko`, `ru`, default English. [Typed dictionaries](../../libs/i18n/locales/en.ts) and [translation utilities](../../libs/i18n/index.ts) provide interpolation and label/error mappings. [LanguageSwitcher](../../libs/components/LanguageSwitcher.tsx) retains route/query/hash/scroll and saves NEXT_LOCALE after successful navigation.

Preserve all dictionaries and interpolation placeholders when adding content. Localize errors, labels, placeholders and accessible names. User-authored names/messages are not automatic translation targets. Existing Liquid Glass UI/errors remain Korean under `lang="ko"`; YouTube's language parameter is fixed to Korean. Document these limitations instead of extending a task to rewrite unrelated UI.

[ThemeToggle](../../libs/components/ThemeToggle.tsx) and MUI own theme preference/synchronization through `pet-theme`. App and Document explicitly default to light; saved preference still applies. Match semantic text/background/border/control states in both themes. Older green/system-default descriptions are recorded in [FRONTEND_CONTEXT.md](FRONTEND_CONTEXT.md#documentation-conflicts).

## SEO, accessibility and performance review

Preserve [SEO helpers](../../libs/seo.ts), [_app metadata](../../pages/_app.tsx), [_document](../../pages/_document.tsx), [robots](../../public/robots.txt) and [response headers](../../next.config.ts). Canonicals keep locale and relevant detail IDs; private/editing routes use noindex. Site-wide social metadata is not per-product SSR. No sitemap/structured-data or server-fetched product integration was found.

Keep semantic landmarks/headings, labels, visible focus, keyboard controls, error associations and live/busy states. Chat's closed panel is inert; the carousel has labelled keyboard-operable controls; demo fields link validation messages. These mechanisms are not proof of full accessibility compliance.

Product/pet images frequently use `unoptimized`; homepage hero uses preload and dimensions. Avoid claiming optimization improvements without measurements. For authorized UI work, check the affected flow with synthetic data across widths, themes, locales and reduced motion using available browser tools. Do not install tooling or start servers merely because this reference lists checks; task authorization governs verification.

## Homepage Pet Care Tips

[PetCareTips](../../libs/components/homepage/PetCareTips.tsx) sits after About PetNest and before Best Sellers. The previous category cards and marquee remain removed. Four cards pair the user-provided local JPEGs in `public/img/pet-care/` with daily walks, cat hydration, feeding habits and play. Originals retain their downloaded bytes: 3024×4032, 640×830, 640×853 and 480×640 respectively. The last is a smaller thumbnail; it is retained without substitution or additional re-encoding. [Scoped desktop styles](../../scss/pc/homepage/_pet-care-tips.scss) with [mobile overrides](../../scss/mobile/_homepage.scss) use a consistent 4:3 cover crop, warm semantic tokens, rounded borders, subtle shadows and reduced-motion-aware hover transitions. Desktop has four columns; tablet/mobile have two.

Titles, category labels, descriptive alt text, read-more labels and full general-care content are translated in all four dictionaries. One MUI Dialog renders the selected tip with a labeled title/intro, three practical steps and the existing translated Close action. Selection remains during the close transition to avoid an empty-content flash. MUI handles focus trapping/restoration, Escape and backdrop dismissal; reduced motion removes the dialog transition. No backend, category cards, marquee, extra dependency or external image hotlink is introduced. Other homepage sections/animations retain their order and implementation.

## About PetNest

[AboutPetNest](../../libs/components/homepage/AboutPetNest.tsx) renders between Hero and Pet Care Tips in all environments. Its [scoped desktop partial](../../scss/pc/homepage/_about-petnest.scss) and [mobile overrides](../../scss/mobile/_homepage.scss) use existing theme tokens/typefaces, a two-column desktop/tablet layout and stacked mobile layout. The user-supplied original [about-dog.png](../../public/img/about-dog.png) is a Git-tracked 1536×1024 PNG with alpha, rendered unoptimized at its original proportions. Preserve its baked-in orange bar; do not add a second CSS line. The previous unlicensed image/local API/dev-only gate were removed. IntersectionObserver triggers the existing 600ms entrance followed by two 1800ms peek cycles; reduced motion disables both. Preserve the typed translations, alt text and responsive layout.

The homepage partials load through desktop/mobile `main.scss` entry points, not component stylesheet imports. About keyframes are prefixed `about-petnest-` to preserve isolation after the move from CSS Modules. Care dialog paper/content/buttons use `pet-care-tips__` classes directly because MUI renders the dialog in a portal. Preserve hover/focus styling, theme tokens, keyboard dismissal/focus restoration and reduced-motion behavior when changing these partials.

## Fuzzy Critter Footer

The footer adapts the user-supplied 21st.dev Fuzzy Critter Footer source. Preserve its six cloud/flower/cube/triangle/bean/puff meshes, yellow/pink/blue/red/green/purple root/tip colors, instanced strand-card fur shaders, eye shapes/gaze/blinks, shadows, tumbling, squash/stretch, floor/wall/body collisions, brushing, drag/throw, click hops, idle hops, gesture-unlocked synthesized audio, staggered re-drop and scroll-curved wordmark. Large text is PetNest; existing company/tagline/copyright and all ten footer destinations remain, using locale-aware Next links. Source demo columns/legal links/tagline/wordmark are removed. Replay label, navigation label and accessible instructions are translated in EN/KO/UZ/RU.

[Shared desktop styles](../../scss/pc/shared/_fuzzy-critter-footer.scss) map source theme aliases to existing semantic tokens and typography; [mobile styles](../../scss/mobile/_footer.scss) retain the 760px split. A 96px lower reservation keeps the character stage above the live-chat button; mobile retains the existing bottom-nav reservation too. The original colorful characters remain unchanged in dark mode. Do not reintroduce embedded style tags, Tailwind or static substitutes.

The scene initializes only near the viewport; IntersectionObserver/document visibility stop RAF drawing offscreen/hidden. Reduced-motion changes rebuild safely into static 3D rows, without continuous RAF, wind or interactive hops/dragging. WebGL unavailability leaves the real footer navigation usable; context loss/restoration is handled. Cleanup releases RAFs, timers, observers, pointer/scroll/resize/visibility/media/context listeners, geometries, materials, shadow texture, renderer/context and optional audio. Dynamic placement/font/glyph transforms remain imperative because they depend on measured geometry and animation state. Source attribution is retained in code; no separate component license notice accompanied the supplied source, so no independent license certification is claimed. Three.js carries its upstream MIT license.

## PetNest service category tabs

[Benefits](../../libs/components/homepage/Benefits.tsx) adapts the supplied 21st.dev Tabbed Feature Categories source with the centered `PetNest 서비스` Korean heading, pill tabs and three icon cards per category. The small brand badge and introductory subtitle were removed at the user’s request. Original source effects are the active-pill `transition-all` and card border/icon color transitions (150ms); the supplied code contains no bespoke panel entrance/exit keyframes or animation library. Preserve the active-panel mounting behavior and these transitions rather than inventing an additional animation engine. Reduced motion removes tab/card/icon transitions.

Use the existing cream/orange semantic tokens, MUI icons, three desktop/tablet columns, two small-tablet columns and one narrow-mobile column. Tabs wrap when translated labels require it; keep automatic keyboard selection, arrow/Home/End navigation, tab/panel IDs and visible focus. The three shopping cards retain existing delivery/returns inquiry and order links. Community cards open pets, the homepage seller anchor and favorites. Support cards open Help Center, the one existing guest-capable public chat and profile. Do not advertise delivery guarantees, automated returns or dedicated agent availability. Copy is translated in EN/KO/UZ/RU. SCSS stays in the desktop homepage partial/mobile homepage layer. Fuzzy Critter Footer source/styles/animations remain unchanged. No separate license notice accompanied the supplied source; attribution is retained in the component.

## Notification avatar popover

NotificationBell locally adapts the supplied Origin UI avatar popover; see [source attribution/license](ORIGIN_UI_LICENSE.md). Keep its compact 320px panel, 36px rounded avatars, sender/message hierarchy, hover colors, read-status text/dot, 150ms fade/95% zoom and 8px entrance offset. MUI retains dismissal/focus behavior; mark-all restores panel focus when its action disappears so Escape keeps working. Reduced motion removes transitions. All colors use existing semantic tokens, styles remain in `scss/pc/shared/_notifications.scss`, and new state/action copy lives in all four typed dictionaries. Relative timestamps refresh every minute only while open. Keep original notification messages and existing localized system titles; do not substitute demo entries. Sender failures must leave the notification usable with a fallback avatar. Mark-all uses supported mutations across all fetched pages, while the existing display/badge still uses the latest 30 entries.


## Premium storefront tokens (2026-12-06)

`scss/_design-tokens.scss` owns Korean system UI typography, spacing and control/card/panel radii (10/12/16px). Colors remain in `libs/theme/colors.ts`; cream canvas #FAF7F2 and beige muted surface #F3EDE5 retain existing orange accents and dark equivalents. Shared storefront refinements load through `scss/pc/shared/_premium.scss`; <=760px overrides use `scss/mobile/_premium.scss`. Wordmark serif styling is independent of UI headings. Preserve the liquid navigation, original Hero/About imagery, falling leaves, account video, footer and checkout animation implementations. Search, public service links and unavailable-social labels must remain localized and functional.

## Premium dark surfaces (2026-12-06)

`darkColors` now defines charcoal canvas #121212, secondary surface #181818, cards/portals #1E1E1E, hover #292929, structural borders #333333 and control borders #707070. Text uses #F5F5F5/#A3A3A3, with warm #F59E42 primary and #FFB667 hover accents. The legacy `on-dark` token means foreground on a filled accent button; in dark mode it is #121212 so the bright orange fill retains contrast. Status foreground/background pairs remain separate semantic tokens.

`scss/pc/shared/_dark.scss` adds dark-only refinements after the premium layer. It handles header/search, portal papers, form labels/outlines/error states, alerts, chat, checkout panels and admin navigation. Hero changes only its existing scrim variables, preserving photograph placement, dimensions and wave geometry. Colored footer critters, leaves, videos and the interactive test-card artwork remain unchanged. Light palette values and component logic are untouched.

Calculated token contrast: body/card 15.29:1, muted/card 6.61:1, accent-button text/fill 8.79:1 and control border/card 3.37:1. These are flat-color calculations, not a complete accessibility certification or measurements of every image-backed region. Browser evidence and coverage limits: [dark redesign report](../../output/playwright/dark-redesign/report.html).
