import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { WorkshopArtComponent } from './workshop-art.component';
import { numberLabel } from '../utils/path';

@Component({
  selector: 'ngx-workshop-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkshopArtComponent],
  template: `
    <header class="hero studio__band">
      <div>
        <span class="studio__label">The learning studio &nbsp; / &nbsp; Workshops</span>
        <h1>{{ completed() ? 'Completed workshops' : 'Workshops' }}</h1>
        <p>
          {{
            completed()
              ? 'Revisit a completed workshop and practice at your own pace.'
              : 'Browse by subject, find your next workshop, and see what unlocks as you progress.'
          }}
        </p>
      </div>
      <ngx-workshop-art kind="catalog" />
      <div class="hero__stats">
        <strong>{{ number(count()) }}</strong>
        <div>
          <span class="studio__label">Workshop activity</span>
          <b>{{ count() === 1 ? 'Workshop' : 'Workshops' }} completed</b>
          <small>{{ active() }} {{ active() === 1 ? 'workshop' : 'workshops' }} in progress</small>
        </div>
      </div>
    </header>
  `,
  styles: [
    `
      .hero {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 16% 25%;
        align-items: center;
        gap: 24px;
        padding: 16px 34px;
        margin-bottom: 22px;
      }
      .hero h1 {
        margin: 6px 0 8px;
        font-size: clamp(36px, 5cqi, 70px);
      }
      .hero__stats {
        display: flex;
        align-items: center;
        gap: 18px;
        border-left: 1px solid #ffffff55;
        padding: 10px 0 10px 28px;
      }
      strong {
        font: 400 clamp(38px, 4cqi, 58px) / 1 var(--ngx-font-heading);
        letter-spacing: -0.04em;
      }
      small {
        display: block;
        margin-top: 6px;
      }
      @container (max-width:1060px) {
        .hero {
          grid-template-columns: minmax(0, 1fr) 30%;
          padding: 26px;
        }
        ngx-workshop-art {
          display: none;
        }
        .hero__stats {
          padding-left: 16px;
          gap: 10px;
          flex-wrap: wrap;
        }
      }
      @container (max-width:680px) {
        .hero {
          grid-template-columns: 1fr;
          gap: 14px;
          padding: 22px;
        }
        .hero__stats {
          border: 0;
          border-top: 1px solid #ffffff55;
          padding: 14px 0 0;
        }
      }
    `,
  ],
})
export class WorkshopHeroComponent {
  readonly count = input(0);
  readonly active = input(0);
  readonly completed = input(false);
  protected readonly number = numberLabel;
}
