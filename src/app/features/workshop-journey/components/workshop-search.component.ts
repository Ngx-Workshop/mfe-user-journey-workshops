import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { WorkshopArtComponent } from './workshop-art.component';

@Component({
  selector: 'ngx-workshop-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkshopArtComponent],
  template: `
    <label class="search">
      <ngx-workshop-art kind="search-icon" />
      <input
        #field
        type="search"
        [attr.aria-label]="label()"
        [placeholder]="label()"
        [value]="query()"
        (input)="queryChange.emit(field.value)"
      />
      @if (query()) {
        <button
          type="button"
          class="studio__link"
          aria-label="Clear search"
          (click)="queryChange.emit(''); field.focus()"
        >
          Clear
        </button>
      }
    </label>
  `,
  styles: [
    `
      :host {
        display: block;
        width: min(330px, 100%);
      }
      .search {
        display: flex;
        align-items: center;
        padding: 0 14px;
        gap: 10px;
        background: var(--ngx-color-surface);
        border: var(--rule);
        border-radius: var(--ngx-radius);
        min-height: 42px;
      }
      .search:focus-within {
        outline: 2px solid var(--ngx-color-secondary);
      }
      input {
        flex: 1;
        min-width: 0;
        font: inherit;
        color: inherit;
        background: transparent;
        border: 0;
        outline: none;
      }
      input::placeholder {
        color: var(--ngx-color-muted);
      }
      input::-webkit-search-cancel-button {
        display: none;
      }
      button {
        font-size: 13px;
      }
      ngx-workshop-art {
        width: 16px;
      }
    `,
  ],
})
export class WorkshopSearchComponent {
  readonly query = input('');
  readonly label = input('Search subjects and workshops');
  readonly queryChange = output<string>();
}
