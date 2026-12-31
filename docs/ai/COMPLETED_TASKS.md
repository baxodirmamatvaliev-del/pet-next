# PetNest Frontend Completed Tasks

Record actual completed work, dates, scope, changed files, executed/skipped verification and remaining issues. Distinguish source observations from new features and historical results from fresh execution.

## 2027-01-01 — Mobile homepage photo

The mobile homepage now shows the cat photo behind the header up to the viewport edge. The heading remains available to screen readers. The two hero links are hidden on mobile, where product categories remain accessible via navigation. The homepage uses viewport-fit and safe-area padding for header controls.

Checked Chrome with Playwright at 320, 390, 760, 768, 1024 and 1440px, including light and dark mobile views, search and menu controls. Typecheck, focused ESLint and 34 tests passed. No physical iPhone was used.

## 2027-01-01 — Passwordless Google sign-in for existing members

The backend now links eligible verified Gmail and Google Workspace addresses to existing active accounts. The frontend still handles the conflict response for accounts requiring manual linking. Backend typecheck, focused lint and 25 unit tests passed with mocked Google responses. No real member login was performed.

## 2027-01-01 — Guide existing members to Google linking

An email match during Google sign-in now opens nickname login and directs successful sign-ins to My Profile for explicit Google linking. The login form accepts non-empty legacy passwords. Signup retains its eight-character minimum. Updated four locales and Google linking errors.

Typecheck, focused ESLint and 34 frontend tests passed. Chrome enabled the login button with a short synthetic password. Real account linking was not performed.

## 2027-01-01 — Fix Google sign-in and signup configuration and recovery

Docker now accepts the public Google client ID at build time. The account and profile screens handle popup cancellation without a false error. Google onboarding trims submitted fields, checks the nickname minimum and allows restarting an expired challenge. The account page reports Google script failures and translates backend errors in all four locales.

Verified with `yarn typecheck`, focused ESLint, 34 frontend tests and 10 backend identity unit tests. Local GraphQL returned a Google state and allowed the popup request headers. Chrome opened the PetNest Google account chooser from both modes and restored the buttons after cancellation. No Google account was selected. Token exchange, account creation, Docker build and deployment remain unverified.

## 2027-01-01 — Add Google identity, email verification and password reset flows

**Scope:** Added the authorized frontend account flows and backend GraphQL/service support while retaining nickname/password login, existing JWT/HttpOnly refresh sessions, localization dictionaries and profile upload. Google authentication is based on verified Google subject and server-checked token claims; it does not add OTP to Google sign-in or auto-link by matching email. New traditional signups require a Resend-delivered six-digit OTP. Existing signed-in members can add/verify an email. Password reset challenges are short-lived, single-use and revoke refresh sessions after password update. Auth challenges retain only keyed digests for codes/grants and hashed challenge identifiers; signup password material is bcrypt-hashed before challenge persistence. Existing Member fields remain optional for backward compatibility.

**Changed frontend files:** `.env.example`, `.env.production.example`, `apollo/user/mutation.ts`, `apollo/user/query.ts`, `libs/auth/index.ts`, `libs/components/mypage/MyProfile.tsx`, `libs/i18n/locales/{en,ko,ru,uz}.ts`, `pages/account/join.tsx`, and profile SCSS in `scss/mobile/_mypage.scss` and `scss/pc/mypage/_mypage.scss`.

**Backend files changed by this task:** `.env.example`, `package.json`, `package-lock.json`, `apps/pat-nest-api/src/components/auth/auth.service.ts`, member module/resolver/service, new `identity-auth.service.ts`, new identity DTO and `AuthChallenge` schema, Member schema and member auth enum. Other backend modified/untracked files (README, image-upload service/config, main bootstrap, AGENTS and docs) were pre-existing worktree changes and are not claimed as part of this auth task.

**Verification limits:** Mocked unit suites, typechecks and builds do not verify Google Cloud, Resend delivery, MongoDB persistence, real cookies, browser OAuth or session behavior. No account or database records were created or modified. Frontend production build used command-scoped documented local API endpoint values because this shell has no configured production API URL; no API URL was invented or written to an environment file. Full backend lint remains blocked by pre-existing formatting in `image-upload.service.ts`; focused auth-file lint was used. See the final implementation report for the checks rerun after the last code changes.

## 2026-12-31 — Simplify the homepage Services section

**Scope:** Restyled the homepage Shopping, Community and Customer Support feature section using a minimal three-column feature-list composition informed by Flowbite's public Feature Sections examples. No Flowbite/Tailwind dependency or service content/data was added.

**Changes:**

- `libs/components/homepage/Benefits.tsx`: retained all three category tabs, existing localized copy, routes, and the live-chat trigger. Renamed the linked/button feature surface class from `__card` to `__item` to reflect its borderless presentation.
- `scss/pc/homepage/_services.scss`: removed the filled, bordered and shadowed card styling; aligned the section heading and tabs in one desktop row; retained a three-column desktop feature grid and added restrained icon/action hover feedback with reduced-motion handling.
- `scss/pc/shared/_premium.scss` and `scss/pc/shared/_dark.scss`: removed old section background/border and card-shadow overrides that conflicted with the flat design.
- `scss/mobile/_homepage.scss`: kept the three tabs, stacked the heading/tabs and feature items on mobile; the desktop stylesheet uses two columns at tablet widths.

**Verification executed:** `yarn typecheck` passed; `yarn lint` passed with 0 errors and 3 existing warnings in generated `output/playwright` scripts; `yarn test` passed all 32 tests; `yarn test:i18n` passed all 3 tests; `git diff --check` passed.

**Visual verification limitation:** The local Next.js development server started on `127.0.0.1:3000`, but the browser access host was unavailable and the native Chrome interaction returned an unrelated page and did not provide a controllable PetNest tab. The Playwright CLI wrapper did not return help output and was stopped. Therefore desktop/mobile rendered appearance and tab/chat interactions were not browser-verified. No production build was requested or run.

## 2026-11-24 — Establish frontend-specific agent documentation

**Scope:** Documentation-only bootstrap authorized by the user, based on completed source analysis and backend instructions. This task's restrictions prohibited dependency installation, application startup, API/database access, backend/environment changes, commits, pushes and deployment. They do not permanently prohibit future authorized implementation work.

**Updated:**

- `AGENTS.md`: added 19 concise frontend policy sections after the existing managed Next.js block.

**Created:**

- `docs/ai/ARCHITECTURE.md`
- `docs/ai/FRONTEND_CONTEXT.md`
- `docs/ai/API_CONTRACTS.md`
- `docs/ai/UI_UX_RULES.md`
- `docs/ai/SECURITY_RULES.md`
- `docs/ai/DECISIONS.md`
- `docs/ai/COMPLETED_TASKS.md`

**Preserved:** Managed Next.js block, `CLAUDE.md` with its AGENTS reference, README/deployment/SCSS and `libs/docs` guides, all application source/assets/configuration, both lockfiles, environment files and backend files. No application feature or security/configuration remediation is claimed.

**Source verification:**

- Read backend AGENTS and relevant existing frontend guides; rechecked source/configuration for router/layout boundaries, package scripts/versions, tokens, locale/theme behaviour, guest chat, notifications, checkout, animation lifecycle and Docker settings.
- Inspected GraphQL documents and backend resolver declarations read-only. Inventory: 60 central documents (28 queries, 32 mutations), three inline upload definitions and 62 distinct used root fields. Static root/argument-name comparison found no mismatches; it was not complete schema validation or API execution.
- Counted 25 source-defined Node test cases and checked absence of repository Playwright setup; this did not run the tests.

