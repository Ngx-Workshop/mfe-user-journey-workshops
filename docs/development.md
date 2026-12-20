# Development and verification

## Build toolchain compatibility

Keep `@angular-devkit/build-angular` pinned to `21.2.26` and the npm webpack
override at `5.105.2`. Builder `21.2.28` uses webpack `5.112.0`, whose federation
identifiers break `license-webpack-plugin@4.0.2` with an undefined `trim` error.
Both pins keep one compatible webpack runtime. Keep license extraction enabled;
validate a normal production build and non-empty `3rdpartylicenses.txt` before
removing these pins after an upstream fix.
Regenerate the lockfile with CI's Node 22/npm 10, then verify with `npm ci`;
npm 11 can omit optional peer entries required by npm 10.

Use Node 22 (CI baseline) and the committed lockfile. Private registry access may
be needed for npm ci; no sibling repository is required.

| Purpose | Command | Notes |
| --- | --- | --- |
| Install | `npm ci` | Uses existing dependency versions |
| Architecture | `npm run check:architecture` | Folder/API/state/inline/BEM/typed-code guard; >230 component lines requests review |
| Dev server | `npm start` | Port 4201; no backend supplied |
| Local bundle | `npm run dev:bundle` | Production watch + static CORS server; avoid competing servers |
| Build | `npm run build` | Production federation bundle |
| Isolated build | `npm run build -- --output-path dist/starter-verification` | Avoid overwriting an existing watcher output |
| Tests | `npm test -- --watch=false --browsers=ChromeHeadless` | HTTP doubles; set CHROME_BIN when needed |
| Types | `npx tsc --noEmit --noUnusedLocals --noUnusedParameters -p tsconfig.app.json` | Source types/unused symbols |

Specs are under testing/app, mirroring src/app; synthetic DTOs live in
testing/fixtures. See [testing guide](../testing/README.md) for focused commands.

## Verification and automation

Architecture checks complement compiler/tests and do not replace full lint or code
review. The lightweight script checks explicit source conventions, not every
semantic dependency. CI runs architecture checks, ChromeHeadless tests and a
production build. Deployment also runs the architecture guard before building.
Auth/gateway/host integration must be verified separately with test records.
No end-to-end framework or general-purpose lint dependency is introduced.

The active deployment workflow is `.github/workflows/deploy.yml`. It deploys on
pushes to `main` and supports manual `workflow_dispatch` runs on `main`; other
branches do not deploy. `.ngx-workshop/workflows/deploy.yml` is the stored CLI
template, not a workflow GitHub executes. Keep these triggers aligned when
regenerating the CLI-managed workflow. Deployment requires `MFE_DROPLET_IP`,
`MFE_SSH_PRIVATE_KEY`, and `MFE_SSH_HOST_FINGERPRINT` repository secrets.

For UI changes inspect loading/empty/error/success states, keyboard form submission,
validation, dialog retry and narrow layouts. Static bundle serving does not proxy
/api; supply an explicit local gateway or synthetic fixtures. Host development
uses the platform's session-local remote override for localhost:4201/remoteEntry.js.
Standalone appConfig is not installed by host remote loading.

## Historical starter limits and repairs

The obsolete title test, component API coupling, missing subscription teardown,
optimized Angular federation initialization, missing standalone Material theme,
double-slash detail URLs, unsafe casts, partial-address acceptance and false/blank
update omission are repaired. Save failures retain the editor and its values.
The generated DTO does not support removing a stored address; blank address edits
preserve it and the UI explains this. No auth policy, producer change, deployment
or live-data test is part of this starter upgrade.

See [001 handoff](../specs/001-mvvm-starter/handoff.md) for actual results and limits.


## Workshop progression example (2026-10-10)

The App entry now renders workshop progression. From `service-user-metadata`, run
`npm run start:workshop-example` with local Mongo running. This watches the service on port 3004, binds loopback and uses the isolated `user_metadata_local` database. The current local remote static server on port 4201 serves the rebuilt bundle. With the existing workshop remote override, open:

https://beta.ngx-workshop.io/workshops/hello-world?workshopExample=local

Take the sample initial assessment; finish both Angular level 1 workshops with the explicit completion checkbox to reveal level 2. RxJS remains gated independently. Refresh/reload resumes persisted state. Reset local example replays only this synthetic learning progress. The local service is left running after implementation. Restart it with the command above if needed.

`npm run test:workshop-example:http` in service-user-metadata exercises real HTTP and local Mongo; it resets only sample progress and leaves level 2 unlocked. Remote ChromeHeadless tests use HTTP doubles. Backend live catalog needs the new service version and configured upstream APIs. A live 404 currently shows an integration message and offers the explicit local example.

Builds can warn that the retained starter feature files are unused; they are no longer rendered. See [002 handoff](../specs/002-workshop-progression/handoff.md) for final evidence and live rollout limits.

