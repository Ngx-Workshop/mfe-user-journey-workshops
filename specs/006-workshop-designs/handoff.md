# Workshop learning studio handoff

The public entry points and backend contracts are unchanged. The shell controls
Academy and Rewind in light and dark modes. In standalone mode Academy Light
is the default. The learning view initially features an in-progress workshop
when present. The catalog has no last-opened timestamp, so the first active
workshop in service order wins until the learner chooses another.

The library filters all subjects before pagination. In the reader, activity
details retain the current page for return. The roadmap has no page selection
and never writes a visit. The read-only editor, serial visit saves and retry
remain intact. Assessment questions, scores and result review are owned by
the assessment remote. Coding Labs owns the workspace and saved attempts.
Figma samples of scores, estimates and unavailable titles are omitted.

## Verification

- Architecture check, TypeScript spec compilation and production build.
- Chrome with Jasmine and the HTTP testing backend, including 81 subjects,
  search beyond the first page, Resume without start, both activity targets,
  lesson return, retry and completion.
- Local production preview with synthetic progress and 80 subjects. Inspected
  Academy Light and Rewind Dark on desktop and both other variants at 390px.
  Checked placement, reader, roadmap and practice handoff without live writes.

## Component size review

App holds remote-scoped learner variables and shared primitive styles.
WorkshopJourneyComponent composes the mutually exclusive screens and restores
focus. WorkshopLearningComponent keeps the featured card, filters and grid
together. WorkshopSectionComponent renders the states of one subject and its
ordered levels. WorkshopReaderComponent keeps the editor registry, outline,
navigation and render-to-visit lifecycle together. Their inline templates and
styles account for the architecture size advisories. HTTP and navigation
orchestration stay in the API, store and scoped view model.

## Lesson footer cleanup

The outline shows lesson progress and checkpoint status. The reader no longer
repeats those details or return instructions below navigation. Save feedback,
retry and the confirmed completion action remain available.

All 35 browser tests passed with simulated HTTP responses, including the final
lesson before a required checkpoint. Architecture and TypeScript checks passed.
The isolated optimized build passed with external font inlining disabled.
