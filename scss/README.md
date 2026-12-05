# Stylesheet organization

- `app.scss` loads the global reset and theme controls.
- `_variables.scss` exposes semantic theme colors and shared dimensions.
- `pc/main.scss` loads desktop shared styles, page styles and chat.
- `pc/shared/` contains header, notifications and storefront navigation/buttons/footer. `_fuzzy-critter-footer.scss` owns the original 3D footer layout/theme/state styles; mobile layout overrides live in `mobile/_footer.scss`.
- `pc/admin/` separates admin layout, lists and dashboard styles.
- `pc/homepage/` contains homepage base/tablet styles and animations, including About and Pet Care Tips partials.
- `mobile/_homepage.scss` contains the About and Pet Care Tips overrides at the existing 760px breakpoint.
- `pc/_chat.scss` contains the chat palette, launcher, panel, messages and composer.
- `mobile/main.scss` loads responsive overrides and mobile page styles.
- `mobile/_bottom-nav.scss` owns the bottom navigation and its reserved page space. Mobile chat offsets remain in `pc/_chat.scss` and use the same height variable.

Keep one declaration per line, use tabs for indentation, and leave a blank line between selector blocks. Keep related states (`:hover`, `:focus-visible`, modifiers) beside their component rules. Preserve the `@use` order: shared desktop styles come before page styles, and mobile overrides load after desktop styles in `_app.tsx`.

Theme colors belong in the existing semantic CSS variables. Component-specific accents, such as the chat palette, stay scoped to that component.

Follow [AGENTS.md Strict SCSS Architecture](../AGENTS.md#strict-scss-architecture): application SCSS/CSS belongs under `scss/`. Do not create stylesheets in routes or component folders. Load homepage partials once with `@use` through the desktop/mobile entry points and keep section/animation names scoped.

Premium storefront: `_design-tokens.scss` loads before the reset; `pc/shared/_premium.scss` and `mobile/_premium.scss` apply the unified storefront typography, controls and surfaces after existing domain styles. Shared light/dark colors remain in `libs/theme/colors.ts`.

Dark refinements: `pc/shared/_dark.scss` loads after the desktop premium layer and scopes every rule under `[data-mui-color-scheme='dark']`. It covers shared surfaces, MUI portals, outlined inputs, semantic alerts, chat, checkout and admin navigation. It contains no layout breakpoint changes; existing mobile overrides remain authoritative. Palette HEX values stay in `darkColors`, shared by SCSS variables and MUI. Preserve light tokens and artwork/animation implementations when extending this layer.
