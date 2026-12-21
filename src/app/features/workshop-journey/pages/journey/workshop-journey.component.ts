import {
  ChangeDetectionStrategy,
  Component,
  inject,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { WorkshopCatalogComponent } from '../../components/workshop-catalog.component';
import { WorkshopArtComponent } from '../../components/workshop-art.component';
import { WorkshopLearningComponent } from '../../components/workshop-learning.component';
import { WorkshopRoadmapComponent } from '../../components/workshop-roadmap.component';
import { WorkshopHandoffComponent } from '../../components/workshop-handoff.component';
import { JourneyViewModel } from './journey.view-model';
import { WorkshopReaderComponent } from '../../components/workshop-reader.component';

@Component({
  selector: 'ngx-workshop-journey',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    NgxButton,
    MatProgressBarModule,
    WorkshopReaderComponent,
    WorkshopArtComponent,
    WorkshopLearningComponent,
    WorkshopRoadmapComponent,
    WorkshopHandoffComponent,
    WorkshopCatalogComponent,
  ],
  providers: [JourneyViewModel],
  template: `
    <nav class="journey__nav" aria-label="Workshop views">
      <button
        class="journey__brand"
        aria-label="Ngx Workshop home"
        [disabled]="vm.busy()"
        (click)="vm.show('learning')"
      >
        <ngx-workshop-art kind="launch" />Ngx Workshop
      </button>
      <button
        [attr.aria-current]="vm.learning() ? 'page' : null"
        [disabled]="vm.busy()"
        (click)="vm.show('learning')"
      >
        Your learning
      </button>
      <button
        [attr.aria-current]="!vm.learning() ? 'page' : null"
        [disabled]="vm.busy()"
        (click)="vm.show('library')"
      >
        Workshop library
      </button>
      <button
        class="journey__refresh"
        aria-label="Refresh progress"
        title="Refresh progress"
        (click)="vm.refresh()"
        [disabled]="vm.busy() || vm.loading()"
      >
        ↻
      </button>
    </nav>
    <main #content tabindex="-1" class="journey" [attr.aria-busy]="vm.loading() || vm.busy()">
      @if (vm.loading()) {
        <mat-progress-bar mode="indeterminate" aria-label="Loading workshops" />
      }
      @if (vm.error()) {
        <div class="journey__error" role="alert">
          <p>{{ vm.error() }}</p>
          <button
            mat-button
            ngxButton
            motion="none"
            surface="outline"
            (click)="vm.refresh()"
            [disabled]="vm.busy()"
          >
            Retry loading
          </button>
        </div>
      }
      @if (vm.message()) {
        <p class="journey__message" role="status">
          {{ vm.message() }}
        </p>
      }
      @if (vm.assessmentSection()) {
        <form class="journey__assessment" (submit)="$event.preventDefault(); vm.submitAssessment()">
          <fieldset [disabled]="vm.busy()">
            <legend>Which Angular building block combines a template and behavior?</legend>
            <label
              ><input type="radio" name="answer" value="component" [formControl]="vm.answer" /> A
              component</label
            >
            <label
              ><input type="radio" name="answer" value="database" [formControl]="vm.answer" /> A database
              index</label
            >
          </fieldset>
          <button
            mat-flat-button
            ngxButton
            motion="none"
            type="submit"
            [disabled]="!vm.answer.value || vm.busy()"
          >
            Submit assessment
          </button>
        </form>
      }
      @if (vm.selected(); as workshop) {
        @let subject = vm.subjectTitle();
        @if (vm.handoff(); as entry) {
          <ngx-workshop-handoff
            [workshop]="workshop"
            [entry]="entry"
            [subject]="subject"
            [busy]="vm.busy()"
            [url]="
              entry.kind === 'CODING_LAB'
                ? vm.labUrl(entry.resourceId || '')
                : vm.assessmentUrl(workshop.sectionId, entry.resourceId)
            "
            (back)="vm.roadmap(workshop)"
            (activity)="vm.activity($event)"
            (finish)="vm.finish(workshop)"
            (read)="vm.handoff.set(null); vm.lesson(workshop, $event)"
          />
        } @else if (!vm.pageId()) {
          <ngx-workshop-roadmap
            [workshop]="workshop"
            [subject]="subject"
            [busy]="vm.busy()"
            [back]="vm.learning() ? 'Your learning' : 'Workshop library'"
            (exit)="vm.close()"
            (finish)="vm.finish(workshop)"
            (read)="vm.lesson(workshop, $event)"
            (details)="vm.details($event)"
          />
        } @else {
          <ngx-workshop-reader
            (roadmap)="vm.roadmap(workshop)"
            (finish)="vm.finish(workshop)"
            [workshop]="workshop"
            [pageId]="vm.pageId()"
            [blocks]="vm.blocks()"
            [loading]="vm.pageLoading()"
            [error]="vm.pageError()"
            [busy]="vm.busy()"
            [assessmentUrl]="vm.assessmentUrl(workshop.sectionId)"
            [labUrl]="vm.labUrl('')"
            (read)="vm.read($event)"
            [example]="vm.example()"
            [visitError]="vm.visitError()"
            [visitPending]="vm.visitPending()"
            (seen)="vm.seen($event)"
            (assess)="vm.beginWorkshopAssessment($event)"
            (activity)="vm.readerActivity($event)"
            (exit)="vm.close()"
          />
        }
      } @else if (vm.learning() && vm.catalog()) {
        <ngx-workshop-learning
          [sections]="vm.sections()"
          [featured]="vm.featured()"
          [review]="vm.review()"
          [busy]="vm.busy() || vm.loading()"
          [filter]="vm.filter()"
          [query]="vm.learningQuery()"
          (queryChange)="vm.learningQuery.set($event)"
          (filterChange)="vm.filter.set($event)"
          (start)="vm.start($event)"
          (resume)="vm.open($event._id)"
          (roadmap)="vm.roadmap($event)"
          (retake)="vm.retake($event)"
          (browse)="vm.show('library', $event)"
          (activity)="vm.activity($event)"
        />
      } @else {
        @if (vm.sections().length || (!vm.loading() && !vm.error())) {
          <ngx-workshop-catalog
            [sections]="vm.sections()"
            [selectedId]="vm.subjectId()"
            (select)="vm.subjectId.set($event)"
            (roadmap)="vm.roadmap($event)"
            [assessmentLinks]="vm.assessmentLinks()"
            [view]="vm.overviewView()"
            [query]="vm.search()"
            [busy]="vm.busy() || vm.loading()"
            [example]="vm.example()"
            (viewChange)="vm.overviewView.set($event)"
            (queryChange)="vm.search.set($event)"
            (start)="vm.start($event)"
            (retake)="vm.retake($event)"
            (assess)="vm.beginAssessment($event)"
            (activity)="vm.activity($event)"
          />
        }
      }
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        --gutter: max(5cqi, calc((100% - 1248px) / 2));
        --line: var(--ngx-color-border);
        --panel: var(--ngx-color-surface);
        --accent: var(--ngx-color-secondary);
        --muted: var(--ngx-color-muted);
        --primary-soft: var(--ngx-color-tint);
        --on-primary-soft: var(--tint-ink);
      }
      .journey__nav {
        display: flex;
        align-items: center;
        gap: clamp(12px, 2.4cqi, 36px);
        min-height: 72px;
        border-bottom: var(--rule);
        padding-inline: var(--gutter);
        font-weight: var(--ngx-label-weight);
      }
      .journey__brand {
        display: flex;
        align-items: center;
        gap: 0.4em;
        font-size: 22px;
        letter-spacing: -0.04em;
        font-weight: 700;
        margin-right: auto;
      }
      .journey__nav button {
        min-height: 42px;
      }
      .journey__nav button:is(:hover, [aria-current]) {
        color: var(--accent);
        text-decoration: underline;
        text-underline-offset: 5px;
      }
      .journey__refresh {
        font-size: 23px;
        color: var(--accent);
      }
      .journey {
        padding: 32px var(--gutter) 64px;
        outline: none;
      }
      .journey__error,
      .journey__message,
      .journey__assessment {
        padding: 18px;
        background: var(--panel);
        border: var(--rule);
        border-radius: var(--ngx-radius);
        margin-bottom: 18px;
      }
      .journey__error {
        color: var(--ngx-color-error);
      }
      .journey__assessment fieldset {
        border: none;
        padding: 0;
      }
      legend {
        font: 400 var(--card-title) var(--ngx-font-heading);
        margin-bottom: 12px;
      }
      label {
        display: block;
        padding: 14px;
        border: var(--rule);
        border-radius: var(--ngx-radius);
        margin-bottom: 8px;
        cursor: pointer;
      }
      label:has(:checked) {
        background: var(--primary-soft);
        color: var(--on-primary-soft);
      }
      @container (max-width:680px) {
        .journey__nav {
          flex-wrap: wrap;
          gap: 4px 16px;
          font-size: 14px;
          padding-block: 10px;
        }
        .journey__brand {
          width: 100%;
          font-size: 19px;
        }
        .journey__refresh {
          margin-left: auto;
        }
        .journey {
          padding-top: 20px;
        }
      }
    `,
  ],
})
export class WorkshopJourneyComponent {
  readonly vm = inject(JourneyViewModel);
  private readonly content = viewChild<ElementRef<HTMLElement>>('content');
  constructor() {
    const injector = inject(Injector);
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    effect(() => {
      this.vm.learning();
      this.vm.handoff();
      this.vm.assessmentSection();
      const id = this.vm.selectedId();
      const page = this.vm.pageId();
      afterNextRender(
        () => {
          if (id !== this.vm.selectedId() || page !== this.vm.pageId()) return;
          this.content()?.nativeElement.focus({
            preventScroll: true,
          });
          (id ? this.content()?.nativeElement : host.nativeElement)?.scrollIntoView({ block: 'start' });
        },
        { injector }
      );
    });
  }
}