**Documentation verification:** Validated all 214 new/updated local Markdown links and anchors, all 19 policy sections, source inventories, installed package versions and command names. Compared the managed block byte-for-byte and existing-guide/CLAUDE/backend-document fingerprints. Reviewed `git diff --check` and final file scope: only AGENTS plus seven new Markdown files.

**Not executed:** Yarn installation, typecheck, lint, unit tests, production build, Playwright/browser checks, servers, API requests, database access or deployment. Historical pass reports were not rerun and must not be presented as current passes.

**Conflicts recorded:** Ancestor Petoria/port assumptions; README's incorrect guide paths; stale mobile-chat, brand/theme and social-button descriptions; historical backend-doc absence and older audit coverage/results. Existing documents were preserved; see [FRONTEND_CONTEXT.md](FRONTEND_CONTEXT.md#documentation-conflicts).

**Known risks remain:** Mixed lockfiles; session-startup recovery/auth-ready states; notification count/reconnect limits; public member/chat privacy; client chat accumulation; duplicated upload transport and orphan lifecycle; test-card warnings without provider-grade input isolation; localization gaps; limited browser/payment/upload coverage; client-fetched SEO; missing Docker recovery/tooling exclusions. Evidence and limits are in [SECURITY_RULES.md](SECURITY_RULES.md), [UI_UX_RULES.md](UI_UX_RULES.md) and [FRONTEND_CONTEXT.md](FRONTEND_CONTEXT.md).

**Suggested commit:** `docs: add PetNest frontend agent documentation`

## 2026-11-24 — Integrate Clean & Minimal account design

**Scope:** Adapted the supplied sign-in design to both login and signup on the existing account page. No dependency, lockfile, backend, GraphQL document, environment or deployment change. No commit/push/deployment.

**Changes:**

- `pages/account/join.tsx`: retained nickname login, phone/password signup, existing handlers/referrer/error states, video and layout. Added an auth-readiness state, password-manager attributes and an accessible show/hide control that resets on mode changes. Applied the shared minimal form design to both modes.
- `scss/pc/account/_join.scss`, `scss/mobile/_account.scss`: scoped gradient card/button, icon tile, focus rings, dashed divider, hover transitions, responsive layout and reduced-motion overrides.
- `public/icons/google.svg`: local copy of the supplied Google asset with source notice; reused existing KakaoTalk SVG/yellow and MUI Apple icon. All three social buttons remain unavailable with no authentication handler.
- `libs/i18n/locales/{en,ko,uz,ru}.ts`: translated provider accessible names, password controls, mode switching and an accurate unavailable-social notice.
- Updated affected frontend context/security/UI references and recorded D-009. The provided snippet contained no explicit component license text; source/asset attribution and that verification limit are recorded in UI_UX_RULES.

**Verification actually executed:**

- `yarn typecheck`: passed.
- `yarn test`: all 25 existing Node tests passed; these retain their mocked coverage limits.
- `yarn exec eslint pages/account/join.tsx libs/i18n/locales/en.ts libs/i18n/locales/ko.ts libs/i18n/locales/uz.ts libs/i18n/locales/ru.ts`: passed. Repository-wide `yarn lint` was stopped after an extended run without completion; no full-repository pass is claimed.
- `yarn build`: passed in an isolated `/private/tmp/petnest-signin-build-*` source copy using existing dependencies, with synthetic local API build URLs. Generated all 108 localized pages. The already-running frontend server was not restarted or its build output replaced.
- Existing global Playwright CLI: checked required/short-password/phone validation, show/hide, form switching, Enter submission, loading/error/value retention, focus/hover/gradient effects, icon loading and original Login/Signup payload field sets. GraphQL was intercepted with synthetic inputs/rejected responses; no real signup/login or database write occurred. All social previews produced zero auth requests.
- Browser resizing: 320, 390, 760, 761, 768, 1024 and 1440px without horizontal overflow; values survived breakpoint changes and one public chat instance remained.
- Browser appearance: 32 signup combinations across four locales, two themes and four viewport widths (390/768/1024/1440); no uncaught window errors. Desktop login, mobile signup and dark localized screenshots were inspected. Reduced-motion testing exposed a CSS specificity issue, which was corrected and reverified; transitions stop and the half-speed video pauses/resumes appropriately. Seasonal canvas remains present.

**Limits:** Browser auth responses were mocked, not live backend/provider verification. No OAuth, email auth or password-reset implementation was added. Temporary browser artifacts are outside the final source change set.

**Suggested commit:** `feat(auth): refresh login and signup design`

## 2026-11-24 — Refine compact authentication and social previews

**Scope:** Kept the existing authentication implementation and refined the account presentation to the user's final requirements. Preserved earlier uncommitted changes. No dependency, backend, API contract, environment or deployment change.

**Changes:**

- `pages/account/join.tsx`: compact paw/wordmark plus login/signup headings, required fields and simple mode link. Removed welcome/subtitle/decorative copy and the submit arrow. A keyed CSS-animated panel preserves parent-held values; the mode link keeps focus. Restored Google/KakaoTalk/Apple in one row below submit, outside the form, with no auth handlers and translated unavailable labels/tooltips.
- Account SCSS: 420px card, theme-aware fields, 220ms hover/border/shadow/focus/icon effects, aligned password control and reduced-motion-safe fade/slide. Native autofill remains enabled; its paint/text colors are masked to match light/dark themes. Social previews have hover and pressed transforms, with KakaoTalk retaining yellow.
- Four dictionaries: removed 13 unused account welcome/social-copy keys per locale and added one shared provider-unavailable interpolation key; existing required-field and password-control translations remain.
- Reused the local Google asset, existing KakaoTalk SVG and MUI Apple icon. Updated current UI guidance and recorded D-010.

**Verification actually executed:**

- `yarn typecheck`: passed.
- Changed-file ESLint: passed for the account page and four dictionaries.
- `yarn test`: all 25 existing tests passed.
- Isolated `yarn build`: passed with existing dependencies and synthetic local API URLs; generated 108 localized pages without replacing the active dev server's output.
- Playwright with intercepted GraphQL: unchanged Login/Signup field sets, validation, error flow, value retention, password visibility/reset and mode-link focus. No real accounts were created.
- Both modes across four locales, two themes and four widths (390/768/1024/1440): 64 checks passed, with a single social row below submit, no decorative messages, correct Kakao yellow and no uncaught window errors. Additional 320px and 760/761px resizing checks retained values and one public-chat instance.
- All three social previews showed hover/pressed effects and generated zero authentication requests. Assets loaded locally.
- Chrome CDP forced `:autofill` states in light/dark themes confirmed matching inset fill/text colors and retained `autocomplete="username"`. This tests paint rules, not a saved-credential password-manager integration.
- Reduced motion disabled panel/social transitions and paused the half-speed video; seasonal canvas remained. Stable desktop/mobile screenshots were inspected.

**Limits:** Authentication responses were mocked. No OAuth, live database/account verification or production access occurred. No commits, pushes or deployment.

**Suggested commit:** `refactor(auth): refine compact account forms`

## 2026-11-24 — Delay test checkout validation feedback

- Updated `libs/components/checkout/LiquidGlassCheckout.tsx`: custom validity waits for blur or submit; inline errors clear immediately on valid input. Submit now reveals validation errors instead of staying disabled for invalid test details. Native required checks remain active; a cleaned-up capture listener also blocks invalid non-empty/unblurred submissions before the order handler. Non-card preferences do not require test details.
- Kept test-only warnings, added the test marker to the expiry label, and used neutral demo input IDs without payment autofill tokens. Inputs remain unnamed with autocomplete off. No browser security settings, validation rules, animations, styles, dependencies, backend or GraphQL contracts changed.
- Updated `UI_UX_RULES.md` with the validation timing and autofill boundaries.
- Verification executed: `yarn typecheck`, scoped ESLint and all 25 existing tests passed. Playwright checks passed at 390/768/1440px in light/dark themes: initial neutral fields, individual blur errors, immediate corrections, submit/keyboard errors, native `requestSubmit()` blocking, formatting, CVC flip, Luhn/expiry/AMEX rules and payment-method switching. A valid synthetic checkout reached the mocked order handler once, with delivery fields only and no card number/CVC. Reduced-motion submission was checked.
- Limits: GraphQL responses were intercepted and WebSockets blocked; no database writes, live payment/provider verification or production access. Browser checks used clear-and-type pauses for the existing RAF caret formatter. No production build was run for this focused change. No commit, push or deployment.

