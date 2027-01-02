# RoomFinder product UI review

Original clay-colored house mark and a warm, compact workspace with responsive split filters/results. The cards use local SVG type illustrations rather than misleading property photos. Existing six fictional fixtures remain unchanged. The new UI separates browse and saved navigation, clears unrelated filters when changing these top-level views, presents rent/deposit consistently, and calculates an explicitly illustrative first month + deposit total in the detail view. Search, budget, type, amenities, sample-availability and sort filters remain the same. Favorites retain only sample IDs in the browser tab's existing sessionStorage; no login, messaging, bookings, contacts, real property, payment, network or owner information is collected. Legacy credential cleanup remains explicit and deletes only the previously known keys without reading them.

References: [Housing.com property-search help](https://support.housing.com/support/solutions/articles/4000200975-how-to-find-a-property-on-housing-com-) for locality/type/filters hierarchy; [Zillow advanced-search guide](https://www.zillow.com/learn/zillow-advanced-search/) for saved/browse separation and comparable costs. No site imagery, copied UI, live listings, code or verified-home claims. VentureOS V2 is a quality reference, not a template. SVG is local, app uses system fonts, and motion is intentionally absent.

## Verify

Run npm ci --ignore-scripts; npm test; npm run typecheck; npm run build. Serve the built app locally with npm exec -- vite preview --host 127.0.0.1 --port 43131. Run python tests/browser_smoke.py with a local Chromium executable (CHROMIUM_EXECUTABLE) or Playwright-installed Chromium. Review checks cover clean desktop, 390px mobile and reduced-motion contexts; keyboard skip, matching locality/budget, saved-state persistence, actual fixture arithmetic, invalid route and reset, no external requests, horizontal overflow or uncaught page error. Local screenshots written only to temporary filesystem. CI uses a locally validated pinned isolated browser package, not an application dependency.

This is a reviewer branch stacked on existing PR #1. A real rental marketplace requires authentic inventory, rights/permissions, privacy-safe accounts and messaging, and live moderation; not activated or claimed here.

Local verification: six existing Node tests, TypeScript, Vite production build, and real Chromium desktop/mobile/reduced-motion checks all passed. The screenshots were reviewed; no live listings or provider requests were made.
