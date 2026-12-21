import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { Workshop } from '../models/workshop.models';
import { WorkshopProgressComponent } from './workshop-progress.component';
import { activityUrl } from '../utils/activity-url';

@Component({
  selector: 'ngx-workshop-outline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, NgxButton, WorkshopProgressComponent],
  template: `
    <nav class="outline" aria-label="Workshop contents">
      <h3>In this workshop</h3>
      <div class="outline__progress">
        Lesson progress · {{ workshop().viewedPageIds.length }} / {{ workshop().pageCount }}
        <ngx-workshop-progress [workshop]="workshop()" />
      </div>
      @for (entry of entries(); track entry._id; let index = $index) {
        <div
          class="outline__entry"
          [class.outline__entry--active]="entry.kind === 'PAGE' && entry._id === pageId()"
        >
          <span class="outline__number">{{ index + 1 }}</span>
          <div>
            @if (entry.kind === 'PAGE') {
              <button
                mat-button
                ngxButton
                motion="none"
                surface="outline"
                [disabled]="busy()"
                [attr.aria-current]="entry._id === pageId() ? 'step' : null"
                (click)="read.emit(entry._id)"
              >
                {{ entry.name }}
              </button>
              <small
                >Lesson · {{ workshop().viewedPageIds.includes(entry._id) ? 'Seen' : 'To read' }}</small
              >
            } @else if (entry.kind === 'ASSESSMENT_TEST' && example()) {
              <button
                mat-button
                ngxButton
                motion="none"
                surface="outline"
                [disabled]="busy() || completed(entry.resourceId)"
                (click)="assess.emit(entry.resourceId!)"
              >
                {{ entry.name }}
              </button>
              <small
                >Assessment ·
                {{ completed(entry.resourceId) ? 'Completed' : 'Check understanding' }}</small
              >
            } @else {
              @if (url(entry); as href) {
                @if (busy()) {
                  <button mat-button ngxButton motion="none" surface="outline" disabled>
                    {{ entry.name }}
                  </button>
                } @else {
                  <a
                    mat-button
                    ngxButton
                    motion="none"
                    surface="outline"
                    [href]="href"
                    (click)="activity.emit({ url: href, event: $event })"
                    >{{ entry.name }}<span aria-hidden="true"> ↗</span></a
                  >
                }
              } @else {
                <span>{{ entry.name }}</span>
              }
              <small
                >{{
                  entry.kind === 'CODING_LAB'
                    ? 'Coding lab · Optional practice'
                    : 'Assessment · ' +
                      (completed(entry.resourceId) ? 'Completed' : 'Check understanding')
                }}{{ !entry.resourceId ? ' · Unavailable' : '' }}</small
              >
            }
          </div>
        </div>
      } @empty {
        <p>No activities have been added yet.</p>
      }
    </nav>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }
      .outline {
        border: var(--rule);
        border-radius: 0 0 var(--card-radius) var(--card-radius);
        background: var(--panel);
        padding: 10px 12px;
      }
      .outline__progress {
        padding: 0 10px;
        font-size: 14px;
      }
      h3 {
        font-size: 14px;
        margin: 0 10px 18px;
      }
      .outline__entry {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        border-radius: var(--ngx-radius);
        padding: 5px 6px;
      }
      .outline__entry--active {
        background: var(--primary-soft);
        color: var(--on-primary-soft);
      }
      .outline__number {
        padding-top: 10px;
        font-size: 12px;
        color: inherit;
      }
      .outline__entry > div {
        min-width: 0;
        flex: 1;
      }
      .outline__entry button,
      .outline__entry a {
        height: auto;
        min-height: 40px;
        max-width: 100%;
        text-align: left;
        white-space: normal;
        overflow-wrap: anywhere;
      }
      small {
        display: block;
        margin: 0 12px;
        color: inherit;
        font-size: 11px;
        line-height: 1.6;
      }
    `,
  ],
})
export class WorkshopOutlineComponent {
  readonly workshop = input.required<Workshop>();
  readonly assessmentUrl = input.required<string>();
  readonly labUrl = input.required<string>();
  readonly pageId = input('');
  readonly example = input(false);
  readonly busy = input(false);
  readonly read = output<string>();
  readonly assess = output<string>();
  readonly activity = output<{ url: string; event: MouseEvent }>();
  readonly entries = computed(() =>
    this.workshop()
      .workshopDocuments.slice()
      .sort((a, b) => a.sortId - b.sortId)
  );
  completed(id?: string) {
    return !!id && this.workshop().completedAssessmentIds.includes(id);
  }
  url(entry: Workshop['workshopDocuments'][number]) {
    return activityUrl(
      entry.kind === 'CODING_LAB' ? this.labUrl() : this.assessmentUrl(),
      entry.kind === 'CODING_LAB' ? 'lab' : 'test',
      entry.resourceId
    );
  }
}