**Suggested commit:** `fix(checkout): delay test card validation feedback`

## 2026-11-24 — Replace the agent grid with Team Lanyard Rail

**Changes:**

- `libs/components/agent/TeamLanyardRail.tsx` and its SCSS module adapt the supplied 21st.dev component without Tailwind or new dependencies. Retained the original geometry, seeded barcode/QR, stitched ribbon and metal/plastic/glare materials, spring solver, pendulum/collision/reel calculations, pointer gestures and keyboard interactions. Updated ref synchronization/named recursive callback for React lint compatibility, and used existing Next Image/Link capabilities.
- Added a native horizontal viewport for full-sized 124px badges and touch scrolling; short lists cap their rail width. Back faces show public counters and usable profile/contact link targets. Autoplay stops after interaction; reduced motion and cleanup remain.
- `pages/agent/index.tsx` maps real `getAgents` data, preserves query/filter/sort/pagination/retry behavior and existing profile category/recipient URLs, and hides self-inquiry. Removed marketing intro copy, obsolete `AgentCard.tsx` and grid/card rules from desktop/mobile agent SCSS. No hiring CTA was introduced.
- Added four translated rail hints/labels in each locale. Updated architecture/UI references and D-011. Supplied palette values/license text were absent; scoped neutral/chart fallbacks and source attribution are documented rather than claimed as independently certified.

**Verification actually executed:**

- `yarn typecheck`, scoped ESLint and all 25 existing tests passed. Isolated production `yarn build` passed, generating 108 localized pages with existing dependencies and synthetic endpoints; the running dev server's output was preserved.
- Compared retained pure geometry/material-seed helpers, paint/snap/kick callbacks, pointer handlers and time-step simulation with the supplied source. Physics math remained identical; recursive callback naming changed for lint compatibility.
- Playwright with intercepted GraphQL verified missing/failed portraits, real-field mapping, 124px badge dimensions, 42px reel extension/rebound, horizontal drag/return, flip/Escape/focus retention, arrow/Home/End navigation and scrolling, filters/sort/pagination, six-record final pages and self-contact exclusion.
- Light/dark checks at 390/768/1024/1440px passed without page overflow; one public chat instance remained. CDP touch input scrolled the rail and tugged a badge. Reduced-motion flips, 24-agent lists, empty/error/retry states, autoplay/stop behavior and four locale layouts passed. Short-list checks covered 1/2/3/24 agents without enlarging badges.
- Profile navigation retained `category=products`; guest inquiry navigation retained its recipient and showed the existing login gate. Desktop/back/mobile-dark screenshots were inspected. Documentation links and final diff checks passed.

**Limits:** Backend/API/auth responses were mocked and non-HMR sockets blocked; deliberate failed-image/query fixtures produced expected console errors. No production/data writes, real account verification, backend changes, package installs, commits, pushes or deployment.

**Suggested commit:** `feat(agent): replace cards with animated lanyard rail`

## 2026-11-25 — Move seller lanyard rail to homepage

- Added `libs/components/homepage/Agents.tsx` between Community and Healing/Video, reusing `TeamLanyardRail` and the existing `GET_AGENTS` query (nine newest sellers). Preserved localized labels, portrait fallback, counters, profile products links, recipient inquiry links and self-contact exclusion. Loading, empty and retry states remain; page search/sort/pagination are removed.
- Kept rail simulation and interactions intact; removed only its surface/background decorations. Added compact homepage spacing and the translated `ui.seller` heading (`판매자` in Korean).
- Replaced `/agent` with a permanent server redirect to the locale homepage `#agents` section. Removed desktop/mobile menu entries; updated both footer links. Deleted unused standalone-page SCSS and its imports. Shared operations, profile routes and backend source are unchanged.
- Verification: `yarn typecheck` passed after implementation and final layout adjustment; targeted ESLint passed on all changed TS/TSX files; `yarn test` passed all 25 tests; `git diff --check` passed. Repository-wide lint was stopped after it did not finish promptly; no full-lint pass is claimed. Production build was not run.
- Playwright against the running local frontend/backend displayed five real agent badges, Korean seller heading, locale-aware profile/inquiry URLs and a transparent rail. Verified no page overflow at 390/768/1024/1440px, Enter flip/link reveal, Escape, ArrowDown tug transform, pointer pull visually, light/dark card styling and all four locale redirects with an old query string. Reviewed desktop light/dark and mobile screenshots. No inquiry was submitted and no signed-in self-contact flow was exercised; those handlers/mappings are preserved from source.

## 2026-11-25 — Integrate original Waterline Liquid Glass navigation

**Implementation:** Added `navigation/LiquidGlassNavbar.tsx` and scoped SCSS using the supplied Nimbus UI Waterline source with author attribution. Retained its water shader, paired spring physics, stretching, split droplets/merging, ripple waves, hover meniscus, glass refraction/highlights, CSS fallback and icon scenes. Colors use PetNest cream/primary tokens. Added complete GPU/timer/observer/media cleanup, context restoration, reduced-motion static updates and combined viewport/document/intersection checks. The tiny selection-index handoff preserves travel across existing page-wrapper remounts. No dependencies, backend changes or new UI framework.

**Integration:** Only desktop central navigation in `Top.tsx` and the five-item `MobileBottomNav.tsx` use the effect. Logo, action controls, search, mobile top header/drawer, destinations, localized labels, auth links and cart badge remain. Added `activeNavigation.ts` for route/category/sort/serialized-filter selection; old Agents navigation stays absent. Existing tablet second-row behavior is retained. Floating mobile styles reserve 88px plus the bottom inset for content/chat and respect horizontal safe areas; removed unused old navigation rules. Extracted checkout's WebGL setup unchanged into `common/waterGL.ts`, shared by both components while keeping their shaders/physics independent.

**Automated verification:** `yarn typecheck` passed after implementation; targeted ESLint passed for all changed/new TS/TSX and tests; `yarn test` passed 28 tests (including route selection and GPU setup/failure/disposal regressions). `yarn build` passed with explicit local public API endpoints and generated 104 static locale pages. `git diff --check` passed. Repository-wide lint was not run; targeted lint is the reported result.

**Playwright:** Verified 1440, 1024, 768, 375, 393 and 430px in EN/KO/UZ/RU with no horizontal page overflow, seven desktop/five mobile links and a single mounted navbar canvas. Also crossed 760/761px. Captured/reviewed desktop, tablet and mobile light/dark screenshots. WebGL instrumentation observed two-body separation over 200px and three satellite droplets on a long jump, merge ripples, live hover uniforms and GPU deletion on route unmount. Verified actual category/sort/serialized-filter selection and browser Back after React commit, cross-page animation, keyboard focus, real touch-emulated taps, guest favorite login destinations, CSS fallback with WebGL unavailable, real context loss/restoration, no idle draws with reduced motion/offscreen, icon animation disabled under reduced motion and stable navigation bounds during animation. Sticky header remained at y=0; the mobile chat launcher cleared the bar by 26px, and footer content cleared its top. Mocked signed-in GraphQL responses (isolated context, backend WebSockets blocked) verified `99+`, accessible count text and authenticated account/favorites links; this was not real account authentication. No orders, payments or inquiries were submitted.

