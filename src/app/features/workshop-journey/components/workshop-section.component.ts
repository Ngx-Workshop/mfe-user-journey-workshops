import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { NgxButton, NgxStatus } from '@tmdjr/ngx-workshop-design-system';
import { SectionProgress, Workshop } from '../models/workshop.models';
import { WorkshopArtComponent } from './workshop-art.component';
import { numberLabel } from '../utils/path';

@Component({
  selector: 'ngx-workshop-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, NgxButton, NgxStatus, WorkshopArtComponent],
  template: `
    <section class="section studio__card" [attr.aria-label]="section().title">
      <header>
        <div>
          <span class="studio__label">{{ completed() ? 'Subject' : 'Selected subject' }}</span>
          <h2>{{ section().title }}</h2>
          @if (!completed() && section().assessmentCompleted) {
            <p class="studio__muted">
              Workshops are grouped by level. Completion is tracked per workshop.
            </p>
          }
        </div>
        @if (section().assessmentCompleted) {
          <span class="studio__pill studio__pill--done"
            >{{ section().completedCount }} of {{ section().totalCount }} completed</span
          >
        } @else if (section().totalCount) {
          <span class="studio__pill studio__pill--locked">Workshops locked</span>
        }
      </header>
      <div class="section__body">
        @if (!section().totalCount) {
          <p>No workshops yet. Check back for new lessons.</p>
        } @else if (!section().assessmentCompleted) {
          <div class="section__placement">
            <ngx-workshop-art kind="locked-icon" />
            <div>
              <h3>Initial assessment required</h3>
              <p>Complete the initial assessment to unlock {{ section().title }} workshops.</p>
            </div>
            @if (example()) {
              <button
                mat-flat-button
                ngxButton
                motion="none"
                [disabled]="busy()"
                (click)="assess.emit(section().sectionId)"
              >
                Take initial assessment
              </button>
            } @else if (section().assessmentAvailable) {
              <a
                mat-flat-button
                class="studio__action"
                [href]="assessmentUrl()"
                (click)="activity.emit({ url: assessmentUrl(), event: $event })"
                >Start assessment test</a
              >
            } @else {
              <p>No initial assessment is available yet.</p>
            }
          </div>
        } @else {
          @for (group of levels(); track group.level) {
            @for (item of group.workshops; track item._id) {
              @let started = item.status === 'in-progress';
              <article class="section__row" [class.section__row--active]="started">
                <div class="studio__label">
                  {{ completed() ? 'Seen' : 'Level'
                  }}<strong>{{ completed() ? '✓' : number(group.level) }}</strong>
                </div>
                <div>
                  <h4>{{ item.name }}</h4>
                  @if (completed()) {
                    <p>Review the material or retake the workshop.</p>
                  } @else if (started) {
                    <p>
                      {{ item.viewedPageIds.length }}/{{ item.pageCount }} pages seen
                      @if (!item.assessmentsCompleted) {
                        <b> · Assessment pending</b>
                      }
                    </p>
                  } @else {
                    <p>{{ item.summary || 'This workshop is unlocked and ready to start.' }}</p>
                  }
                </div>
                <div class="section__commands">
                  <ngx-status
                    [tone]="completed() ? 'success' : started ? 'warning' : 'info'"
                    [label]="completed() ? 'Completed' : started ? 'In progress' : 'Ready to start'"
                  />
                  <button
                    mat-flat-button
                    ngxButton
                    motion="none"
                    [surface]="started ? 'filled' : 'outline'"
                    [disabled]="busy()"
                    (click)="
                      completed() ? retake.emit(item) : started ? roadmap.emit(item) : start.emit(item)
                    "
                  >
                    {{ completed() ? 'Retake workshop' : started ? 'Resume' : 'Start workshop' }} →
                  </button>
                </div>
              </article>
            }
          } @empty {
            @if (!completed() && section().completedCount) {
              <p>You’ve completed all currently available workshops in this subject.</p>
            }
          }
          @if (!completed() && section().lockedCount) {
            <div class="section__locked">
              <ngx-workshop-art kind="locked-icon" />
              <div>
                <b>Later levels</b>
                <p>Complete earlier workshops and their assessments to unlock later levels.</p>
              </div>
              <small>{{ section().lockedCount }} locked</small>
            </div>
          }
        }
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
        container-type: inline-size;
        margin-bottom: 18px;
      }
      header,
      article,
      .section__locked,
      .section__placement {
        display: flex;
        align-items: center;
        gap: 18px;
        padding: 18px 22px;
      }
      header {
        justify-content: space-between;
        flex-wrap: wrap;
        border-bottom: var(--rule);
      }
      header div {
        flex: 1 1 290px;
      }
      h2 {
        margin: 6px 0;
      }
      h4,
      .section__placement h3 {
        margin: 0;
        font-size: 19px;
        line-height: 1.3;
      }
      p {
        font-size: 14px;
        margin-top: 5px;
        color: var(--ngx-color-muted);
      }
      .section__body {
        padding: 14px;
        display: grid;
        gap: 12px;
      }
      article {
        border: var(--rule);
        border-radius: var(--card-radius);
      }
      article > div:nth-child(2),
      .section__placement > div,
      .section__locked > div {
        flex: 1;
        min-width: 0;
      }
      strong {
        display: block;
        font: 400 32px/1.1 var(--ngx-font-heading);
      }
      .section__row--active {
        background: var(--ngx-color-tint);
        color: var(--tint-ink);
        border-color: var(--ngx-color-secondary);
      }
      .section__row--active p {
        color: inherit;
      }
      .section__commands {
        display: grid;
        justify-items: end;
        gap: 10px;
        max-width: 100%;
      }
      .section__locked,
      .section__placement {
        background: var(--ngx-color-surface-low);
        border-radius: var(--ngx-radius);
      }
      @container (max-width:620px) {
        header,
        article,
        .section__locked,
        .section__placement {
          flex-wrap: wrap;
          gap: 12px;
          padding: 15px;
        }
        .section__commands {
          width: 100%;
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          align-items: center;
        }
        .section__placement > div {
          flex-basis: 75%;
        }
      }
    `,
  ],
})
export class WorkshopSectionComponent {
  readonly number = numberLabel;
  readonly roadmap = output<Workshop>();
  readonly section = input.required<SectionProgress>();
  readonly completed = input(false);
  readonly query = input('');
  readonly busy = input(false);
  readonly example = input(false);
  readonly assessmentUrl = input.required<string>();
  readonly start = output<Workshop>();
  readonly retake = output<Workshop>();
  readonly assess = output<string>();
  readonly activity = output<{ url: string; event: MouseEvent }>();
  readonly levels = computed(() => {
    const section = this.section();
    const query = this.query().trim().toLowerCase();
    const matchesSection = `${section.title} ${section.description}`.toLowerCase().includes(query);
    const workshops = section.workshops.filter(
      (w) =>
        (w.status === 'completed') === this.completed() &&
        (matchesSection || `${w.name} ${w.summary}`.toLowerCase().includes(query))
    );
    return [...new Set(workshops.map((w) => w.level))]
      .sort((a, b) => a - b)
      .map((level) => ({
        level,
        workshops: workshops
          .filter((w) => w.level === level)
          .sort(
            (a, b) =>
              Number(b.status === 'in-progress') - Number(a.status === 'in-progress') ||
              a.sortId - b.sortId ||
              a.name.localeCompare(b.name)
          ),
      }));
  });
}
