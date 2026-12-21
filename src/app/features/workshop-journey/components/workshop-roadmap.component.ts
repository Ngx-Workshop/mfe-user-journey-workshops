import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Workshop } from '../models/workshop.models';
import { Entry, numberLabel, pathFor } from '../utils/path';
import { WorkshopProgressComponent } from './workshop-progress.component';

@Component({
  selector: 'ngx-workshop-roadmap',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, WorkshopProgressComponent],
  template: `
    @let w = workshop();
    @let path = route();
    <button class="studio__link" [disabled]="busy()" (click)="exit.emit()">← {{ back() }}</button> &nbsp;
    / &nbsp; Workshop roadmap
    <header class="studio__split">
      <div>
        <span class="studio__label">{{ subject() }} &nbsp; / &nbsp; Level {{ number(w.level) }}</span>
        <h1>{{ w.name }}</h1>
        <b
          >{{ w.pageCount }} {{ w.pageCount === 1 ? 'lesson' : 'lessons' }} · {{ w.assessmentCount }}
          {{ w.assessmentCount === 1 ? 'checkpoint' : 'checkpoints' }}</b
        >
      </div>
      @if (w.summary) {
        <p class="studio__note"><span class="studio__label">Workshop goal</span>{{ w.summary }}</p>
      }
    </header>
    <div class="studio__split">
      <section>
        <div class="roadmap__row">
          <h2>Lessons</h2>
          {{ w.viewedPageIds.length }} of {{ w.pageCount }} seen
        </div>
        <div class="studio__card roadmap__lessons">
          @for (p of path.lessons; track p._id) {
            @let next = path.next?._id === p._id;
            <button
              [attr.aria-current]="next ? 'step' : null"
              [disabled]="busy()"
              (click)="read.emit(p._id)"
            >
              <span class="roadmap__number">{{ number($index + 1) }}</span>
              <b>{{ p.name }}</b>
              @if (w.viewedPageIds.includes(p._id)) {
                <span class="studio__pill studio__pill--done">Seen</span>
              } @else {
                <small>{{ next ? 'Up next' : 'Not seen' }}</small>
              }
            </button>
          } @empty {
            <p>No lessons have been added yet.</p>
          }
        </div>
        <div class="roadmap__activities">
          @for (entry of path.activities; track entry._id) {
            @let lab = entry.kind === 'CODING_LAB';
            @let complete = !!entry.resourceId && w.completedAssessmentIds.includes(entry.resourceId);
            <article class="studio__card">
              <div class="roadmap__row">
                <span class="studio__label">{{ lab ? 'Practice' : 'Assessment' }}</span>
                <span class="studio__pill" [class.studio__pill--locked]="lab">{{
                  lab ? 'Optional' : complete ? 'Completed' : 'Not taken'
                }}</span>
              </div>
              <h3>{{ entry.name }}</h3>
              @if (!lab && !complete && path.next) {
                <p>Available after all {{ w.pageCount }} lessons</p>
              } @else if (entry.resourceId) {
                <button class="studio__link" [disabled]="busy()" (click)="details.emit(entry)">
                  {{ lab ? 'View lab details' : complete ? 'Review result' : 'View checkpoint' }} ↗
                </button>
              } @else {
                <p>Assignment unavailable</p>
              }
            </article>
          }
        </div>
      </section>
      <aside>
        <div class="studio__band">
          @if (w.status === 'completed') {
            <span class="studio__label">All requirements met</span>
            <h2>Workshop complete</h2>
            <button
              mat-flat-button
              class="studio__action studio__primary"
              (click)="finish.emit()"
              [disabled]="busy()"
            >
              Your learning →
            </button>
          } @else if (path.next; as page) {
            <span class="studio__label">Up next &nbsp; / &nbsp; Lesson {{ path.number }}</span>
            <h2>{{ page.name }}</h2>
            <button
              mat-flat-button
              class="studio__action studio__primary"
              [disabled]="busy()"
              (click)="read.emit(page._id)"
            >
              {{ w.status === 'available' ? 'Start' : 'Resume' }} lesson {{ path.number }} →
            </button>
          } @else if (path.pending; as test) {
            <span class="studio__label">Up next / Checkpoint</span>
            <h2>{{ test.name }}</h2>
            <button
              mat-flat-button
              class="studio__action studio__primary"
              [disabled]="busy() || !test.resourceId"
              (click)="details.emit(test)"
            >
              View checkpoint →
            </button>
          } @else {
            <h3>Lessons up to date</h3>
            <p>Refresh progress for the latest status.</p>
          }
        </div>
        <div class="studio__card">
          <h3>Your progress</h3>
          <ngx-workshop-progress [workshop]="w" />
          @if (w.assessmentCount) {
            <p>{{ w.completedAssessmentIds.length }} of {{ w.assessmentCount }} checkpoints completed</p>
          }
          <p class="studio__muted">
            Read every lesson and complete any assigned checkpoints. Practice labs are optional.
          </p>
        </div>
      </aside>
    </div>
  `,
  styles: [
    `
      header {
        margin: 24px 0;
        padding-bottom: 26px;
        border-bottom: var(--rule);
      }
      h1 {
        margin: 10px 0;
      }
      .roadmap__row,
      .roadmap__lessons button {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .roadmap__row {
        flex-wrap: wrap;
      }
      .roadmap__lessons {
        overflow: hidden;
        margin: 14px 0;
      }
      .roadmap__lessons button {
        width: 100%;
        text-align: left;
        min-height: 68px;
        padding: 12px 18px;
      }
      .roadmap__lessons button + button {
        border-top: var(--rule);
      }
      .roadmap__lessons button:focus-visible {
        outline-offset: -4px;
      }
      .roadmap__lessons button:hover,
      [aria-current] {
        background: var(--ngx-color-tint);
        color: var(--tint-ink);
      }
      .roadmap__number {
        font: 500 14px var(--ngx-font-mono);
        padding: 8px;
        border-radius: var(--ngx-radius);
        background: var(--ngx-color-surface-low);
        color: var(--ngx-color-text);
      }
      [aria-current] .roadmap__number {
        background: var(--ngx-color-action);
        color: var(--ngx-color-on-action);
      }
      b {
        flex: 1;
      }
      .roadmap__activities {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
        gap: 14px;
      }
      article,
      aside > div,
      .roadmap__lessons p {
        padding: 20px;
      }
      article h3 {
        font: 700 19px/1.4 var(--ngx-font-body);
        margin: 10px 0;
      }
      aside > div {
        margin-bottom: 16px;
      }
      .studio__band {
        padding: 26px;
      }
      aside h2 {
        margin: 14px 0 24px;
      }
      aside p {
        margin-top: 14px;
        font-size: 15px;
      }
    `,
  ],
})
export class WorkshopRoadmapComponent {
  readonly workshop = input.required<Workshop>();
  readonly subject = input('');
  readonly back = input('Your learning');
  readonly busy = input(false);
  readonly read = output<string>();
  readonly exit = output();
  readonly finish = output();
  readonly details = output<Entry>();
  readonly route = computed(() => pathFor(this.workshop()));
  readonly number = numberLabel;
}