**Production smoke:** The built standalone server rendered both WebGL navbars, synchronized product/category routes and mobile home navigation, and showed one navbar with no overflow or uncaught JavaScript errors in the tested flow.

**Limits:** Safe-area CSS expressions were reviewed and zero-inset geometry checked; this Chromium build lacks nonzero safe-area emulation, so a physical notched-device check is not claimed. Browser checks use Chromium/touch emulation, not physical devices or Safari. The supplied component contained attribution but no separate license text; no independent license certification is claimed.

## 2026-11-25 — Replace category cards with an infinite category marquee

The user chose catalog categories instead of brand logos after a read-only public local GraphQL check found 15 products without identifiable brands and no brand field in the source contracts. Added `CategoryMarquee.tsx` and scoped SCSS; the homepage now displays DOG, CAT, FOOD, TOY, BED, HARNESS, ACCESSORY and OTHER, all supported enums present in the catalog. Uses existing MUI icons and typed localized labels; links preserve the existing serialized `ProductsInquiry` category/type filters. No backend, new dependency, brand field, third-party logo or extra catalog request was added to the application.

Removed the replaced `CategoryNavigation` component and only its obsolete card styles. The new transparent strip has two equal scrolling groups, edge fades, hover scaling/pause, translated pause/resume controls, keyboard access, static scrollable reduced motion, and intersection/document visibility pause with cleanup. Spacing is 12px above on desktop/tablet, 4px on mobile and 24px before the adjacent Best Sellers section. Other sections, Hero media/wave, header Corgis, leaves, navigation and shopping handlers remain.

Verification: `yarn typecheck`, targeted ESLint, all 28 existing tests and `yarn build` passed; the build used explicit local API URLs and generated 104 static locale pages. `git diff --check` passed. Playwright verified leftward movement, hover and manual pause/resume, identical group widths and zero coordinate difference across the loop boundary, focus/static keyboard access, reduced-motion duplicate hiding, eight labels and locale-aware links in EN/KO/UZ/RU, no horizontal page overflow at 375/393/430/768/1024/1440px, and light/dark appearance. Clicking Food opened a real local catalog page with the Food filter checked. Browser screenshots were reviewed. Initial intermediate compilation/test failures were corrected before these passing checks. Full repository lint was not run; no physical-device or Safari test is claimed.

Production UI smoke ran on temporary port 3010 because 3000 was already occupied: touch selected the CAT filter, offscreen animation paused, and RU/UZ layouts fit at 375/768/1440px. Existing backend CORS excludes port 3010, so this smoke verifies UI/navigation only; live catalog filtering was verified earlier on the allowed port 3000. Backend configuration was not changed.

## 2026-11-25 — Remove the homepage marquee

At the user's request, removed the marquee component/module, homepage import/render, its pause/resume translations in all four dictionaries, and all marquee animation/observer logic. The previous category cards remain removed. Added a scoped Hero-to-Best-Sellers adjacent selector with 24px spacing at desktop/tablet/mobile widths; no placeholder remains. Updated the current UI reference and recorded the superseding decision; prior task entries remain historical. Other homepage sections, animations, navigation, and backend code are unchanged.

Verification: `yarn typecheck`, targeted ESLint and all three `yarn test:i18n` tests passed; `git diff --check` passed. Playwright confirmed Best Sellers directly follows Hero with a 24px gap, no marquee/cards or horizontal overflow at 393/768/1024/1440px, unchanged remaining section order and an active Liquid Glass navbar. Desktop/mobile screenshots were reviewed. No production build or full test suite was run for this focused removal.

## 2026-11-25 — Add Pet Care Tips using the supplied photographs

Added `libs/components/homepage/PetCareTips.tsx` and its scoped SCSS module, immediately below Hero and before Best Sellers. Four rounded, subtly shadowed cards use the requested topics/categories and matching 4:3 cover images. Desktop uses four columns, tablet/mobile two. Each translated read-more button opens one shared MUI Dialog containing an introduction and three practical general-care steps. Supports focus trapping/restoration, Escape/backdrop/button dismissal, dark mode, translated descriptive alt text and reduced motion for card/dialog transitions. New content is translated in EN/KO/UZ/RU. Removed only the now-obsolete direct Hero-to-Best-Sellers spacing rule. Existing category-card/marquee removals and other user changes are preserved; no backend or dependency changes.

All four user URLs downloaded successfully as JPEGs into `public/img/pet-care/`, with original response bytes retained and no further re-encoding:

| Input | Local filename | Dimensions |
| --- | --- | --- |
| 1 | `daily-walk.jpg` | 3024×4032 |
| 2 | `cat-hydration.jpg` | 640×830 |
| 3 | `healthy-eating.jpg` | 640×853 |
| 4 | `play-time.jpg` | 480×640 |

The fourth source is a smaller thumbnail; it remains the supplied image, not a substitute. All are served locally with `next/image` in unoptimized mode to retain downloaded quality; there are no external image requests from this component. No clinical diagnosis, treatment or individualized nutrition calculation is implemented.

Verification: `yarn typecheck`, targeted ESLint, all three `yarn test:i18n` tests and `git diff --check` passed. Playwright verified four columns at 1440px, two columns at 1024/768/375/393/430px, all images loading locally with consistent cover proportions, no horizontal overflow, all four dialogs with correct content, focus trap/restoration, Escape/backdrop/Close dismissal, real touch-emulated modal opening/closing, dark surfaces, reduced card motion, and translated headings/dialog content in all four locales. Reviewed desktop/mobile and dark dialog screenshots. Next's development LCP advisory appeared during scrolled/reloaded checks; no performance improvement is claimed. Physical devices, Safari and full accessibility compliance are not claimed.

Production compilation: `yarn build` passed using explicit local public API endpoints and generated all 104 static locale pages. No production deployment or full repository lint was run.

## 2026-11-30 — Temporary local cat Hero preview

Added an opt-in local preview at `http://127.0.0.1:3000/ko?heroPreview=cat`. Hero loads the exact standalone photograph from `/tmp/petnest-cat-original.jpg` through a development/loopback-only Pages API utility. The 1980×1009 source is served without recompression and stays outside Git/public/Docker context. Production requests return 404; next.config.ts explicitly excludes both temporary path aliases from file tracing. Normal homepage remains unchanged without the query. Scoped preview styles keep the cat on the right, preserve aspect ratio and the wave mask, and use theme-aware readability overlays. On mobile, text/buttons sit above the lower-right photo. Korean heading, localized links, navbar, Corgis and leaf animation source are retained. No dependencies or backend edits.

Verification: `yarn typecheck`, targeted ESLint and `git diff --check` passed. Playwright checked 390/768/1024/1440px in light/dark mode: no page overflow, Korean heading and both locale-aware shopping links retained. Desktop/tablet/mobile screenshots were reviewed. All four locale headings were checked. The ordinary homepage has no preview class. An isolated handler check verified unchanged JPEG bytes, development GET/HEAD, production rejection, nonlocal host/address/forwarding rejection and method rejection. Backend localhost:3002 was unavailable; live shopping data was not verified. No production build, deployment or publication was performed; the production guard was checked in isolation rather than a built runtime. Usage permission remains unverified. Temporary image storage can be cleared by the OS.

## 2026-11-30 — Preview the user-supplied cat PNG

