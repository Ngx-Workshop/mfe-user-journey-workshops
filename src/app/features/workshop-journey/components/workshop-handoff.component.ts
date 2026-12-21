import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Workshop } from '../models/workshop.models';
import { Entry, pathFor } from '../utils/path';
import { WorkshopProgressComponent } from './workshop-progress.component';

@Component({
  selector: 'ngx-workshop-handoff',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, WorkshopProgressComponent],
  template: `
    @let w = workshop();
    @let test = entry().kind === 'ASSESSMENT_TEST';
    @let complete = test && w.completedAssessmentIds.includes(entry().resourceId || '');
    <button class="studio__link" (click)="back.emit()">← Back to workshop roadmap</button> / {{ w.name }}
    <header>
      <span class="studio__label">{{ subject() }} / {{ test ? 'Assessment' : 'Practice' }}</span>
      <h1>{{ complete ? 'Checkpoint result' : test ? 'Workshop checkpoint' : 'Practice lab' }}</h1>
      <p class="studio__muted">
        {{
          complete
            ? 'You completed this checkpoint. Review your answers and score.'
            : test
              ? 'Show what you’ve learned.'
              : 'Put what you’ve learned into practice before the checkpoint.'
        }}
      </p>
    </header>
    <div class="studio__split">
      <section class="studio__card">
        <span class="studio__label">{{
          test ? (complete ? 'Completed' : 'Required checkpoint') : 'Optional lab'
        }}</span>
        <h2>{{ entry().name }}</h2>
        <p>
          {{
            test
              ? 'Your answers and results are available in Assessments.'
              : 'Open the coding workspace to start this lab or continue a saved attempt.'
          }}
        </p>
        @if (!complete) {
          <p>After you submit your assignment, you’ll return to this workshop automatically.</p>
        }
        <footer>
          <button class="studio__link" (click)="back.emit()">← Back to roadmap</button>
          @if (url() && !busy()) {
            <a
              mat-flat-button
              class="studio__action"
              [href]="url()"
              (click)="activity.emit({ url: url(), event: $event })"
            >
              {{ test ? (complete ? 'Review result' : 'Open checkpoint') : 'Open workspace' }} →
            </a>
          } @else {
            <span>{{ busy() ? 'Updating…' : 'Assignment unavailable' }}</span>
          }
        </footer>
      </section>
      <aside>
        <div class="studio__card">
          <h3>Your path</h3>
          <ngx-workshop-progress [workshop]="w" />
          <b>{{ w.viewedPageIds.length }} of {{ w.pageCount }} lessons seen</b>
          @if (next(); as page) {
            <p>
              <button class="studio__link" [disabled]="busy()" (click)="read.emit(page._id)">
                Continue: {{ page.name }} →
              </button>
            </p>
          }
        </div>
        <div class="studio__card">
          <span class="studio__label">Your workshop</span>
          <h3>{{ w.name }}</h3>
          <p>{{ w.completedAssessmentIds.length }} of {{ w.assessmentCount }} checkpoints complete</p>
          @if (w.status === 'completed') {
            <button class="studio__link" (click)="finish.emit()">Workshop complete →</button>
          }
        </div>
        <p class="studio__note">
          <span class="studio__label">If you leave now</span>Your saved lesson progress stays with you.
        </p>
      </aside>
    </div>
  `,
  styles: [
    `
      header {
        margin: 26px 0;
      }
      h1,
      h2,
      h3 {
        margin: 10px 0;
      }
      header p {
        font-size: 18px;
      }
      section {
        padding: clamp(18px, 3cqi, 34px);
      }
      p {
        margin-top: 12px;
      }
      aside div {
        padding: 20px;
        margin-bottom: 16px;
      }
      footer {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        justify-content: space-between;
        align-items: center;
        margin-top: 28px;
        border-top: var(--rule);
        padding-top: 20px;
      }
    `,
  ],
})
export class WorkshopHandoffComponent {
  readonly workshop = input.required<Workshop>();
  readonly entry = input.required<Entry>();
  readonly subject = input('');
  readonly url = input.required<string>();
  readonly busy = input(false);
  readonly activity = output<{ url: string; event: MouseEvent }>();
  readonly back = output();
  readonly read = output<string>();
  readonly finish = output();
  readonly next = computed(() => pathFor(this.workshop()).next);
}
