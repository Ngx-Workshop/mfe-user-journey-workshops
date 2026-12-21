import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { SectionProgress } from '../models/workshop.models';
import { base } from '../utils/artwork';

const icons: Record<string, string> = {
  angular: 'angular.svg',
  nestjs: 'nestjs.svg',
  rxjs: 'rxjs.svg',
  rust: 'rust.svg',
  go: 'go.png',
  golang: 'go.png',
  webaccessibility: 'accessibility.svg',
  webapis: 'api.svg',
};
@Component({
  selector: 'ngx-workshop-directory',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="directory__title">
      <h3>{{ searching() ? 'Search results' : 'Subjects' }}</h3>
      <small role="status"
        >{{ start() + 1 }}–{{ start() + rows().length }} of {{ sections().length }}</small
      >
    </div>
    <div class="studio__card directory">
      @for (s of rows(); track s.sectionId) {
        <button [attr.aria-pressed]="selected() === s.sectionId" (click)="choose.emit(s.sectionId)">
          <img [src]="icon(s)" width="20" height="20" alt="" />
          <span
            ><b>{{ s.title }}</b>
            <small>{{
              !s.totalCount
                ? 'No workshops yet'
                : s.assessmentCompleted
                  ? 'Workshop path available'
                  : 'Initial assessment required'
            }}</small>
            @if (s.totalCount && !s.assessmentCompleted) {
              <strong>Workshops locked</strong>
            }
          </span>
          @if (selected() === s.sectionId) {
            <span aria-hidden="true">→</span>
          }
        </button>
      }
    </div>
    @if (pages() > 1) {
      <nav class="directory__pager studio__card" aria-label="Subject pages">
        <p>
          <b>Page {{ page() }} of {{ pages() }}</b
          ><span>8 per page</span>
        </p>
        <div>
          <button [disabled]="page() <= 1" aria-label="Previous page" (click)="move.emit(page() - 1)">
            ‹
          </button>
          @for (n of numbers(); track $index) {
            @if (n) {
              <button
                [attr.aria-label]="'Page ' + n"
                [attr.aria-current]="n === page() ? 'page' : null"
                (click)="move.emit(n)"
              >
                {{ n }}
              </button>
            } @else {
              <span>…</span>
            }
          }
          <button [disabled]="page() >= pages()" aria-label="Next page" (click)="move.emit(page() + 1)">
            ›
          </button>
        </div>
      </nav>
    }
  `,
  styles: [
    `
      :host {
        min-width: 0;
      }
      .directory__title,
      .directory__pager p,
      .directory__pager div {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .directory__title {
        margin-bottom: 14px;
      }
      .directory {
        overflow: hidden;
      }
      .directory button {
        display: flex;
        align-items: center;
        gap: 13px;
        padding: 9px 13px;
        width: 100%;
        text-align: left;
      }
      .directory button + button {
        border-top: var(--rule);
      }
      .directory button[aria-pressed='true'],
      .directory button:hover {
        background: var(--ngx-color-tint);
        color: var(--tint-ink);
      }
      .directory button:focus-visible {
        outline-offset: -4px;
      }
      button span:first-of-type {
        flex: 1;
      }
      small,
      strong {
        display: block;
        font-size: 13px;
      }
      strong {
        color: var(--ngx-color-warning);
      }
      :host-context([data-ngx-theme^='rewind']) button:is(:hover, [aria-pressed='true']) strong {
        color: inherit;
      }
      .directory__pager {
        margin-top: 12px;
        padding: 10px;
        font-size: 13px;
      }
      .directory__pager div {
        margin-top: 10px;
      }
      .directory__pager button {
        color: var(--ngx-color-secondary);
        font-weight: 700;
        border: var(--rule);
        border-radius: var(--ngx-radius);
        min-width: 30px;
        min-height: 32px;
        padding-inline: 4px;
      }
      .directory__pager button[aria-current] {
        background: var(--ngx-color-action);
        color: var(--ngx-color-on-action);
      }
    `,
  ],
})
export class WorkshopDirectoryComponent {
  readonly sections = input.required<SectionProgress[]>();
  readonly page = input.required<number>();
  readonly selected = input.required<string>();
  readonly searching = input(false);
  readonly choose = output<string>();
  readonly move = output<number>();
  protected readonly pages = computed(() => Math.ceil(this.sections().length / 8));
  protected readonly start = computed(() => (this.page() - 1) * 8);
  protected readonly rows = computed(() => this.sections().slice(this.start(), this.start() + 8));
  protected readonly numbers = computed(() => {
    const last = this.pages(),
      current = this.page();
    const result: number[] = [];
    for (let n = 1; n <= last; n++) {
      if (
        n === 1 ||
        n === last ||
        Math.abs(n - current) <= 1 ||
        (current === 1 && n === 3) ||
        (current === last && n === last - 2)
      )
        result.push(n);
      else if (result.at(-1) !== 0) result.push(0);
    }
    return result;
  });
  protected icon(s: SectionProgress) {
    const key = s.title.toLowerCase().replace(/[^a-z]/g, '');
    return base + 'subjects/' + (Object.hasOwn(icons, key) ? icons[key] : 'code.svg');
  }
}