Copied the supplied `Screenshot 2026-11-30 at 1.38.47 AM.png` to `public/img/hero-cat.png` with no re-encoding: 2939×1501 pixels; both files have SHA-256 `7fd9f2b39b21a27148114edcb95119197a12671c1d437ac46648092a57db40cb`. Superseded the preceding temporary JPEG/API preview. Removed its route and config exclusions. The supplied PNG now activates automatically on the local development homepage after successful image loading; production retains its previous Hero. Added Git and Docker exclusions for the pending-rights asset. Hero-scoped styles retain aspect ratio, place the cat right and heading/buttons left, reduce light-mode overlays to 14%/4% fading to transparent, and retain localized dark text/nav scrims. Mobile places the photograph below the left-aligned content with a feathered top edge. Existing wave mask, navbar, Corgis, leaves and other sections were preserved. No dependencies added.

Verification: `yarn typecheck`, targeted ESLint, checksum comparison, `git check-ignore` and `git diff --check` passed. Playwright verified the default Korean homepage at 390/768/1024/1440px in light/dark mode: supplied background loaded, heading and localized shopping links retained, and no page overflow. Desktop/mobile/tablet screenshots were reviewed; dark tablet top scrim was adjusted for navbar readability and reviewed again. The browser confirmed the served image dimensions. Backend localhost:3002 remained unavailable, so live shopping data was not tested. No build, publication or deployment performed; usage rights remain unconfirmed.

## 2026-11-30 — About PetNest local preview

Added AboutPetNest and its scoped SCSS module between Hero and the existing Pet Care Tips in `pages/index.tsx`. Left-aligned heading/two short paragraphs describe implemented shopping/community/care-tip features; the exact transparent dog PNG appears on the right over a semantic orange line aligned with the paws. Mobile stacks the content above the dog. All copy and alt text are translated in EN/KO/UZ/RU. A cleaned-up IntersectionObserver triggers one entrance and two gentle peek cycles (4.2 seconds total); reduced motion is static. Other homepage components, Hero, navbar, Corgis and leaves were not edited. No dependencies or backend changes.

The unlicensed image stays outside Git/public/build context at `/tmp/petnest-about-dog-candidate.png`; original dimensions 2754×2154, alpha preserved, SHA-256 `9d0cbb15ab247bac54f608b6e4c00b51d9ab3cde195163ad402600caa7d227b4`. A development/loopback-only Pages API serves unchanged bytes; production returns 404 and the section stays hidden. Explicit output-file-tracing exclusions cover `/tmp` and `/private/tmp`. The OS may clear temporary storage. Commercial permission is still unverified.

Verification: `yarn typecheck`, targeted ESLint, all three `yarn test:i18n` tests and `git diff --check` passed. Browser checked section order, loaded original dimensions, 390/768/1024/1440px layouts without horizontal overflow, light/dark appearance, all four languages at 390/1440px, reduced-motion animation removal, and the brief two-cycle peek. Desktop/tablet/mobile/dark screenshots were reviewed. Browser SHA-256 matched the source PNG. Isolated handler checks covered local GET/HEAD, unchanged bytes, production/nonlocal/forwarded-address rejection and unsupported methods. Backend localhost:3002 was unavailable; live shopping data was not tested. No production build, publication or deployment was performed; production rejection was checked in isolation rather than a built runtime.

## 2026-11-30 — Migrate homepage SCSS into desktop/mobile architecture

Removed AboutPetNest.module.scss and PetCareTips.module.scss from the component directory. Added section-scoped desktop partials under `scss/pc/homepage/` and mobile overrides in `scss/mobile/_homepage.scss`, loaded once through their existing main.scss entry points. Updated both components from CSS Module imports to namespaced classes; preserved all rendering, state, handlers and observers. About keyframes are explicitly prefixed; MUI dialog selectors work through the portal. Added the requested Strict SCSS Architecture rules without modifying the managed Next.js block. Updated architecture/UI references and the stylesheet guide, including the limited scope of this migration; prior task changes remain intact.

Verification: `yarn typecheck`, targeted ESLint and `git diff --check` passed. A temporary Sass/PostCSS comparison confirmed all 60 About and 81 care-tip compiled declarations, media conditions and keyframes are preserved after selector renaming/splitting. Browser comparisons covered both sections and the care dialog at 390/768/1024/1440px in light/dark mode, with no overflow; tablet/desktop visual properties matched exactly, and mobile differences were transient MUI ripple/hover states. Browser checks confirmed the prefixed entrance/two-cycle peek, reduced-motion removal, keyboard focus outline, all four care dialogs, Escape dismissal and focus restoration. Reviewed desktop/mobile screenshots. Confirmed the two obsolete stylesheet files/imports are absent and new stylesheets are all inside `scss/`. No backend, dependency, production build or deployment changes; unavailable local backend requests still produce browser errors unrelated to the style migration.

## 2026-11-30 — Integrate the user’s original About dog

Copied the supplied original PNG unchanged to `public/img/about-dog.png` and added only this asset to Git tracking (no commit). Dimensions 1536×1024; alpha channel retained; SHA-256 `8a4d4b3559af871d182a89fa49371300f5d9a016aa1157a890a8ab914887d974` matches the attachment. AboutPetNest now renders in development/production/server HTML with the existing text, grid, responsive rules, alt translations and observer-based entrance/two-cycle peek. Removed the duplicate CSS orange line because the new asset includes its own bar. Removed local-only preload/ready/hostname gates, the local-about-dog API, tracing exclusions/import, and the old temporary PNG. SCSS stays under `scss/`; other components/assets remain unchanged. Updated current architecture/UI references and recorded the superseding decision.

Verification: `yarn typecheck`, targeted ESLint, all three `yarn test:i18n` tests, `yarn build` (104 static locale pages) and `git diff --check` passed. Build used explicit local public API URLs. Browser verified image dimensions, no duplicate line, no horizontal overflow at 390/768/1024/1440px in light/dark mode and static reduced motion; reviewed desktop/mobile screenshots. A standalone production server bound to loopback port 3010 confirmed all four locales include About/image in server HTML, the image returns 200 with the original checksum, the old API returns 404 and the prefixed animation still has two peek cycles. Backend localhost:3002 was unavailable; live shopping data was not tested. No publication or deployment performed.

## 2026-11-30 — Fuzzy Critter Footer integration

Replaced duplicated mobile/desktop Footer JSX with a small translated-data wrapper around the user-supplied original FuzzyCritterFooter. Kept all ten PetNest navigation destinations/groups, company name/tagline and copyright; large wordmark now says PetNest. Removed source demo links/copy and obsolete site-footer SCSS. Preserved the six original shapes/colors, procedural instanced fur, eyes/shadows, original pure physics, collisions, falling/bouncing, brushing, dragging/throwing, click/idle hops, re-drop, audio and curved wordmark. Added near-viewport scene initialization, offscreen/hidden pause, live reduced motion/static 3D rendering, context recovery and full cleanup. Source CSS lives only under `scss/pc/shared/` and `scss/mobile/`, with a lower clearance strip for chat/navigation. Three.js 0.187.0 and matching development types are the only direct new dependencies; package-lock.json is untouched. No backend or unrelated section edits.

Verification: `yarn typecheck`, targeted ESLint, all 32 `yarn test` cases (including four new physics regressions), `yarn build` and `git diff --check` passed. Build used explicit localhost:3002 public API URLs and generated 104 static locale pages. Byte comparison verified the original pure physics/fur shaders/color-eye tables/geometry helper source sections were preserved. Browser screenshots reviewed desktop/mobile/light/dark: six actual fuzzy 3D characters rendered. Real pointer tests verified grab/drag/release/throw, click-hop and re-drop; physics tests cover collision impulse/floor/wall bounds. All ten locale-aware links and translated replay/navigation labels were checked in EN/KO/UZ/RU. Checked 390/768/1024/1440px, both themes, one footer canvas and no horizontal overflow. WebGL draw instrumentation measured active drawing on screen, zero draws offscreen, zero draws after reduced-motion settling and zero draws during a simulated hidden-document visibility event. Browser verified context loss/restoration and renderer disposal on reduced-motion change. Bottom-stage bounds were compared with actual chat/bottom-nav controls. Local backend requests failed because port 3002 was unavailable; no live backend flow, physical device or Safari test is claimed. No deployment or publication.