Standalone example (no hosted sign-in needed): http://localhost:4201/?workshopExample=local

## Workshop page viewer
Lesson pages use the `@tmdjr/ngx-editor-js2` 21.0.11 read-only viewer. Header and
Paragraph are built in; exact shell-matched Block clients cover blockquotes,
CodeMirror, images, Mermaid, embedded MFEs, panels and pop quizzes. Unknown types
show a safe unsupported-block placeholder. Empty pages show an explicit paragraph
placeholder and malformed serialized blocks use the existing lesson error/retry
state. The MFE client is registered without a resolver, so saved embeds show
`Embedded component not enabled.` and cannot load arbitrary remotes. Enabling
embeds requires an explicit allowlist keyed by the complete saved
URL/remote-name/exposed-module tuple.

## Design-system checks

The exact official design-system 21.0.11 dependency requires all four Angular
peers at 21.1.0. Install scripts are disabled for this addition; preserve existing
optional lock entries and dependency order. `testing/app/design-system.spec.ts`
covers the released lesson panel, read-only client mappings and seen lifecycle,
heading/article semantics, busy/back intent, and ready/in-progress/
completed status labels. Run it with the existing journey/state/reader tests:

```sh
npm test -- --watch=false --browsers=ChromeHeadless
npm run check:architecture
npm run build -- --output-path dist/design-system-verification
```

Standalone emits one full package theme; federation inherits the host and exposes
no global stylesheet. Workshop shell scoped dark uses Neon defaults; scoped light
uses inherited legacy colors. Exact Storybook light/family parity awaits the host
root migration and broader regressions. Read-only lesson code uses the published
CodeMirror client.

## Automatic workshop completion
The checkbox and complete command were removed. Seen pages are saved after successful decoding/rendering; failures do not count and progress writes offer retry. The local Components workshop now has two pages and a separate assessment. Reset the isolated example, take the initial assessment, visit both pages, then take Component assessment: completion updates automatically. Live users return from the assessment journey and refresh progress. Old self-attested completions may require revisiting pages. Active tests exclude obsolete example-document specs and their fixture because those runtime source files were removed; default npm test now runs the workshop journey tests. Generated contract 0.0.53 is installed from vendor and has not been published.

## Continuity verification — 2026-10-11

12 ChromeHeadless tests and an isolated optimized build passed for this checkout. Synthetic desktop (1366px) and phone (390px) browser previews had no page errors or horizontal overflow. See [handoff](../specs/003-workshop-continuity/handoff.md) for evidence and the pending signed-in shell walkthrough. Use `/workshops/overview` for workshop returns; earlier `hello-world` workshop examples are outdated. Standalone lab providers now register exported Routes; cross-remote return paths still require host routing.

### Learner overview
The local preview switch/reset controls were removed. Developers may still opt in using `?workshopExample=local`; sample assessment tests access the scoped VM rather than a learner-facing switch. Current workshop suite: 14 passing ChromeHeadless tests, plus synthetic overview browser checks at 1366px/390px. Completed workshop Retake is a preserved-progress review from the first lesson.

### Hero motion
The hero uses right-weighted theme-token embers with a smooth leftward fade and artwork sway, with a pause toggle and reduced-motion support. Run its focused tests using `npm test -- --watch=false --browsers=ChromeHeadless --include='../testing/app/features/workshop-journey/components/workshop-hero.component.spec.ts'` (3 passing tests). Browser checks cover desktop/tablet/phone density, tablet artwork scaling, runtime theme changes and motion preferences; see the [continuity handoff](../specs/003-workshop-continuity/handoff.md). The optimized inline hero style is 5.84kB: production builds warn against the 4kB style budget but pass the unchanged 8kB limit. Its cohesive component-size exception is recorded in the feature plan.

### Shared hero package

The workshop hero uses `@tmdjr/ngx-shared-headers` 21.0.2 installed from
`vendor/tmdjr-ngx-shared-headers-21.0.2.tgz`. `npm ci` works with this archive
without a shared-library checkout. Library source changes require rebuilding and
packing a new version, replacing the vendor archive and updating the dependency
and lockfile. Registry publication and switching to a registry version are release
steps. The focused hero command above now verifies the content wrapper against
the packaged component. Extraction verification: 4 library tests, 17 remote
ChromeHeadless tests, producer/consumer production builds, types and architecture
checks passed. Existing component-size notices remain advisory.

The independent-visuals follow-up adopts shared headers 21.0.3 from
`vendor/tmdjr-ngx-shared-headers-21.0.3.tgz`, superseding 21.0.2 above. Library suite
has 6 passing tests; workshop suite retains 17 passing tests. Both producer and
remote production builds, source types and architecture checks pass. The focused
hero suite additionally verifies computed pause state for the projected embers
and artwork. See [004 handoff](../specs/004-shared-journey-hero/handoff.md).
