import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { SectionProgress, Workshop } from '../models/workshop.models';
import { pathFor, numberLabel } from '../utils/path';
import { WorkshopArtComponent } from './workshop-art.component';
import { WorkshopSearchComponent } from './workshop-search.component';
import { WorkshopProgressComponent } from './workshop-progress.component';

export type Filter = 'All workshops' | 'Available' | 'Completed' | 'Locked';

@Component({
  selector: 'ngx-workshop-learning',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, WorkshopArtComponent, WorkshopProgressComponent, WorkshopSearchComponent],
  template: `
    @let w = featured();
    @let done = w?.status === 'completed';
    <div class="learning__heading">
      <div>
        <span class="studio__label">The learning studio</span>
        <h1>{{ done ? 'Workshop complete' : 'Your learning' }}</h1>
        <p class="studio__muted">
          {{
            done
              ? 'You’ve completed ' + w?.name + '. Choose what’s next.'
              : 'Pick up where you left off, or find your next workshop.'
          }}
        </p>
      </div>
      @if (w) {
        <div>
          <span class="studio__label">Current path</span><b>{{ subject() }}</b>
        </div>
      }
    </div>
    @if (w) {
      @let path = route(w);
      <section class="studio__band learning__feature">
        <div>
          <span class="studio__label">{{
            done
              ? 'Workshop complete'
              : w.status === 'available'
                ? 'Start learning'
                : 'Continue learning'
          }}</span>
          <h2>{{ w.name }}</h2>
          <p>
            {{
              done
                ? 'All requirements complete'
                : path.next
                  ? 'Up next: ' + path.number + ' · ' + path.next.name
                  : path.pending
                    ? 'Up next: ' + path.pending.name
                    : 'Review your progress'
            }}
          </p>
          <ngx-workshop-progress [workshop]="w" />
          <small
            >{{ w.viewedPageIds.length }} of {{ w.pageCount }} lessons seen
            @if (w.assessmentCount) {
              · {{ w.assessmentsCompleted ? 'Checkpoint complete' : 'Checkpoint pending' }}
            }
          </small>
          <div class="learning__actions">
            @if (done && review()) {
              <a
                mat-flat-button
                class="studio__action studio__primary"
                [href]="review()"
                (click)="activity.emit({ url: review(), event: $event })"
                >Review result →</a
              >
            } @else {
              <button
                mat-flat-button
                class="studio__action studio__primary"
                [disabled]="busy()"
                (click)="
                  done
                    ? retake.emit(w)
                    : w.status === 'available'
                      ? start.emit(w)
                      : path.next
                        ? resume.emit(w)
                        : roadmap.emit(w)
                "
              >
                {{
                  done
                    ? 'Revisit workshop'
                    : w.status === 'available'
                      ? 'Start workshop'
                      : path.next
                        ? 'Resume lesson ' + path.number
                        : 'Continue workshop'
                }}
                →
              </button>
            }
            <button class="studio__link" [disabled]="busy()" (click)="roadmap.emit(w)">
              View roadmap ↗
            </button>
          </div>
        </div>
        <figure aria-hidden="true">
          <span class="studio__label"
            >{{ done ? 'Your takeaway' : 'Lesson preview' }} &nbsp; / &nbsp;
            {{ path.number || number(w.pageCount) }}</span
          >
          <ngx-workshop-art kind="preview" />
          <figcaption><span>01 &nbsp; Concept</span><span>02 &nbsp; In practice</span></figcaption>
        </figure>
      </section>
    }
    <div class="learning__heading">
      <div>
        <h2>Workshop library</h2>
        <p class="studio__muted">Explore your subjects and build new skills.</p>
      </div>
      <ngx-workshop-search
        label="Search paths and workshops"
        [query]="query()"
        (queryChange)="queryChange.emit($event)"
      />
    </div>
    <div class="learning__filters" aria-label="Workshop filters">
      @for (option of filters; track option) {
        <button [attr.aria-pressed]="filter() === option" (click)="filterChange.emit(option)">
          {{ option }}
        </button>
      }
    </div>
    <div class="learning__cards">
      @for (card of cards(); track card.key) {
        @let item = card.item;
        <article class="studio__card">
          <div class="learning__heading">
            <span class="studio__label"
              >{{ item ? 'Level ' + number(item.level) + ' / ' : '' }}{{ card.subject.title }}</span
            >
            <span
              class="studio__pill"
              [class.studio__pill--locked]="!item"
              [class.studio__pill--done]="item?.status === 'completed'"
              >{{ card.label }}</span
            >
          </div>
          <h3>{{ item?.name || card.subject.title }}</h3>
          @if (item) {
            <p class="studio__muted">{{ item.summary }}</p>
            <small
              >{{ item.pageCount }} {{ item.pageCount === 1 ? 'lesson' : 'lessons' }} ·
              {{ item.viewedPageIds.length }} seen</small
            >
            <button class="studio__link" [disabled]="busy()" (click)="roadmap.emit(item)">
              {{ item.status === 'completed' ? 'Revisit' : 'View' }} workshop →
            </button>
          } @else {
            <p>
              {{
                card.subject.assessmentCompleted
                  ? 'Complete earlier levels to unlock more workshops.'
                  : 'Take the initial assessment to unlock this subject.'
              }}
            </p>
            <button class="studio__link" (click)="browse.emit(card.subject.sectionId)">
              View subject →
            </button>
          }
        </article>
      } @empty {
        <p>
          {{ query() ? 'No matching workshops.' : 'No other workshops in this view.' }}
          <button class="studio__link" (click)="browse.emit('')">Browse all subjects →</button>
        </p>
      }
    </div>
  `,
  styles: [
    `
      .learning__heading,
      figcaption,
      .learning__actions,
      .learning__filters {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 14px;
      }
      h1,
      h2,
      h3 {
        margin: 6px 0;
      }
      h1 + p {
        font-size: 18px;
      }
      .learning__feature {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 37%;
        gap: 28px;
        align-items: center;
        margin: 30px 0;
        padding: 34px;
      }
      .learning__feature h2 {
        font-size: clamp(28px, 3.4cqi, 46px);
      }
      ngx-workshop-progress {
        max-width: 370px;
        margin-top: 18px;
      }
      .learning__actions,
      .learning__filters {
        justify-content: start;
        font-size: 15px;
        margin-top: 16px;
      }
      .learning__actions {
        gap: 22px;
      }
      figure {
        margin: 0;
      }
      ngx-workshop-art {
        margin: 10px 0;
      }
      figcaption {
        font-size: 13px;
        font-weight: 600;
      }
      .learning__filters {
        border-bottom: var(--rule);
        padding-bottom: 15px;
        gap: 8px;
      }
      .learning__filters button {
        padding: 7px 12px;
        border-radius: var(--ngx-radius);
      }
      button[aria-pressed='true'] {
        background: var(--ngx-color-tint);
        color: var(--tint-ink);
        font-weight: 600;
      }
      .learning__cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 330px), 1fr));
        gap: 18px;
        margin-top: 16px;
      }
      article {
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        font-size: 15px;
      }
      article small {
        margin-top: auto;
      }
      article button {
        margin-top: auto;
        border-top: var(--rule);
        padding-top: 12px;
      }
      article small + button {
        margin-top: 4px;
      }
      @container (max-width:740px) {
        .learning__feature {
          grid-template-columns: 1fr;
          padding: 22px;
        }
        figure {
          display: none;
        }
        .learning__filters {
          font-size: 14px;
        }
      }
    `,
  ],
})
export class WorkshopLearningComponent {
  readonly sections = input.required<SectionProgress[]>();
  readonly featured = input<Workshop | null>(null);
  readonly review = input('');
  readonly query = input('');
  readonly filter = input<Filter>('All workshops');
  readonly busy = input(false);
  readonly start = output<Workshop>();
  readonly resume = output<Workshop>();
  readonly roadmap = output<Workshop>();
  readonly retake = output<Workshop>();
  readonly browse = output<string>();
  readonly queryChange = output<string>();
  readonly filterChange = output<Filter>();
  readonly activity = output<{ url: string; event: MouseEvent }>();
  readonly route = pathFor;
  readonly number = numberLabel;
  readonly filters: Filter[] = ['All workshops', 'Available', 'Completed', 'Locked'];
  readonly subject = computed(
    () => this.sections().find((s) => s.sectionId === this.featured()?.sectionId)?.title
  );
  readonly cards = computed(() => {
    const result: { key: string; label: string; item: Workshop | null; subject: SectionProgress }[] = [];
    const search = this.query().trim().toLowerCase();
    const filter = this.filter();
    for (const subject of this.sections()) {
      const match = subject.title.toLowerCase().includes(search);
      for (const item of subject.workshops) {
        if (!match && !(item.name + ' ' + item.summary).toLowerCase().includes(search)) continue;
        if (filter === 'All workshops' && !search && item._id === this.featured()?._id) continue;
        const label =
          item.status === 'completed'
            ? 'Completed'
            : item.status === 'in-progress'
              ? 'In progress'
              : 'Available';
        if (filter === 'All workshops' || filter === label)
          result.push({ key: item._id, item, subject, label });
      }
      if (match && subject.lockedCount && (filter === 'Locked' || filter === 'All workshops')) {
        result.push({ key: 'locked-' + subject.sectionId, subject, item: null, label: 'Locked' });
      }
    }
    return result;
  });
}