## 2026-11-30 — PetNest 서비스 tabbed homepage section

Replaced the four-item Benefits strip in its existing homepage position with the supplied Tabbed Feature Categories visual layout: centered brand badge/heading/intro, pill tabs and three MUI-icon cards per category. Shopping retains delivery information, order updates and returns/exchanges; Community adds existing pet listings, sellers and favorites destinations; Customer Support links Help Center/profile and opens the existing public chat. Reuses original shopping descriptions and typed dictionaries; all new labels/descriptions/actions are translated in EN/KO/UZ/RU. Preserved source active-pill/card-border/icon-color transitions and selected-panel mounting behavior; supplied source has no separate panel animation engine. Added no dependencies and no unsupported service guarantees. Removed old shopping-benefits styles, added the scoped desktop `_services.scss` partial and responsive rules in mobile `_homepage.scss`, wired through existing SCSS entry points. Footer code/styles, backend and other homepage components remain untouched.

Verification: `yarn typecheck`, targeted ESLint, all three `yarn test:i18n` tests, `yarn build` and `git diff --check` passed. Build used explicit local public API URLs and generated 104 static locale pages. Final stylesheet specificity adjustment for reduced-motion tabs and data-formatting cleanup were subsequently typechecked/linted and browser-verified. Browser checked all categories at 390/768/1024/1440px in light/dark themes with three cards and no horizontal overflow; all four languages and wrapped Russian mobile tabs were tested. Verified arrow/Home/End automatic selection, card/icon hover color change, zero-duration reduced-motion transitions, real Help Center navigation, all configured card URLs, existing-chat open/already-open behavior and exactly one chat instance. Footer still has one canvas; its source/styles/dependency files have no diff. Reviewed desktop/tablet/mobile/dark screenshots. Backend localhost:3002 was unavailable; live data and chat messaging were not tested. No publication/deployment or full repository test suite was run for this UI change.

## 2026-11-30 — Remove the marked services badge and subtitle

Removed the small paw/PetNest badge and heading subtitle from Benefits, their unused SCSS and the unused services.description key in all four dictionaries. Removed the heading margin previously separating it from the badge. The heading, tabs/cards, actions, animations and footer are unchanged. Updated the current UI reference. Verification: `yarn typecheck`, targeted ESLint, all three `yarn test:i18n` tests and `git diff --check` passed. Browser verified absent badge/subtitle, retained heading/three active cards, tab switching and no overflow at 390/1440px in light/dark mode; screenshots were reviewed. No build/deployment performed for this small cleanup.

## 2026-11-30 — NotificationBell avatar popover

Replaced only the notification popover design with a local MUI/SCSS adaptation of the supplied Origin UI Notifications with Avatars source. Preserved the existing bell/badge, getMyNotifications/readNotification operations, authenticated Socket.IO notification refetching and destination routing. Added a minimal public-field getMember sender query, actual nickname/avatar rendering when available, initial/person fallbacks, localized relative timestamps, read/unread text and dot, mark-all via paginated reads plus sequential supported mutations, and translated loading/empty/error/retry states. Retained source fade/zoom/entrance/hover motion, semantic light/dark tokens and reduced-motion behavior without new dependencies. Scoped styles remain in the existing shared SCSS partial. Retained upstream MIT attribution/license. Notification state resets on account changes; mark-all stops further mutations if the signed-in member changes. Restored panel focus when the completed mark-all button disappears so Escape remains usable.

Verification: final `yarn typecheck`, targeted ESLint, all 32 existing `yarn test` cases (including the three i18n checks), `git diff --check` and `yarn build` passed. Build used explicit localhost:3002 public API URLs and generated 104 static locale pages. Isolated Playwright checks used synthetic session/GraphQL responses: 390/768/1024/1440px panel bounds in both themes, actual loaded synthetic avatar plus missing/broken-image fallbacks, nicknames, read/unread rows, all four localized headings/empty states, delayed loading, query error/retry recovery, zero-duration reduced motion, outside-click/Escape closing, mark-all across 31 entries/two pages (30 unread mutations), partial mutation failure preserving the failed unread row, successful retry, and existing FOLLOW navigation. Reviewed the settled dark desktop screenshot. Responsive checks reopen the panel after the existing header remounts across its mobile breakpoint. Unrelated mock payload warnings and refused backend socket requests occurred; no clean-console, live backend contract, live Socket.IO delivery, physical device or Safari verification is claimed. Backend resolver/DTO source and backend AGENTS.md were unavailable in the local checkout; new sender selections reuse fields already requested by the existing getMember frontend operation. The existing latest-30 badge/list limit is unchanged. Browser/server were stopped; no commit, deployment or publication.

## 2026-11-30 — Replace Hero preview with the supplied AI-generated cat

Replaced `public/img/hero-cat.png` with the user-supplied AI-generated silver tabby PNG, preserving all 1756×895 pixels and original bytes (SHA-256 `2bad9571a9b7b233ce7a6479a3dc095d7722a042352bb83751d1398817626374`). Removed Hero development/hostname/loading gates and the separate production background. Removed Git/Docker exclusions and added the PNG to the Git index. Consolidated desktop styles and put the existing mobile crop into the mobile SCSS rules; preserved the wave mask, buttons and animation code. Updated the asset provenance/permission decision, marking earlier Hero preview restrictions superseded.

Verification: final `yarn typecheck`, targeted Hero ESLint, `yarn build` (104 static locale pages, explicit localhost:3002 public API variables) and `git diff --check` passed. Production standalone serves the PNG with HTTP 200 and unchanged bytes. Docker inclusion was checked statically against `.dockerignore` and the existing public-directory COPY; no Docker build was run. Browser checks cover 390/768/1024/1440px and both themes; no horizontal overflow. Backend requests failed because localhost:3002 was unavailable; no live backend flow was tested. No commit, push or deployment.

## 2026-12-06 — Focused storefront usability and responsive polish

**Scope:** Audited the homepage, product catalog, help center and account screen. Retained the existing warm theme, MUI/SCSS architecture, animations, routing and data handlers. This is a focused catalog/support/accessibility improvement, not a full-site redesign or accessibility certification.

**Changed:**

- `scss/pc/product/_product.scss`: 44px favorite controls, two-line product titles with aligned minimum height, themed/padded result states, and a 210px sidebar/two-column grid at 761–1100px. Desktop remains three columns.
- `scss/mobile/_product.scss`: heading/filter spacing, sort-control sizing and themed filter disclosures at the existing 760px breakpoint.
- `StorefrontLayout.tsx`, shared storefront SCSS and all four dictionaries: a localized, keyboard-visible skip link to the focusable content wrapper.
- `pages/cs/index.tsx`, `Faq.tsx` and support SCSS: named help navigation with current-page semantics and visible selected/focus states; explicit FAQ question/answer relationships through MUI's region generation.

**Verification actually executed:**

