import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { WorkshopJourneyComponent } from '../../src/app/features/workshop-journey/pages/journey/workshop-journey.component';
const importedJourney = By.directive(WorkshopJourneyComponent);
import { App } from '../../src/app/app';
import { catalog, workshop } from '../fixtures/workshop-catalog';

const base = '/api/user-metadata/workshop-progress';
describe('Workshop journey', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  function render() {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    return fixture;
  }
  it('shows the initial assessment and hides workshop actions before placement', () => {
    const fixture = render();
    http.expectOne(base).flush(catalog(false));
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('Workshops');
    expect(element.textContent).not.toContain('First component');
    expect(element.querySelector('a')?.getAttribute('href')).toBe(
      '/take-assessment-test/subjects/angular?returnTo=%2Fworkshops%2Foverview%3Fsubject%3Dangular'
    );
    expect(element.textContent).toContain('Start assessment test');
  });
  it('records a displayed lesson and retries a failed progress save without manual completion', () => {
    const fixture = render();
    http.expectOne(base).flush(catalog());
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const button = (label: string) =>
      Array.from(element.querySelectorAll('button')).find((b) => b.textContent?.includes(label))!;
    button('Start workshop').click();
    const started = {
      ...catalog(),
      sections: [
        {
          ...catalog().sections[0],
          workshops: [{ ...workshop, status: 'in-progress' }],
        },
      ],
    };
    http.expectOne(`${base}/workshops/w1/start`).flush(started);
    http.expectOne(`${base}/workshops/w1/pages/page1`).flush({
      name: 'Getting started',
      html: JSON.stringify([
        {
          blockId: 'lesson',
          sortIndex: 0,
          componentInstanceName: 'HeaderBlockComponent',
          dataClean: 'Lesson content',
          savedAction: 'h2',
        },
      ]),
    });
    fixture.detectChanges();
    http
      .expectOne(`${base}/workshops/w1/pages/page1/seen`)
      .flush({}, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(element.querySelector('ngx-editor-js2-viewer h2')?.textContent).toContain('Lesson content');
    expect(element.querySelector('input[type="checkbox"]')).toBeNull();
    expect(element.textContent).not.toContain('I have completed this workshop');
    expect(element.querySelector('.outline__progress')?.textContent).toContain('0 / 1');
    button('Retry saving progress').click();
    const completed = {
      ...started,
      sections: [
        {
          ...started.sections[0],
          completedCount: 1,
          workshops: [
            {
              ...workshop,
              status: 'completed',
              viewedPageIds: ['page1'],
            },
          ],
        },
      ],
    };
    http.expectOne(`${base}/workshops/w1/pages/page1/seen`).flush(completed);
    fixture.detectChanges();
    expect(element.querySelector('.outline__progress')?.textContent).toContain('1 / 1');
    expect(element.textContent).toContain('Workshop complete.');
    http.expectNone(`${base}/workshops/w1/complete`);
  });
  it('does not count a failed or malformed page response as seen', () => {
    const fixture = render();
    http.expectOne(base).flush(catalog());
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    Array.from(element.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Start workshop'))!
      .click();
    http.expectOne(`${base}/workshops/w1/start`).flush(catalog());
    http.expectOne(`${base}/workshops/w1/pages/page1`).flush({ name: 'Broken', html: '[broken' });
    fixture.detectChanges();
    expect(element.querySelector('ngx-editor-js2-viewer')).toBeNull();
    expect(element.textContent).toContain('Retry lesson');
    http.expectNone(`${base}/workshops/w1/pages/page1/seen`);
  });
  it('preserves a sample assessment answer after a failed submission and permits retry', () => {
    const fixture = render();
    http.expectOne(base).flush(catalog(false));
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const button = (label: string) =>
      Array.from(element.querySelectorAll('button')).find((b) => b.textContent?.includes(label))!;
    const journey = fixture.debugElement.query(importedJourney);
    journey.componentInstance.vm.changeMode(true);
    const sampleBase = 'http://localhost:3004/user-metadata/workshop-progress';
    http.expectOne(sampleBase).flush({ ...catalog(false), demo: true });
    fixture.detectChanges();
    button('Take initial assessment').click();
    fixture.detectChanges();
    expect(button('Submit assessment').disabled).toBeTrue();
    element.querySelector<HTMLInputElement>('input[value="component"]')!.click();
    fixture.detectChanges();
    expect(button('Submit assessment').disabled).toBeFalse();
    expect(button('Submit assessment').type).toBe('submit');
    button('Submit assessment').click();
    fixture.detectChanges();
    expect(button('Submit assessment').disabled).toBeTrue();
    http
      .expectOne(`${sampleBase}/example-assessments/angular`)
      .flush({}, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(element.querySelector<HTMLInputElement>('input[value="component"]')!.checked).toBeTrue();
    button('Submit assessment').click();
    const submission = http.expectOne(`${sampleBase}/example-assessments/angular`);
    expect(submission.request.body).toEqual({ answer: 'component' });
    submission.flush({
      correct: true,
      catalog: { ...catalog(), demo: true },
    });
    fixture.detectChanges();
    expect(element.textContent).toContain('First component');
  });
  it('renders loading, error, retry and an empty catalog', () => {
    const fixture = render();
    expect(fixture.nativeElement.querySelector('mat-progress-bar')).toBeTruthy();
    http.expectOne(base).flush({}, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    const element = fixture.nativeElement as HTMLElement;
    Array.from(element.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Retry loading'))!
      .click();
    http.expectOne(base).flush({ demo: false, sections: [] });
    fixture.detectChanges();
    expect(element.textContent).toContain('No workshop sections have been added yet');
  });
  it('organizes workshops by level and progress, filters the list, and retakes a completed workshop without erasing progress', () => {
    const fixture = render();
    const completed = {
      ...workshop,
      _id: 'completed',
      name: 'Finished foundations',
      status: 'completed' as const,
      viewedPageIds: ['page1'],
    };
    const progress = catalog();
    progress.sections[0] = {
      ...progress.sections[0],
      unlockedLevel: 2,
      totalCount: 4,
      completedCount: 1,
      lockedCount: 0,
      workshops: [
        { ...workshop, _id: 'later', name: 'Later level', level: 2 },
        {
          ...workshop,
          _id: 'ready',
          name: 'Ready workshop',
          sortId: 0,
        },
        completed,
        {
          ...workshop,
          _id: 'resume',
          name: 'Continue this workshop',
          status: 'in-progress',
          sortId: 1,
        },
      ],
    };
    http.expectOne(base).flush(progress);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('Your learning');
    Array.from(element.querySelectorAll<HTMLButtonElement>('.journey__nav button'))
      .find((button) => button.textContent?.trim() === 'Workshop library')!
      .click();
    fixture.detectChanges();
    const titles = () =>
      Array.from(element.querySelectorAll('.section__row h4')).map((h) => h.textContent?.trim());
    expect(titles()).toEqual(['Continue this workshop', 'Ready workshop', 'Later level']);
    expect(element.textContent).not.toContain('Local preview options');
    expect(element.textContent).not.toContain('Try local example');
    const search = element.querySelector<HTMLInputElement>('input[type=search]')!;
    search.value = 'Ready workshop';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(titles()).toEqual(['Ready workshop']);
    search.value = 'missing';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(element.textContent).toContain('No matching workshops');
    Array.from(element.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Clear search'))!
      .click();
    fixture.detectChanges();
    element.querySelectorAll<HTMLButtonElement>('.catalog__views button')[1].click();
    fixture.detectChanges();
    expect(titles()).toEqual(['Finished foundations']);
    expect(element.textContent).toContain('Your completion and unlocked levels stay yours');
    Array.from(element.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Retake workshop'))!
      .click();
    http
      .expectOne(`${base}/workshops/completed/pages/page1`)
      .flush({ name: 'Getting started', html: '[]' });
    fixture.detectChanges();
    expect(element.querySelector('ngx-workshop-reader')?.textContent).toContain('Finished foundations');
    expect(element.textContent).toContain('Workshop complete.');
    expect(element.querySelector('.outline__progress')?.textContent).toContain('1 / 1');
    http.expectNone((request) => request.method === 'POST');
    Array.from(element.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Back to workshops'))!
      .click();
    fixture.detectChanges();
    expect(titles()).toEqual(['Finished foundations']);
  });
  it('offers an empty completed list without hiding available workshops', () => {
    const fixture = render();
    http.expectOne(base).flush(catalog());
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelectorAll<HTMLButtonElement>('.catalog__views button')[1].click();
    fixture.detectChanges();
    expect(element.textContent).toContain('Your completed workshops will appear here');
    element.querySelector<HTMLButtonElement>('.catalog__views button')!.click();
    fixture.detectChanges();
    expect(element.textContent).toContain('First component');
  });
  it('pages subjects by eight and searches across pages, including empty subjects', () => {
    const fixture = render();
    const data = catalog();
    const source = data.sections[0];
    data.sections = Array.from({ length: 81 }, (_, i) => ({
      ...source,
      title: 'Subject ' + i,
      sectionId: 's' + i,
      totalCount: i === 80 ? 0 : 1,
      lockedCount: 0,
      workshops:
        i === 80 ? [] : [{ ...workshop, sectionId: 's' + i, _id: 'w' + i, name: 'Workshop ' + i }],
    }));
    http.expectOne(base).flush(data);
    const host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(host.querySelectorAll('.directory button').length).toBe(8);
    host.querySelector<HTMLButtonElement>('[aria-label="Page 11"]')!.click();
    fixture.detectChanges();
    expect(host.querySelector('h2')?.textContent).toBe('Subject 80');
    const field = host.querySelector<HTMLInputElement>('input[type=search]')!;
    for (const [text, title] of [
      ['Workshop 39', 'Subject 39'],
      ['Subject 80', 'Subject 80'],
    ]) {
      field.value = text;
      field.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(host.querySelector('h2')?.textContent).toBe(title);
      expect(host.querySelectorAll('.directory button').length).toBe(1);
    }
    expect(host.querySelector('.section__body')?.textContent).toContain('No workshops yet');
  });

  it('opens a roadmap and practice handoff without loading or marking lessons', () => {
    const fixture = render();
    const data = catalog();
    data.sections[0].workshops = [
      {
        ...workshop,
        status: 'in-progress',
        viewedPageIds: ['page1'],
        assessmentCount: 1,
        assessmentsCompleted: false,
        workshopDocuments: [
          ...workshop.workshopDocuments,
          { _id: 'lab', kind: 'CODING_LAB', name: 'Build a counter', resourceId: 'l/1', sortId: 1 },
          { _id: 'test', kind: 'ASSESSMENT_TEST', name: 'Counter test', resourceId: 't/1', sortId: 2 },
        ],
      },
    ];
    http.expectOne(base).flush(data);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const press = (text: string) => {
      Array.from(host.querySelectorAll('button'))
        .find((b) => b.textContent?.includes(text))!
        .click();
      fixture.detectChanges();
    };
    press('View roadmap');
    expect(host.textContent).toContain('Getting started');
    press('View lab details');
    const lab = new URL(host.querySelector('a')!.href);
    expect(lab.pathname).toBe('/coding-labs/explore');
    expect(lab.searchParams.get('lab')).toBe('l/1');
    expect(lab.searchParams.get('returnTo')).toBe('/workshops/overview?workshop=w1');
    press('Back to roadmap');
    press('View checkpoint');
    const test = new URL(host.querySelector('a')!.href);
    expect(test.searchParams.get('test')).toBe('t/1');
    expect(test.searchParams.get('launch')).toBe('direct');
    http.expectNone(() => true);
  });

  it('shows progress only in the outline when the final lesson leads to a checkpoint', () => {
    const fixture = render();
    const data = catalog();
    data.sections[0].workshops = [
      {
        ...workshop,
        status: 'in-progress',
        assessmentCount: 1,
        assessmentsCompleted: false,
        workshopDocuments: [
          ...workshop.workshopDocuments,
          { _id: 'test', kind: 'ASSESSMENT_TEST', name: 'Checkpoint', resourceId: 't1', sortId: 1 },
        ],
      },
    ];
    http.expectOne(base).flush(data);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    host.querySelector<HTMLButtonElement>('.learning__actions button')!.click();
    http.expectOne(base + '/workshops/w1/pages/page1').flush({ name: 'Getting started', html: '[]' });
    fixture.detectChanges();
    expect(host.textContent).toContain('Saving page progress');
    const section = data.sections[0];
    const seen = { ...section.workshops[0], viewedPageIds: ['page1'] };
    http.expectOne(base + '/workshops/w1/pages/page1/seen').flush({
      ...data,
      sections: [{ ...section, workshops: [seen] }],
    });
    fixture.detectChanges();
    expect(host.querySelector('.outline__progress')?.textContent).toContain('1 / 1');
    expect(host.querySelector('.reader__navigation a')?.textContent).toContain('Continue: Checkpoint');
    expect(host.querySelector('.reader__completion:not(:empty)')).toBeNull();
  });

  it('keeps the lesson return address when opening a practice lab from the reader', () => {
    const fixture = render();
    const data = catalog();
    data.sections[0].workshops = [
      {
        ...workshop,
        status: 'in-progress',
        workshopDocuments: [
          ...workshop.workshopDocuments,
          { _id: 'lab', kind: 'CODING_LAB', name: 'Build a counter', resourceId: 'l/1', sortId: 1 },
        ],
      },
    ];
    http.expectOne(base).flush(data);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    host.querySelector<HTMLButtonElement>('.learning__actions button')!.click();
    http
      .expectOne(base + '/workshops/w1/pages/page1')
      .flush({ name: 'Getting started', html: '<p>Lesson</p>' });
    fixture.detectChanges();
    data.sections[0].workshops[0] = { ...data.sections[0].workshops[0], viewedPageIds: ['page1'] };
    http.expectOne(base + '/workshops/w1/pages/page1/seen').flush(data);
    fixture.detectChanges();
    host.querySelector<HTMLAnchorElement>('.reader__navigation a')!.click();
    fixture.detectChanges();
    expect(host.querySelector('h1')?.textContent).toContain('Practice lab');
    const lab = new URL(host.querySelector('a')!.href);
    expect(lab.searchParams.get('returnTo')).toBe('/workshops/overview?workshop=w1&page=page1');
    expect(lab.searchParams.get('lab')).toBe('l/1');
  });
});
