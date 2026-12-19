import { ChangeDetectionStrategy, Component } from '@angular/core';
import { WorkshopJourneyComponent } from './features/workshop-journey/pages/journey/workshop-journey.component';

@Component({
  selector: 'mfe-user-journey-workshops',
  host: { class: 'ngx-learner-theme' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkshopJourneyComponent],
  template: `<div class="ngx-design-system"><ngx-workshop-journey /></div>`,
  styles: [`
    :host { display: block; min-width: 0; }
    .ngx-design-system {
      background: var(--ngx-color-canvas);
      color: var(--ngx-color-text);
      font-family: var(--ngx-font-body);
    }
  `],
})
export class App {}
export default App;