- `yarn typecheck` passed after implementation and final component formatting.
- `yarn test`: all 32 tests passed (existing controlled regression suites, not live backend coverage).
- Targeted `yarn lint` passed for all changed TypeScript/TSX files. Unscoped `yarn lint` was interrupted because it traversed the pre-existing `.next-icloud-backup-*` generated tree; no full-project lint pass is claimed.
- Real Chromium via installed Playwright CLI against a local Webpack development server: initial homepage/catalog/help/account overflow audit at 390, 768, 1024 and 1440px found no horizontal document overflow.
- Catalog: 48 combinations across English/Uzbek/Korean/Russian, light/dark, and 390/760/761/768/1024/1440px. Browser-only synthetic GraphQL fixtures rendered six products (including sold-out and long-title cases). Verified column counts, 44px favorite buttons, applied theme and absence of document overflow. These fixtures do not prove backend integration or pricing correctness.
- Help center: 16 locale/viewport combinations at 390/768/1024/1440px under dark theme and reduced motion; verified document width, one current navigation link and four linked FAQ controls.
- Keyboard Tab revealed the skip link at the top of the viewport; Enter moved focus to `#main`. FAQ expansion and question/answer region linkage worked; Ask for help retained the guest sign-in prompt. Mobile filter disclosure opened. Submitted search and Best selling sort preserved their URL values and submitted search text across mobile-to-tablet resize.
- Reviewed tablet and Russian dark mobile screenshots; artifacts are in `output/playwright/`. Confirmed the user's existing `MyPetCard.tsx` edits remained byte-identical to the task-start snapshot. `git diff --check` passed.

**Limits:** Backend requests and public-chat connections failed locally; verified existing product error/retry presentation and used isolated browser fixtures for populated catalog layouts. Authenticated purchasing, likes, account operations and live chat delivery were not verified. No dependency installation, backend changes, production build, deployment or commit. No architectural change requiring a new decision record.

## 2026-12-06 — Premium storefront redesign

Implemented a shared storefront design system with Korean system fonts, semantic cream/beige surfaces, spacing and 10/12/16px radius tokens, subtle borders and panel shadows. Added visible desktop/mobile search using the existing route handler. Moved bestsellers and existing service information immediately after Hero. Refined product price/title hierarchy, pet card imagery, detail galleries, account/social availability presentation, profile/cart panels, support controls and checkout surfaces. Replaced pre-existing unsupported fixed delivery/return claims on product detail with existing seller-inquiry translations. Added localized footer help links. Preserved artwork, meaningful animations, session/data contracts and MyPetCard.tsx.

Verification: typecheck and source-scoped `yarn lint pages libs apollo tests scss/MaterialTheme` passed. All 32 regression tests passed; i18n suite passed 3/3. Production build passed. Final SCSS tablet/input refinements occurred after the build and were typechecked/browser-checked. No claim of a final rebuild after those two style changes.

Browser evidence: `output/playwright/premium/report.html`. Earlier 192 public-route checks across four languages and three widths had no horizontal overflow; their OS dark emulation did not change MUI's default light mode, so they are not dark-theme evidence. Subsequently 24 homepage checks explicitly set the application theme and confirmed actual light/dark DOM attributes with no overflow. Browser-only labeled catalog fixtures rendered six products at 390/768/1024/1440px without overflow. Forty synthetic product/pet detail, cart, checkout and profile checks covered those widths and both actual themes. An authenticated 768px header overflow of 3px was discovered and corrected; see tablet-recheck.txt for actual recheck results. Fixture writes were blocked; no order, payment or account mutation was submitted.

Limits: populated detail/account fixtures are Korean; other locale expansion was checked primarily through public screens and homepage. Real backend, auth, shipping, purchasing, payment, Socket.IO delivery, physical devices and Safari were not verified. Existing Liquid Glass content includes Korean-specific strings. Figma node context was not supplied, so no Figma canvas changes or 1:1 parity claim. No dependency/backend/AGENTS.md changes, commit, push or deployment.

Final recheck: all ten authenticated 768px fixture cases (five screens × light/dark) had zero horizontal overflow. Header search completed navigation to `/ko/product?text=...`; localized unavailable-provider labels were visible, signup switched correctly and the care dialog dismissed with Escape. Final report links were checked. Before screenshots are prior-audit captures, not newly generated task-start captures.


## 2026-12-06 — Fix social-login availability text overflow

Changed the account social options to one full-width grid row per provider and content-sized button heights (minimum 52px). Labels wrap within the available width; provider icons do not shrink. Removed the conflicting low-specificity social layout from the premium partial. No auth handlers or translations changed.

Verification: yarn typecheck and git diff --check passed. Playwright measured all 36 labels inside their button rectangles across KO/EN/UZ/RU at 390/768/1440px; document overflow was zero in all 12 cases. Screenshots: output/playwright/social-fix-{390,768,1440}.png. Backend was unavailable; no login submission or build performed.

## 2026-12-06 — Premium dark-mode redesign

Updated only the shared dark palette and a dark-scoped SCSS integration layer. Charcoal surfaces, warm orange controls, readable text, stronger input boundaries, semantic status colors and restrained panel shadows now propagate through storefront, account, product/pet/community cards, help, profile, checkout, portals and admin styling. Refined header/navigation, chat contrast and checkout form surfaces without changing artwork, wave geometry, animation code, layouts, translations, business logic or light tokens. Source changes: `libs/theme/colors.ts`, `scss/pc/main.scss`, `scss/pc/shared/_dark.scss`; supporting stylesheet/design documentation updated.

Verification actually executed:

- `yarn typecheck`, targeted `yarn lint libs/theme/colors.ts`, `yarn test` (32/32), and `git diff --check` passed. SCSS compiled in the local Webpack development server. No production build or deployment was performed.
- Task-start and after screenshots: homepage, catalog, account and help at 390/768/1440px in light/dark (24 cases each). All 12 light cases retained identical sampled computed colors, borders, font sizes and heights. This is sampled style comparison, not a pixel-perfect certification of animation/video frames.
- Browser-only, explicitly synthetic read fixtures: catalog, product detail, pet detail, cart, checkout and profile at 390/768/1024/1440px in dark mode (24 cases). All reported zero horizontal document overflow and the expected dark theme. Mutation writes were disabled; no purchase/payment/account submission occurred.
- KO/EN/UZ/RU account/help at 390/1440px: all 16 dark cases reported zero overflow. Additional favorites/orders/my-pets empty states and pet-create form were visited with fixtures; product-create correctly retained the role gate. Guest route screenshots cover 27 route/state entries, including missing-ID and authentication/admin gates; populated restricted editors and admin data were not verified.
- Opened language dropdown, care dialog, chat, mobile drawer and empty notification panel. Verified dialog/drawer #1E1E1E surface and #F5F5F5 text, semantic info-alert #1C2934/#A6C6DF, keyboard-visible skip-link outline and Enter focus transfer to `#main`.
- Flat token contrast calculations are saved in `contrast.json`; primary/card text 15.29:1, secondary/card 6.61:1, CTA 8.79:1 and control outlines/card 3.37:1. These do not certify every rendered state.

Evidence: [Uzbek report with before/after and fixture labels](../../output/playwright/dark-redesign/report.html). Screenshots/logs remain in `output/playwright/dark-redesign/`.

Limits: local backend/Socket.IO/public chat connections were unavailable, so live commerce and notification delivery remain unverified. Development-only recoverable hydration overlays were observed around the unchanged dynamic footer and missing-ID order detail during repeated navigation; reloading cleared the pet form overlay. No claim is made that those existing rendering paths are fixed. Member detail was rechecked with the existing `id` query key and synthetic data; it reported zero overflow at 1440px. Simulated Korean customer judgments are design interpretations, not real customer research. No component logic, MyPetCard, backend, dependencies, AGENTS.md, commits, push or deployment changed.

## 2026-12-31 — My Profile settings layout

Reworked `MyProfile.tsx` into a single responsive form with a compact avatar, heading/subtitle, Cancel/Save actions, a photo-update row, and left-label/right-field rows. Removed the pastel cover and its overlap spacing after visual review. Cancel restores unsaved profile values from the loaded member record. Kept the existing profile query/update mutation and the profile image upload contract, timeout, validation, preview, localized errors and loading-state cleanup. Reused existing translations; no new profile data fields, backend changes or dependencies.

