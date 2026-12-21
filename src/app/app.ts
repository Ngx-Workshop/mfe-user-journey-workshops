import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { WorkshopJourneyComponent } from './features/workshop-journey/pages/journey/workshop-journey.component';

@Component({
  selector: 'mfe-user-journey-workshops',
  host: { class: 'ngx-learner-theme' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkshopJourneyComponent],
  template: `<div class="ngx-design-system"><ngx-workshop-journey /></div>`,
  // Shared primitives are limited to this remote, including when hosted.
  encapsulation: ViewEncapsulation.None,
  styles: [
    `
      mfe-user-journey-workshops {
        display: block;
        min-width: 0;
        container-type: inline-size;
        --rule: var(--ngx-rule-width) solid var(--ngx-color-border);
        --card-radius: calc(var(--ngx-radius) + 2px);
        --headline: 65px;
        --subhead: 38px;
        --card-title: 28px;
        --tint-ink: var(--ngx-color-secondary);
        --mint-ink: var(--ngx-color-success);
        --band-button: white;
        --elevation: var(--ngx-depth);
        --stripe: none;
      }
      [data-ngx-theme^='rewind-'] mfe-user-journey-workshops {
        --card-radius: var(--ngx-radius);
        --headline: 56px;
        --subhead: 32px;
        --card-title: 23px;
        --tint-ink: var(--ngx-color-deep);
        --mint-ink: var(--ngx-color-deep);
        --band-button: var(--ngx-color-accent);
        --stripe: linear-gradient(
          to bottom,
          var(--ngx-color-accent) 33%,
          var(--ngx-color-action) 33% 66%,
          var(--ngx-color-secondary) 66%
        );
      }
      mfe-user-journey-workshops .ngx-design-system {
        background: var(--ngx-color-canvas);
        color: var(--ngx-color-text);
        min-height: 100dvh;
        font: 400 16px/1.5 var(--ngx-font-body);
        overflow-wrap: anywhere;
        :where(h1, h2, h3, h4, p, figure) {
          margin: 0;
        }
        :where(h1, h2, h3) {
          font: 400 var(--card-title) / 1.15 var(--ngx-font-heading);
          letter-spacing: -0.03em;
        }
        h1 {
          font: 400 clamp(35px, 5cqi, var(--headline)) / 1.1 var(--ngx-font-heading);
          letter-spacing: -0.035em;
        }
        h2 {
          font: 400 clamp(27px, 3cqi, var(--subhead)) / 1.15 var(--ngx-font-heading);
          letter-spacing: -0.03em;
        }
        :where(button) {
          font: inherit;
          color: inherit;
          padding: 0;
          border: 0;
          background: transparent;
        }
        :where(button:not(:disabled), a[href]) {
          cursor: pointer;
        }
        :where(button:disabled) {
          cursor: default;
          opacity: 0.65;
        }
        :where(a) {
          color: var(--ngx-color-secondary);
        }
        :where(button, a, input):focus-visible {
          outline: 3px solid var(--ngx-color-secondary);
          outline-offset: 3px;
        }
        .studio__link {
          font-weight: var(--ngx-label-weight);
          color: var(--ngx-color-secondary);
          text-align: left;
          text-decoration: none;
        }
        .studio__link:hover {
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .studio__label {
          display: block;
          font: 500 12px/18px var(--ngx-font-mono);
          letter-spacing: 0.045em;
          text-transform: uppercase;
          color: var(--ngx-color-secondary);
        }
        .studio__muted {
          color: var(--ngx-color-muted);
        }
        .studio__card {
          background: var(--ngx-color-surface);
          border: var(--rule);
          border-radius: var(--card-radius);
          box-shadow: var(--elevation);
          min-width: 0;
        }
        .studio__note {
          background: var(--ngx-color-accent);
          color: var(--ngx-color-deep);
          border-radius: var(--card-radius);
          padding: 16px 20px;
          font-size: 14px;
        }
        .studio__note .studio__label {
          color: inherit;
          margin-bottom: 6px;
        }
      }
    `,
    `
      mfe-user-journey-workshops .ngx-design-system {
        .studio__band {
          color: white;
          background: var(--ngx-color-band);
          border-radius: var(--card-radius);
          position: relative;
          overflow: hidden;
          box-shadow: var(--elevation);
          --track: #ffffff42;
          --fill: white;
        }
        .studio__band::after {
          content: '';
          position: absolute;
          inset: auto 0 0;
          height: 7px;
          background: var(--stripe);
        }
        .studio__band .studio__label {
          color: var(--ngx-color-accent);
        }
        .studio__band .studio__link {
          color: white;
        }
        .studio__band :focus-visible {
          outline-color: white;
        }
        .studio__band .studio__primary {
          background: var(--band-button);
          color: var(--ngx-color-deep);
        }
        .studio__pill {
          padding: 4px 10px;
          border-radius: var(--ngx-radius);
          color: var(--tint-ink);
          background: var(--ngx-color-tint);
          font-size: 13px;
          font-weight: 600;
        }
        .studio__pill--done {
          background: var(--ngx-color-mint);
          color: var(--mint-ink);
        }
        .studio__pill--locked {
          background: var(--ngx-color-accent);
          color: var(--ngx-color-deep);
        }
        .studio__action {
          min-height: 44px;
          height: auto;
          white-space: normal;
          padding: 10px 16px;
          max-width: 100%;
          font: var(--ngx-label-weight) 15px/22px var(--ngx-font-body);
          border-radius: var(--ngx-radius);
          box-shadow: var(--ngx-depth);
          border: var(--ngx-action-border, none);
        }
        .studio__split {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(285px, 30%);
          gap: clamp(20px, 3cqi, 44px);
          align-items: start;
        }
        @container (max-width:880px) {
          .studio__split {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      }
    `,
    `
      /* Adapt legacy design-system controls to the learner palettes. */
      mfe-user-journey-workshops .ngx-design-system {
        .ngx-button[data-ngx-surface] {
          min-height: 44px;
          height: auto;
          max-width: 100%;
          padding: 10px 16px;
          font: var(--ngx-label-weight) 15px/22px var(--ngx-font-body);
          border-radius: var(--ngx-radius);
          white-space: normal;
          background: var(--ngx-color-action);
          color: var(--ngx-color-on-action);
          border: var(--ngx-action-border, none);
          box-shadow: var(--ngx-depth);
        }
        .ngx-button-decoration {
          display: none;
        }
        .ngx-button[data-ngx-surface='outline'] {
          background: transparent;
          color: var(--ngx-color-secondary);
          border: var(--ngx-rule-width) solid currentColor;
          box-shadow: none;
        }
        .outline .ngx-button[data-ngx-surface] {
          text-align: left;
          justify-content: start;
          padding: 5px 0;
          min-height: 32px;
          border: none;
        }
        .section__row--active .studio__label {
          color: inherit;
        }
        .section__commands ngx-status {
          background: var(--ngx-color-surface);
          border-radius: 24px;
        }
        .reader__content {
          height: auto;
          border: var(--rule);
          border-radius: var(--card-radius);
          background: var(--ngx-color-surface);
          box-shadow: var(--ngx-depth);
        }
        .reader__content > .frame {
          padding: 0;
        }
        .reader__content > .frame::before,
        .reader__content > .frame::after,
        .reader__content > .frame > span {
          display: none;
        }
        .reader__content > .frame > mat-card {
          background: transparent;
          padding: clamp(4px, 1cqi, 18px);
        }
        .reader__content ngx-editor-js2-viewer {
          font-size: 17px;
          line-height: 1.65;
        }
        .reader__content ngx-editor-js2-viewer :is(h1, h2, h3) {
          margin: 1em 0 0.4em;
          font-size: var(--card-title);
        }
      }
    `,
  ],
})
export class App {}
export default App;
