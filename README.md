# RoomFinder — local synthetic search

A React/Vite review workspace for comparing **invented** accommodation examples
by rent, area, type, amenity and simulated availability. Six local fixtures;
no real property listings, owner identities, addresses, reviews, verified badges,
payment or reservation flows. Details and favorites work locally; unknown IDs
do not fall back to another listing. All application routes are limited to
browse/search and sample details. Prior Figma pages/components are retained only
as disconnected historical design source, not active product functionality.

The old plaintext demo sign-in and fake message providers are disconnected and
removed. No login, signup, contact form or user credentials are collected. Use
“Clear old demo sign-in storage” to delete the old demo browser keys without
reading them. Favorites retain only allowed sample IDs in sessionStorage,
survive reload in the same tab and usually expire when it closes; duplicate or
opener tabs may begin with a copy. Clear favorites at any time. No external
photos/fonts or provider calls. Never enter personal details.

```sh
npm ci
npm test
npm run typecheck
npm run build
npm run dev
```

Node 24 for the TypeScript-native test runner. Local-only development bind,
no deployment. Future production gates: real listing verification/permission,
authenticated account/storage and privacy management, moderation/contact safety,
persistent owner boundaries, accessibility/browser tests and load/security review.