Verification: `yarn typecheck` passed; `yarn lint` completed with 0 errors and three warnings in existing generated Playwright verification files; `yarn test` passed (32/32); `yarn build` passed using the three API URLs already specified in `compose.prod.yml`; `git diff --check` passed. The build failure without environment variables was caused by the production guard in `libs/config.ts`; the repository has no local `.env*` file, and no source configuration or URL was changed. An escalated read-only request to the local route returned HTTP 200, but the browser access host is unavailable, the Playwright CLI could not be fetched because registry DNS is unavailable, and Chrome’s CUA view showed a network-error blank page. Therefore the updated authenticated profile was not visually verified across locales, themes or viewport sizes, and Cancel/Save/upload were not exercised in this turn. No profile data was submitted or changed.

## 2026-12-31 — My Favorites compact wishlist

Replaced the product and pet listing card grids on My Favorites with compact responsive rows, an accessible remove control, real prices and stock/listing status, and existing detail navigation. Product cart actions reuse the existing authenticated `ADD_TO_CART` mutation and cart counter; products with multiple variants open the product detail option flow, and unavailable products cannot be added. Added localized table labels in English, Korean, Uzbek and Russian. Removed the old Favorites-only grid styles and separated the previous shared Favorites/Recently Visited selectors so this change does not alter shared product cards or the Recently Visited layout.

Verification: `yarn typecheck`, `yarn lint` (0 errors; three existing warnings in generated Playwright verification files), `yarn test` (32/32), `yarn test:i18n` (3/3), and `git diff --check` passed. The browser access host was unavailable and native Chrome did not expose a usable local app page, so rendered desktop/mobile, theme, locale, remove, and cart interactions were not browser-verified. No data mutations were submitted; no backend or dependencies changed.

## 2026-12-31 — Recently Visited compact rows

Replaced oversized Recently Visited product and pet cards with responsive rows that reuse My Favorites table, thumbnail, typography, status, action, and pagination styles. Product rows show real variant-based minimum price, rating/review count, active stock availability, detail navigation, the existing favorite mutation/refetch, and authenticated cart action. Pet rows show the real listing price or adoption status, localized listing status, and existing detail navigation. Extracted My Favorites add-to-cart handling into `useAddToCart` so both pages retain the same auth, variant-selection, availability, mutation, cart-counter, and feedback behavior. Added the localized rating column label to all four dictionaries. Preserved visit queries and pagination; no backend or dependencies changed.

Verification: `yarn typecheck`, `yarn lint` (0 errors; three existing warnings in generated Playwright verification files), `yarn test` (32/32), `yarn test:i18n` (3/3), and `git diff --check` passed. The browser access host was unavailable, so rendered responsive/theme checks and live favorite/cart interactions could not be verified in a browser. No favorite or cart data was changed during this task.

## 2026-12-31 — Mobile responsive refinement

Adapted the shared mobile header to use a compact expandable search control while retaining the existing search route behavior, theme toggle, notification control, drawer and fixed bottom navigation. Refined mobile hero typography, crop, spacing and CTA alignment for the existing locale-specific headline strings; small phones use a single Best Sellers card per row. Tightened small-screen product cards, product detail/reviews, profile fields/actions, Favorites and Recently Visited rows, account forms, cart, checkout, support forms, pet pages, drawer and bottom navigation. Changes are scoped to mobile styles except for the mobile-only header rendering and theme-aware browser status-bar color. Existing desktop styles were not edited by this task.

Verification: `yarn typecheck`, `yarn lint` (0 errors; three warnings in generated Playwright artifacts), `yarn test` (32/32), `yarn build` with the API configuration already present in `compose.prod.yml`, and `git diff --check` passed. Responsive source rules cover the requested small-width boundary, but exact browser rendering at 320, 375, 390, 393 and 430px, all locale/theme combinations, and authenticated account screens could not be visually verified: the CUA browser provider is unavailable, native Chrome’s screenshot/AX views disagreed about the active tab, and the existing Playwright wrapper stalled resolving its CLI through `npx`; no dependency was installed. No authenticated changes or commerce mutations were made.

## 2026-12-31 — Homepage Best Sellers product list

Replaced only the homepage Best Sellers use of the shared `ProductCard`/carousel with a dedicated card. The new four-column desktop grid uses consistent square product images, actual ratings and rating values, real product names/prices/descriptions, and full-width PetNest Add to Cart buttons. Favorites are removed from these homepage cards; Product Detail and other shared ProductCard usages remain unchanged. Multi-variant products navigate to their existing detail option flow; single-variant products reuse `useAddToCart`, and inactive or unavailable products cannot be added. Mobile uses the existing two-column layout and the narrowest breakpoint uses one column. No fabricated product copy or rating data was added.

Verification: `yarn typecheck` passed; `yarn lint` completed with zero errors and three warnings in pre-existing generated files under `output/playwright`; `yarn test` passed (32/32); the production `yarn build` passed using the API values already present in `compose.prod.yml`; `git diff --check` passed. The local dev server is listening, but the CUA browser access host returned “unavailable” when listing browsers and opening a fresh local tab; the native Chrome foreground page was unrelated to PetNest. Therefore the actual desktop/mobile rendered layout, light/dark appearance, and live cart interaction were not visually or functionally verified in a browser. No cart request or other data mutation was performed.

## 2026-12-31 — Homepage Community pet cards

Added a homepage-only PetCard variant with a consistent 4:3 photo, existing sale/adoption badge, pet name and price hierarchy, real breed/description/location/age/gender information, existing likes/views/seller details, and a full-width localized View Details link. The Community carousel shows one large card on narrow mobile, two at tablet widths, and three on desktop while keeping its existing gestures and navigation controls. Other PetCard uses keep their existing rendering and appearance. The detail action continues to use the existing pet route; no stock field was added because the current `Pet` contract has no stock value.

Verification: `yarn typecheck` passed after correcting the MUI/Next Link prop type; `yarn lint` completed with zero errors and three warnings in pre-existing generated Playwright verification files under `output/playwright`; `yarn test` passed (32/32); `git diff --check` passed. Browser access is unavailable in this environment, and the existing Playwright CLI wrapper stalled while resolving through `npx`, so desktop/mobile rendered layout, theme appearance, and interactions were not browser-verified. No backend or dependency changes were made.

## 2026-12-31 — Product listing filters and catalog cards

Redesigned only `/product`: the desktop filter controls are compact selectable buttons, and mobile filters use an accessible drawer. Catalog cards use consistent square images, real product type, review and rating data, available variant pricing, real descriptions when present, and a full-width theme-aware Add to Cart button. Existing category/type/text filters, sort, pagination, product detail navigation, cart hook and variant-option routing remain in use. The API inquiry does not support price range or minimum-rating fields, so those reference-only filters were not added. The product contract has no original-price or feature-attribute fields, so no fabricated values are shown. The shared ProductCard's non-catalog presentation is unchanged.

Verification: `yarn typecheck`, `yarn lint` (zero errors; three warnings in existing generated Playwright files), `yarn test` (32/32), `NEXT_PUBLIC_API_URL=http://localhost:3002 yarn build`, and `git diff --check` passed. Real Chromium browser checks at 320, 390, 430, 768 and 1440px showed two mobile/tablet cards per row, three desktop cards per row, and no document-wide horizontal overflow. Korean, English, Uzbek and Russian pages rendered with actual catalog data; category filtering, sort URL state, pagination and the mobile filter drawer were exercised. Dark mode rendered white Add to Cart controls with dark text; light mode retained the dark control. At 390px, the first row's Add to Cart buttons end above the existing chat launcher in the initial view. The shared launcher can still overlay page content as the visitor scrolls. A disposable cart mutation was not made, so authenticated server-side cart persistence was not tested.
