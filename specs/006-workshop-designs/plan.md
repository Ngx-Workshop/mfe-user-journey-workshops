# Implementation plan

Retain App, Routes, the progress API and singleton store. Extend the scoped JourneyViewModel for learning, catalog, roadmap and assignment transitions. Use typed OnPush components under src/app/features/workshop-journey/components, inline templates, scoped Material styles, the published 21.0.13 tokens and local Figma artwork. Keep the read-only editor and preserve visit ordering. Reuse the existing return URL contract. No producer deployment is required.

Verify FR-001–004 with mirrored component and HTTP tests, architecture checks, production federation build and browser checks. Never start a live workshop for verification. Replace obsolete animation assertions with themed artwork and catalog tests.
