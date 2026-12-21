import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { artwork, base } from '../utils/artwork';

@Component({
  selector: 'ngx-workshop-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[attr.data-art]': 'kind()' },
  template: `
    @for (piece of pieces(); track piece.file) {
      <span
        [class]="piece.family"
        [style.inset]="piece.inset"
        [style.rotate]="piece.rotate"
        [style.--light]="piece.light"
        [style.--dark]="piece.dark"
      ></span>
    }
  `,
  styles: [
    `
      :host {
        position: relative;
        display: block;
        flex: none;
        width: 20px;
        aspect-ratio: 1;
      }
      :host([data-art='launch']) {
        width: 2.36em;
        aspect-ratio: 52/34;
      }
      :host([data-art='preview']) {
        width: 100%;
        aspect-ratio: 432/172;
      }
      :host([data-art='catalog']) {
        width: 100%;
        aspect-ratio: 580/460;
      }
      span {
        position: absolute;
        background: var(--light) center / 100% 100% no-repeat;
      }
      :host-context([data-ngx-theme$='-dark']) span {
        background-image: var(--dark);
      }
      .rewind,
      :host-context([data-ngx-theme^='rewind-']) .academy {
        display: none;
      }
      :host-context([data-ngx-theme^='rewind-']) .rewind {
        display: block;
      }
    `,
  ],
})
export class WorkshopArtComponent {
  readonly kind = input.required<'launch' | 'preview' | 'catalog' | 'search-icon' | 'locked-icon'>();
  protected readonly pieces = computed(() => {
    const kind = this.kind();
    return (['academy', 'rewind'] as const).flatMap((family) => {
      const layers = kind === 'catalog' ? artwork[family] : [{ file: kind, inset: '0', rotate: 'none' }];
      return layers.map((layer) => ({
        ...layer,
        family,
        light: `url("${base}${family}-light/${layer.file}.svg")`,
        dark: `url("${base}${family}-dark/${layer.file}.svg")`,
      }));
    });
  });
}
