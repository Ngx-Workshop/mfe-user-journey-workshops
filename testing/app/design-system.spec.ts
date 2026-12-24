import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NgxPanel, NgxStatus } from '@tmdjr/ngx-workshop-design-system';
import { WorkshopReaderComponent } from '../../src/app/features/workshop-journey/components/workshop-reader.component';
import { WorkshopSectionComponent } from '../../src/app/features/workshop-journey/components/workshop-section.component';
import { WorkshopOutlineComponent } from '../../src/app/features/workshop-journey/components/workshop-outline.component';
import { WorkshopCatalogComponent } from '../../src/app/features/workshop-journey/components/workshop-catalog.component';
import { catalog, workshop } from '../fixtures/workshop-catalog';

const longNames = [
  'A long activity title about reliable component lifecycles and cancellation that must remain fully readable',
  'LongUnbrokenActivityName'.repeat(6),
];

function expectLabelFits(command: HTMLElement) {
  const style = getComputedStyle(command);
  expect(style.display).not.toBe('none');
  expect(style.visibility).toBe('visible');
  expect(style.whiteSpace).toBe('normal');
  expect(command.scrollWidth).toBeLessThanOrEqual(command.clientWidth);
  const bounds = command.getBoundingClientRect();
  expect(bounds.width).toBeGreaterThan(0);
  expect(bounds.height).toBeGreaterThan(0);
  const label = command.querySelector('.mdc-button__label');
  if (!label) throw new Error('Material command label missing');
  let textRectCount = 0;
  const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim() || node.parentElement?.closest('[aria-hidden="true"]')) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.width <= 0 || rect.height <= 0) continue;
      textRectCount++;
      expect(rect.left).toBeGreaterThanOrEqual(bounds.left);
      expect(rect.right).toBeLessThanOrEqual(bounds.right);
      expect(rect.top).toBeGreaterThanOrEqual(bounds.top);
      expect(rect.bottom).toBeLessThanOrEqual(bounds.bottom);
    }
  }
  expect(textRectCount).toBeGreaterThan(0);
}

