import {
  ChangeDetectionStrategy,
  Component,
  computed,
  afterRenderEffect,
  input,
  output,
  untracked,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { NgxButton, NgxPanel } from '@tmdjr/ngx-workshop-design-system';
import {
  NgxEditorJs2ViewerComponent,
  type NgxEditorJsBlock,
  type NgxEditorJsBlockClients,
} from '@tmdjr/ngx-editor-js2';
import { NgxEditorJs2BlockquotesClientComponent } from '@tmdjr/ngx-editor-js2-blockquotes';
import { NgxEditorJs2CodemirrorClientComponent } from '@tmdjr/ngx-editor-js2-codemirror';
import { NgxEditorJs2ImageClientComponent } from '@tmdjr/ngx-editor-js2-image';
import { NgxEditorJs2MermaidjsClientComponent } from '@tmdjr/ngx-editor-js2-mermaidjs';
import { NgxEditorJs2MfeLoaderClientComponent } from '@tmdjr/ngx-editor-js2-mfe-loader';
import { NgxEditorJs2PanelClientComponent } from '@tmdjr/ngx-editor-js2-panel';
import { NgxEditorJs2PopQuizClientComponent } from '@tmdjr/ngx-editor-js2-pop-quiz';
import { WorkshopOutlineComponent } from './workshop-outline.component';
import { activityUrl } from '../utils/activity-url';
import { Workshop } from '../models/workshop.models';

@Component({
  selector: 'ngx-workshop-reader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, NgxEditorJs2ViewerComponent, WorkshopOutlineComponent, NgxPanel, NgxButton],
  template: `
    <section class="reader" aria-label="Active workshop">
      <div class="reader__crumbs">
        <button class="studio__link" (click)="roadmap.emit()" [disabled]="busy()">
          ← Workshop roadmap
        </button>
        <span>/ &nbsp; {{ workshop().name }}</span>
        <button
          mat-button
          ngxButton
          motion="none"
          surface="outline"
          (click)="exit.emit()"
          [disabled]="busy()"
        >
          Back to workshops
        </button>
      </div>
      <div class="reader__workspace studio__split">
        <aside>
          <span class="studio__label">Workshop outline</span>
          <h2>{{ workshop().name }}</h2>
          <ngx-workshop-outline
            [workshop]="workshop()"
            [pageId]="pageId()"
            [busy]="busy() || !!visitError()"
            [example]="example()"
            [assessmentUrl]="assessmentUrl()"
            [labUrl]="labUrl()"
            (read)="read.emit($event)"
            (assess)="assess.emit($event)"
            (activity)="activity.emit($event)"
          />
          <p class="studio__note">
            <span class="studio__label">How completion works</span>Read every lesson and complete the
            assigned checkpoints. Practice labs are optional.
          </p>
        </aside>
        <div class="reader__lesson">
          @if (current(); as lesson) {
            <p class="studio__label">LESSON {{ pageIndex() + 1 }} OF {{ pages().length }}</p>
            <h1>{{ lesson.name }}</h1>
          }
          @if (loading()) {
            <p role="status">Loading lesson…</p>
          }
          @if (error()) {
            <p role="alert">{{ error() }}</p>
            <button mat-button ngxButton motion="none" surface="outline" (click)="read.emit(pageId())">
              Retry lesson
            </button>
          }
          @if (blocks(); as lessonBlocks) {
            <ngx-panel
              class="reader__content"
              heading="Lesson content"
              eyebrow=""
              background="solid"
              role="article"
              aria-label="Lesson content"
            >
              <ngx-editor-js2-viewer [blocks]="lessonBlocks" [customClients]="blockClients" />
            </ngx-panel>
          }
          @if (current()) {
            <div class="reader__navigation" aria-label="Lesson navigation">
              <button
                mat-button
                ngxButton
                motion="none"
                surface="outline"
                [disabled]="busy() || pageIndex() <= 0"
                (click)="move(-1)"
              >
                Previous lesson
              </button>
              @if (next(); as entry) {
                @if (entry.kind === 'PAGE') {
                  <button
                    mat-flat-button
                    ngxButton
                    motion="none"
                    [disabled]="busy() || loading() || !!error() || !!visitError()"
                    (click)="read.emit(entry._id)"
                  >
                    Continue: {{ entry.name }}
                  </button>
                } @else if (entry.kind === 'ASSESSMENT_TEST' && example()) {
                  <button
                    mat-flat-button
                    ngxButton
                    motion="none"
                    [disabled]="busy()"
                    (click)="assess.emit(entry.resourceId!)"
                  >
                    Continue: {{ entry.name }}
                  </button>
                } @else if (nextUrl(); as href) {
                  @if (busy() || loading() || error() || visitError()) {
                    <button mat-flat-button ngxButton motion="none" disabled>
                      Continue: {{ entry.name }}
                    </button>
                  } @else {
                    <a
                      mat-flat-button
                      ngxButton
                      motion="none"
                      [href]="href"
                      (click)="activity.emit({ url: href, event: $event })"
                      >Continue: {{ entry.name }}</a
                    >
                  }
                }
              } @else {
                <button
                  mat-flat-button
                  ngxButton
                  motion="none"
                  [disabled]="busy()"
                  (click)="exit.emit()"
                >
                  Back to workshops
                </button>
              }
            </div>
          }
          <div class="reader__completion" aria-live="polite">
            @if (!example() && workshop().assessmentCount > 0 && !workshop().assessmentsCompleted) {
              <p>
                After you submit your assignment, you’ll return to this workshop automatically. Your
                progress updates when you return.
              </p>
            }
            <p>{{ workshop().viewedPageIds.length }} / {{ workshop().pageCount }} pages seen</p>
            <p>
              {{
                workshop().assessmentsCompleted
                  ? 'Assessments completed'
                  : 'Complete the workshop assessments to finish'
              }}
            </p>
            @if (workshop().status === 'completed') {
              <p>Workshop complete. Your available workshops have been updated.</p>
              <button mat-flat-button class="studio__action" [disabled]="busy()" (click)="finish.emit()">
                Your learning →
              </button>
            } @else {
              <p>
                This workshop completes automatically once you have seen every page and completed its
                assessments.
              </p>
            }
            @if (visitPending()) {
              <p role="status">Saving page progress…</p>
            }
            @if (visitError()) {
              <p role="alert">{{ visitError() }}</p>
              <button
                mat-button
                ngxButton
                motion="none"
                surface="outline"
                (click)="seen.emit(pageId())"
                [disabled]="visitPending()"
              >
                Retry saving progress
              </button>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .reader {
        min-width: 0;
      }
      .reader__crumbs {
        display: flex;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
        margin-bottom: 18px;
        font-size: 14px;
        color: var(--muted);
      }
      .reader__crumbs button:last-child {
        margin-left: auto;
      }
      aside {
        grid-column: 2;
        grid-row: 1;
        min-width: 0;
      }
      aside > span {
        padding: 18px 18px 4px;
        background: var(--panel);
        border: var(--rule);
        border-bottom: 0;
        border-radius: var(--card-radius) var(--card-radius) 0 0;
      }
      aside h2 {
        font-size: var(--card-title);
        padding: 0 18px 16px;
        background: var(--panel);
        border-inline: var(--rule);
      }
      .studio__note {
        margin-top: 16px;
      }
      .reader__lesson h1 {
        margin: 10px 0 18px;
      }
      @container (max-width:880px) {
        aside {
          grid-column: 1;
          grid-row: 2;
        }
      }
      .reader__lesson {
        min-width: 0;
      }
      .reader__content {
        margin-block: 24px;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .reader__navigation {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
      }
      .reader__navigation a,
      .reader__navigation button {
        height: auto;
        min-height: 40px;
        max-width: 100%;
        white-space: normal;
        overflow-wrap: anywhere;
        text-align: left;
      }

      .reader__completion {
        display: grid;
        justify-items: start;
        gap: 12px;
        padding-top: 20px;
        border-top: var(--rule);
        margin-top: 1rem;
      }
      .reader__completion p {
        margin: 0;
        line-height: 1.6;
      }
      .reader__reference {
        padding: 0.5rem;
      }
    `,
  ],
})
export class WorkshopReaderComponent {
  protected readonly blockClients: NgxEditorJsBlockClients = {
    NgxEditorJs2BlockquotesComponent: NgxEditorJs2BlockquotesClientComponent,
    NgxEditorJs2CodemirrorComponent: NgxEditorJs2CodemirrorClientComponent,
    NgxEditorJs2ImageComponent: NgxEditorJs2ImageClientComponent,
    NgxEditorJs2MermaidjsComponent: NgxEditorJs2MermaidjsClientComponent,
    NgxEditorJs2MfeLoaderComponent: NgxEditorJs2MfeLoaderClientComponent,
    NgxEditorJs2PanelComponent: NgxEditorJs2PanelClientComponent,
    NgxEditorJs2PopQuizComponent: NgxEditorJs2PopQuizClientComponent,
  };
  readonly workshop = input.required<Workshop>();
  readonly assessmentUrl = input.required<string>();
  readonly labUrl = input.required<string>();
  readonly pageId = input('');
  readonly blocks = input<NgxEditorJsBlock[] | null>(null);
  readonly loading = input(false);
  readonly error = input('');
  readonly busy = input(false);
  readonly read = output<string>();
  readonly seen = output<string>();
  readonly assess = output<string>();
  readonly activity = output<{ url: string; event: MouseEvent }>();
  readonly example = input(false);
  readonly visitPending = input(false);
  readonly visitError = input('');
  readonly exit = output();
  readonly roadmap = output();
  readonly finish = output();
  readonly entries = computed(() =>
    this.workshop()
      .workshopDocuments.slice()
      .sort((a, b) => a.sortId - b.sortId)
  );
  readonly pages = computed(() => this.entries().filter((p) => p.kind === 'PAGE'));
  readonly pageIndex = computed(() => this.pages().findIndex((p) => p._id === this.pageId()));
  readonly current = computed(() => this.pages()[this.pageIndex()] ?? null);
  readonly next = computed(
    () =>
      this.entries()
        .slice(this.entries().findIndex((e) => e._id === this.pageId()) + 1)
        .find(
          (e) =>
            e.kind !== 'ASSESSMENT_TEST' ||
            !e.resourceId ||
            !this.workshop().completedAssessmentIds.includes(e.resourceId)
        ) ?? null
  );
  readonly nextUrl = computed(() => {
    const entry = this.next();
    return entry
      ? activityUrl(
          entry.kind === 'CODING_LAB' ? this.labUrl() : this.assessmentUrl(),
          entry.kind === 'CODING_LAB' ? 'lab' : 'test',
          entry.resourceId
        )
      : null;
  });
  move(offset: number) {
    const page = this.pages()[this.pageIndex() + offset];
    if (page) this.read.emit(page._id);
  }

  constructor() {
    let previous: NgxEditorJsBlock[] | null = null;
    afterRenderEffect(() => {
      const blocks = this.blocks();
      const loading = this.loading();
      const pageId = this.pageId();
      if (!blocks) {
        previous = null;
        return;
      }
      if (!loading && blocks !== previous) {
        previous = blocks;
        untracked(() => this.seen.emit(pageId));
      }
    });
  }
}
