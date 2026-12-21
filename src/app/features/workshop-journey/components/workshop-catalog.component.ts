import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { SectionProgress, Workshop } from '../models/workshop.models';
import { WorkshopHeroComponent } from './workshop-hero.component';
import { WorkshopSearchComponent } from './workshop-search.component';
import { WorkshopDirectoryComponent } from './workshop-directory.component';
import { WorkshopSectionComponent } from './workshop-section.component';

@Component({
  selector: 'ngx-workshop-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    NgxButton,
    WorkshopHeroComponent,
    WorkshopSearchComponent,
    WorkshopDirectoryComponent,
    WorkshopSectionComponent,
  ],
  template: `
    <ngx-workshop-hero
      [count]="completedCount()"
      [active]="activeCount()"
      [completed]="view() === 'completed'"
    />
    <div class="catalog__toolbar">
      <div class="catalog__views">
        <button [attr.aria-pressed]="view() === 'active'" (click)="viewChange.emit('active')">
          All subjects
        </button>
        <button [attr.aria-pressed]="view() === 'completed'" (click)="viewChange.emit('completed')">
          Completed workshops <span>{{ completedCount() }}</span>
        </button>
      </div>
      <ngx-workshop-search
        [query]="query()"
        (queryChange)="queryChange.emit($event)"
        [label]="view() === 'completed' ? 'Search completed workshops' : 'Search subjects and workshops'"
      />
    </div>
    @if (visible().length) {
      @if (view() === 'completed') {
        <h2>Your completed workshops</h2>
      }
      <div [class.catalog__grid]="view() === 'active'">
        @if (view() === 'active') {
          <ngx-workshop-directory
            [sections]="visible()"
            [selected]="current().sectionId"
            [page]="page()"
            [searching]="!!query().trim()"
            (choose)="choose($event, details)"
            (move)="select.emit(visible()[($event - 1) * 8].sectionId)"
          />
        }
        <div #details tabindex="-1">
          @for (s of shown(); track s.sectionId) {
            <ngx-workshop-section
              [section]="s"
              [query]="query()"
              [completed]="view() === 'completed'"
              [busy]="busy()"
              [example]="example()"
              [assessmentUrl]="assessmentLinks()[s.sectionId]"
              (start)="start.emit($event)"
              (retake)="retake.emit($event)"
              (roadmap)="roadmap.emit($event)"
              (assess)="assess.emit($event)"
              (activity)="activity.emit($event)"
            />
          }
        </div>
      </div>
      @if (view() === 'completed') {
        <p class="studio__note">
          <b>Retake policy</b> &nbsp; Your completion and unlocked levels stay yours when you revisit a
          workshop.
        </p>
      }
    } @else {
      <div class="catalog__empty studio__card" role="status">
        @if (query().trim()) {
          <h3>No matching workshops or subjects</h3>
          <button mat-button ngxButton motion="none" (click)="queryChange.emit('')">Clear search</button>
        } @else if (view() === 'completed') {
          <h3>Your completed workshops will appear here</h3>
          <button mat-button ngxButton motion="none" (click)="viewChange.emit('active')">
            All subjects
          </button>
        } @else {
          <h3>No workshop sections have been added yet</h3>
        }
      </div>
    }
  `,
  styles: [
    `
      .catalog__toolbar,
      .catalog__views {
        display: flex;
        align-items: center;
        gap: 24px;
        flex-wrap: wrap;
      }
      .catalog__toolbar {
        justify-content: space-between;
        padding-bottom: 6px;
        border-bottom: var(--rule);
        margin-bottom: 22px;
      }
      .catalog__views button {
        font-weight: var(--ngx-label-weight);
        min-height: 44px;
        border-bottom: 3px solid transparent;
      }
      .catalog__views button[aria-pressed='true'] {
        color: var(--ngx-color-secondary);
        border-color: currentColor;
      }
      .catalog__views span {
        padding: 2px 7px;
        font-size: 13px;
        background: var(--ngx-color-tint);
        color: var(--tint-ink);
        border-radius: var(--ngx-radius);
      }
      .catalog__grid {
        display: grid;
        grid-template-columns: minmax(290px, 25%) minmax(0, 1fr);
        gap: 30px;
      }
      .catalog__empty {
        padding: 32px;
        text-align: center;
      }
      h2 {
        margin-bottom: 20px;
      }
      @container (max-width:900px) {
        .catalog__grid {
          grid-template-columns: minmax(0, 1fr);
        }
        .catalog__toolbar,
        .catalog__views {
          gap: 10px;
        }
        .catalog__toolbar {
          padding-bottom: 14px;
        }
        .catalog__views {
          font-size: 14px;
        }
      }
    `,
  ],
})
export class WorkshopCatalogComponent {
  readonly sections = input.required<SectionProgress[]>();
  readonly assessmentLinks = input.required<Record<string, string>>();
  readonly view = input<'active' | 'completed'>('active');
  readonly query = input('');
  readonly busy = input(false);
  readonly example = input(false);
  readonly viewChange = output<'active' | 'completed'>();
  readonly queryChange = output<string>();
  readonly selectedId = input('');
  readonly select = output<string>();
  readonly roadmap = output<Workshop>();
  readonly start = output<Workshop>();
  readonly retake = output<Workshop>();
  readonly assess = output<string>();
  readonly activity = output<{ url: string; event: MouseEvent }>();
  readonly completedCount = computed(() =>
    this.sections().reduce((sum, s) => sum + s.completedCount, 0)
  );
  choose(id: string, details: HTMLElement) {
    this.select.emit(id);
    // On narrow screens the selected workshops follow the full subject list.
    if (details.clientWidth && details.clientWidth === details.parentElement?.clientWidth) {
      details.focus({ preventScroll: true });
      details.scrollIntoView({ block: 'start' });
    }
  }
  readonly activeCount = computed(
    () =>
      this.sections()
        .flatMap((s) => s.workshops)
        .filter((w) => w.status === 'in-progress').length
  );
  readonly visible = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.sections().filter((section) => {
      const matchesSection = `${section.title} ${section.description}`.toLowerCase().includes(query);
      if (this.view() === 'active' && !section.assessmentCompleted) return matchesSection;
      const workshops = section.workshops.filter(
        (w) => (w.status === 'completed') === (this.view() === 'completed')
      );
      return (
        (matchesSection && this.view() === 'active') ||
        workshops.some((w) => matchesSection || `${w.name} ${w.summary}`.toLowerCase().includes(query))
      );
    });
  });
  readonly current = computed(
    () => this.visible().find((s) => s.sectionId === this.selectedId()) ?? this.visible()[0]
  );
  readonly page = computed(() => Math.floor(this.visible().indexOf(this.current()) / 8) + 1);
  readonly shown = computed(() => (this.view() === 'completed' ? this.visible() : [this.current()]));
}
