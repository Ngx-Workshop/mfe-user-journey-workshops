# Entry assessments · handoff

Deliver the assessment service before authoring, then the document service and progress policy before their consumers. Existing sections keep legacy access until linked.

Architecture and type checks passed. Both journey view model tests passed in jsdom. Eight unrelated layout checks require a browser. The sandbox blocks Google Fonts, so the offline build omits font inlining. Live deployment and database checks were outside the local test environment.

## Library subject return · 2026-12-24

The library includes the section ID in the assessment return path as `/workshops/overview?subject=<sectionId>`. It opens the library even when another workshop is active. The directory resolves the ID against the visible catalog and falls back to its first subject when the ID is absent from the catalog. Reader links retain workshop and page selection.

The architecture check passed. The Angular AOT suite under jsdom passed 26 tests. The same eight layout assertions failed on the unchanged branch because jsdom does not measure element dimensions. TypeScript and diff checks passed. ChromeHeadless stopped during test setup. The optimized build passed in an isolated copy with font inlining disabled because Google Fonts was unreachable.

A temporary Angular router test mounted both journeys with HTTP doubles. It selected locked GO after Angular, launched the linked assessment, submitted it, clicked Return to workshop, refreshed progress and showed GO with the Level 1 start action enabled. Both remotes must ship for new links to preserve the subject. Older links still open the default overview.