describe('Workshop design-system integration', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
  });

  it('frames a read-only lesson while preserving saved heading, link and progress behavior', () => {
    const fixture = TestBed.createComponent(WorkshopReaderComponent);
    fixture.componentRef.setInput('workshop', workshop);
    fixture.componentRef.setInput('assessmentUrl', '/take-assessment-test/subjects/angular');
    fixture.componentRef.setInput('labUrl', '/coding-labs/explore');
    fixture.componentRef.setInput('pageId', 'page1');
    fixture.componentRef.setInput('blocks', [
      {
        blockId: 'body', sortIndex: 1, componentInstanceName: 'ParagraphBlockComponent',
        dataClean: '<a href="/workshops/overview">Lesson link</a>', savedAction: 'medium',
      },
      {
        blockId: 'title', sortIndex: 0, componentInstanceName: 'HeaderBlockComponent',
        dataClean: 'Original lesson heading', savedAction: 'h2',
      },
    ]);
    const seen = spyOn(fixture.componentInstance.seen, 'emit');
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const viewer = host.querySelector('ngx-editor-js2-viewer')!;
    const panel = fixture.debugElement.query(By.directive(NgxPanel)).componentInstance as NgxPanel;
    expect(panel.heading()).toBe('Lesson content');
    expect(host.querySelector('ngx-panel')?.getAttribute('role')).toBe('article');
    expect(host.querySelector('ngx-panel')?.getAttribute('aria-label')).toBe('Lesson content');
    expect(host.textContent).not.toContain('Workshop module');
    expect(host.querySelector('h2')?.textContent).toBe(workshop.name);
    expect(host.querySelector('h3')?.textContent).toBe('In this workshop');
    expect(viewer.querySelector('h2')?.textContent).toBe('Original lesson heading');
    expect(viewer.querySelector('a')?.getAttribute('href')).toBe('/workshops/overview');
    expect(host.querySelector('ngx-editor-js2, [contenteditable="true"]')).toBeNull();
    expect(host.textContent).not.toContain("won't be saved");
    expect(seen).toHaveBeenCalledOnceWith('page1');
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    expect(host.querySelector('ngx-editor-js2-viewer')).toBe(viewer);
    expect(seen).toHaveBeenCalledTimes(1);
    expect(Array.from(host.querySelectorAll('button'))
      .find(button => button.textContent?.includes('Previous lesson'))?.disabled).toBeTrue();
    const back = Array.from(host.querySelectorAll('button'))
      .find(button => button.textContent?.includes('Back to workshops'))!;
    expect(back.querySelector('.ngx-button-decoration')?.getAttribute('aria-hidden')).toBe('true');
    expect(back.disabled).toBeTrue();
    const exit = spyOn(fixture.componentInstance.exit, 'emit');
    fixture.componentRef.setInput('busy', false);
    fixture.detectChanges();
    back.focus();
    expect(document.activeElement).toBe(back);
    back.click();
    expect(exit).toHaveBeenCalledTimes(1);
  });

  it('maps every published block client and keeps embedded MFEs disabled without a resolver', async () => {
    const fixture = TestBed.createComponent(WorkshopReaderComponent);
    fixture.componentRef.setInput('workshop', workshop);
    fixture.componentRef.setInput('assessmentUrl', '/take-assessment-test/subjects/angular');
    fixture.componentRef.setInput('labUrl', '/coding-labs/explore');
    fixture.componentRef.setInput('pageId', 'page1');
    fixture.componentRef.setInput('blocks', [
      {
        blockId: 'quote', sortIndex: 0,
        componentInstanceName: 'NgxEditorJs2BlockquotesComponent',
        dataClean: '<strong>Quoted lesson</strong>', savedAction: 'medium',
      },
      {
        blockId: 'code', sortIndex: 1,
        componentInstanceName: 'NgxEditorJs2CodemirrorComponent',
        dataClean: 'const answer = 42;', savedAction: 'text/typescript',
      },
      {
        blockId: 'image', sortIndex: 2,
        componentInstanceName: 'NgxEditorJs2ImageComponent',
        dataClean: JSON.stringify({ url: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', title: 'Lesson image' }),
      },
      {
        blockId: 'diagram', sortIndex: 3,
        componentInstanceName: 'NgxEditorJs2MermaidjsComponent',
        dataClean: '',
      },
      {
        blockId: 'embed', sortIndex: 4,
        componentInstanceName: 'NgxEditorJs2MfeLoaderComponent',
        dataClean: JSON.stringify({
          url: 'https://untrusted.invalid/remoteEntry.js',
          remoteName: 'untrusted',
          exposedModule: './Component',
        }),
      },
      {
        blockId: 'panel', sortIndex: 5,
        componentInstanceName: 'NgxEditorJs2PanelComponent',
        dataClean: '<em>Nested panel content</em>', savedAction: 'tip',
      },
      {
        blockId: 'quiz', sortIndex: 6,
        componentInstanceName: 'NgxEditorJs2PopQuizComponent',
        dataClean: JSON.stringify({
          question: 'Choose the answer',
          choices: [{ value: 'Right' }, { value: 'Wrong' }],
          answer: 'Right',
          correctResponse: 'Correct',
          incorrectResponse: 'Try again',
        }),
      },
      {
        blockId: 'unknown', sortIndex: 7,
        componentInstanceName: 'UnknownBlockComponent',
        dataClean: 'Unsafe fallback must not render',
      },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    for (const selector of [
      'ngx-editor-js2-blockquotes-client',
      'ngx-editor-js2-codemirror-client',
      'ngx-editor-js2-image-client',
      'ngx-editor-js2-mermaidjs-client',
      'ngx-editor-js2-mfe-loader-client',
      'ngx-editor-js2-panel-client',
      'ngx-editor-js2-pop-quiz-client',
    ]) {
      expect(host.querySelector(selector))
        .withContext(`Expected mapped client ${selector}`)
        .not.toBeNull();
    }
    expect(host.querySelector('.cm-content')?.getAttribute('contenteditable')).toBe('false');
    const embed = host.querySelector('ngx-editor-js2-mfe-loader-client')!;
    expect(embed.querySelector('[role="status"]')?.textContent).toContain('Embedded component unavailable.');
    expect(embed.querySelector('iframe, button')).toBeNull();
    expect(host.textContent).toContain('Unsupported block');
    expect(host.textContent).not.toContain('Unsafe fallback must not render');
    expect(host.querySelector('ngx-editor-js2')).toBeNull();
    const quiz = host.querySelector('ngx-editor-js2-pop-quiz-client')!;
    quiz.querySelector<HTMLButtonElement>('button')!.click();
    fixture.detectChanges();
    expect(quiz.textContent).toContain('Correct');
  });

  for (const [status, completed, label, tone] of [
    ['available', false, 'Ready to start', 'info'],
    ['in-progress', false, 'In progress', 'warning'],
    ['completed', true, 'Completed', 'success'],
  ] as const) {
    it(`preserves ${status} row meaning, headings and command intent`, () => {
      const fixture = TestBed.createComponent(WorkshopSectionComponent);
      const item = { ...workshop, status };
      fixture.componentRef.setInput('section', {
        ...catalog().sections[0], workshops: [item],
      });
      fixture.componentRef.setInput('completed', completed);
      fixture.componentRef.setInput('assessmentUrl', '/take-assessment-test/subjects/angular');
      fixture.detectChanges();
      const host: HTMLElement = fixture.nativeElement;
      expect(host.querySelector('h2')?.textContent).toBe('Angular');
      expect(host.querySelector('article h4')?.textContent).toBe(workshop.name);
      const badge = fixture.debugElement.query(By.directive(NgxStatus)).componentInstance as NgxStatus;
      expect(badge.label()).toBe(label);
      expect(badge.tone()).toBe(tone);
      const { retake, start, roadmap } = fixture.componentInstance;
      const command = spyOn(completed ? retake : status === 'in-progress' ? roadmap : start, 'emit');
      const restart = status === 'in-progress' ? spyOn(start, 'emit') : undefined;
      const button = host.querySelector<HTMLButtonElement>('article button')!;
      expect(button.querySelector('.ngx-button-decoration')?.getAttribute('aria-hidden')).toBe('true');
      button.click();
      expect(command).toHaveBeenCalledOnceWith(item);
      if (restart) expect(restart).not.toHaveBeenCalled();
      fixture.componentRef.setInput('busy', true);
      fixture.detectChanges();
      expect(button.disabled).toBeTrue();
    });
  }

  it('retains native list toggles and published empty-state command intent', () => {
    const fixture = TestBed.createComponent(WorkshopCatalogComponent);
    fixture.componentRef.setInput('sections', []);
    fixture.componentRef.setInput('assessmentLinks', {});
    fixture.componentRef.setInput('query', 'missing');
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const toggles = host.querySelectorAll<HTMLButtonElement>('.catalog__views button');
    expect(toggles.length).toBe(2);
    expect(toggles[0].getAttribute('aria-pressed')).toBe('true');
    expect(toggles[1].getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('.catalog__views .ngx-button')).toBeNull();
    const clear = host.querySelector<HTMLButtonElement>('.catalog__empty button')!;
    expect(clear.querySelector('.ngx-button-decoration')?.getAttribute('aria-hidden')).toBe('true');
    const query = spyOn(fixture.componentInstance.queryChange, 'emit');
    clear.focus();
    expect(document.activeElement).toBe(clear);
    clear.click();
    expect(query).toHaveBeenCalledOnceWith('');
    fixture.componentRef.setInput('query', '');
    fixture.componentRef.setInput('view', 'completed');
    fixture.detectChanges();
    const view = spyOn(fixture.componentInstance.viewChange, 'emit');
    host.querySelector<HTMLButtonElement>('.catalog__empty button')!.click();
    expect(view).toHaveBeenCalledOnceWith('active');
  });

  for (const name of longNames) {
  it(`wraps ${name.includes(' ') ? 'multi-word' : 'unbroken'} outline labels at 260px while preserving current, disabled and modifier-link semantics`, () => {
    const fixture = TestBed.createComponent(WorkshopOutlineComponent);
    const item = {
      ...workshop,
      workshopDocuments: [
        { ...workshop.workshopDocuments[0], name },
        { _id: 'assessment', kind: 'ASSESSMENT_TEST' as const, name, sortId: 1, resourceId: 'assessment1' },
        { _id: 'lab', kind: 'CODING_LAB' as const, name, sortId: 2, resourceId: 'lab1' },
      ],
    };
    fixture.componentRef.setInput('workshop', item);
    fixture.componentRef.setInput('assessmentUrl', '/take-assessment-test/subjects/angular');
    fixture.componentRef.setInput('labUrl', '/coding-labs/explore?returnTo=%2Fworkshops%2Foverview');
    fixture.componentRef.setInput('pageId', 'page1');
    fixture.componentRef.setInput('example', true);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    host.style.width = '260px';
    const buttons = host.querySelectorAll<HTMLButtonElement>('.outline__entry button');
    expect(buttons.length).toBe(2);
    const page = buttons[0], assessment = buttons[1];
    expect(page.getAttribute('aria-current')).toBe('step');
    expect(page.disabled).toBeFalse();
    expect(assessment.disabled).toBeFalse();
    const read = spyOn(fixture.componentInstance.read, 'emit');
    const assess = spyOn(fixture.componentInstance.assess, 'emit');
    page.focus();
    expect(document.activeElement).toBe(page);
    page.click();
    assessment.click();
    expect(read).toHaveBeenCalledOnceWith('page1');
    expect(assess).toHaveBeenCalledOnceWith('assessment1');
    const anchor = host.querySelector<HTMLAnchorElement>('.outline__entry a')!;
    const href = '/coding-labs/explore?returnTo=%2Fworkshops%2Foverview&lab=lab1&launch=direct';
    expect(anchor.getAttribute('href')).toBe(href);
    for (const command of [page, assessment, anchor]) {
      expect(command.textContent).toContain(name);
      expect(command.querySelector('.ngx-button-decoration')?.getAttribute('aria-hidden')).toBe('true');
      expectLabelFits(command);
      expect(command.getBoundingClientRect().right).toBeLessThanOrEqual(host.getBoundingClientRect().right);
    }
    const activity = spyOn(fixture.componentInstance.activity, 'emit');
    for (const modifier of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }]) {
      const event = new MouseEvent('click', { ...modifier, bubbles: true, cancelable: true });
      anchor.addEventListener('click', () => {
        expect(event.defaultPrevented).toBeFalse();
        event.preventDefault();
      }, { once: true });
      anchor.dispatchEvent(event);
      expect(activity).toHaveBeenCalledWith({ url: href, event });
    }
    expect(activity).toHaveBeenCalledTimes(3);
    fixture.componentRef.setInput('workshop', { ...item, completedAssessmentIds: ['assessment1'] });
    fixture.detectChanges();
    expect(assessment.disabled).toBeTrue();
    assessment.click();
    expect(assess).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    expect(page.disabled).toBeTrue();
    page.click();
    expect(read).toHaveBeenCalledTimes(1);
    expect(host.querySelector('.outline__entry a')).toBeNull();
    const busyCommands = host.querySelectorAll<HTMLButtonElement>('.outline__entry button');
    expect(busyCommands.length).toBe(3);
    expect(Array.from(busyCommands).every(button => button.disabled)).toBeTrue();
  });
  }

  for (const name of longNames) {
  for (const kind of ['PAGE', 'ASSESSMENT_TEST', 'CODING_LAB'] as const) {
    it(`keeps the full ${name.includes(' ') ? 'multi-word' : 'unbroken'} ${kind} Continue label within a 260px navigation row and retains its native action`, () => {
      const fixture = TestBed.createComponent(WorkshopReaderComponent);
      fixture.componentRef.setInput('workshop', {
        ...workshop, viewedPageIds: ['page1'],
        workshopDocuments: [...workshop.workshopDocuments, {
          _id: 'next', kind, name, sortId: 1, resourceId: 'activity1',
        }],
      });
      fixture.componentRef.setInput('assessmentUrl', '/take-assessment-test/subjects/angular');
      fixture.componentRef.setInput('labUrl', '/coding-labs/explore');
      fixture.componentRef.setInput('example', kind === 'ASSESSMENT_TEST');
      fixture.componentRef.setInput('pageId', 'page1');
      fixture.componentRef.setInput('blocks', []);
      fixture.detectChanges();
      const host: HTMLElement = fixture.nativeElement;
      const row = host.querySelector<HTMLElement>('.reader__navigation')!;
      row.style.width = '260px';
      const command = row.querySelector<HTMLButtonElement | HTMLAnchorElement>('[mat-flat-button]')!;
      expect(command.textContent?.trim()).toBe('Continue: ' + name);
      expect(command.querySelector('.ngx-button-decoration')?.getAttribute('aria-hidden')).toBe('true');
      expectLabelFits(command);
      expect(command.getBoundingClientRect().right).toBeLessThanOrEqual(row.getBoundingClientRect().right);
      command.focus();
      expect(document.activeElement).toBe(command);
      if (kind === 'CODING_LAB') {
        const href = '/coding-labs/explore?lab=activity1&launch=direct';
        expect(command.getAttribute('href')).toBe(href);
        const activity = spyOn(fixture.componentInstance.activity, 'emit');
        const event = new MouseEvent('click', { ctrlKey: true, bubbles: true, cancelable: true });
        command.addEventListener('click', () => {
          expect(event.defaultPrevented).toBeFalse();
          event.preventDefault();
        }, { once: true });
        command.dispatchEvent(event);
        expect(activity).toHaveBeenCalledOnceWith({ url: href, event });
      } else {
        if (!(command instanceof HTMLButtonElement)) throw new Error('Continue command must remain a native button');
        const action = spyOn(kind === 'PAGE' ? fixture.componentInstance.read : fixture.componentInstance.assess, 'emit');
        command.click();
        expect(action).toHaveBeenCalledOnceWith(kind === 'PAGE' ? 'next' : 'activity1');
        fixture.componentRef.setInput('busy', true);
        fixture.detectChanges();
        expect(command.disabled).toBeTrue();
        command.click();
        expect(action).toHaveBeenCalledTimes(1);
      }
      if (kind === 'CODING_LAB') {
        fixture.componentRef.setInput('busy', true);
        fixture.detectChanges();
        expect(row.querySelector('a')).toBeNull();
        expect(row.querySelector<HTMLButtonElement>('[mat-flat-button]')?.disabled).toBeTrue();
      }
    });
  }
  }
});
