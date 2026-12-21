import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Workshop } from '../models/workshop.models';
import { pathFor } from '../utils/path';

@Component({
  selector: 'ngx-workshop-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="progressbar"
      aria-label="Lessons seen"
      [attr.aria-valuenow]="workshop().viewedPageIds.length"
      [attr.aria-valuemax]="workshop().pageCount"
    >
      @for (page of path(workshop()).lessons; track page._id) {
        <span [class.progress--seen]="workshop().viewedPageIds.includes(page._id)"></span>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      div {
        display: flex;
        gap: 4px;
        margin: 12px 0;
      }
      span {
        height: 5px;
        flex: 1;
        background: var(--track, var(--ngx-color-border));
        border-radius: 2px;
      }
      .progress--seen {
        background: var(--fill, var(--ngx-color-action));
      }
    `,
  ],
})
export class WorkshopProgressComponent {
  readonly workshop = input.required<Workshop>();
  protected readonly path = pathFor;
}
