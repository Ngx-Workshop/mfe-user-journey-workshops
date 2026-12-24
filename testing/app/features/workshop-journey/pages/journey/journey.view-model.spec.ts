import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {
  ActivatedRoute,
  Router,
  convertToParamMap,
} from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { JourneyViewModel } from '../../../../../../src/app/features/workshop-journey/pages/journey/journey.view-model';
import { WorkshopJourneyComponent } from '../../../../../../src/app/features/workshop-journey/pages/journey/workshop-journey.component';
import { activityUrl } from '../../../../../../src/app/features/workshop-journey/utils/activity-url';
import {
  catalog,
  workshop,
} from '../../../../../fixtures/workshop-catalog';

describe('Workshop activity continuity', () => {
  it('launches the configured entry test directly from the subject', () => {
    TestBed.configureTestingModule({
      providers: [
        JourneyViewModel,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const vm = TestBed.inject(JourneyViewModel);
    const progress = catalog();
    const section = progress.sections[0];
    TestBed.inject(HttpTestingController)
      .expectOne('/api/user-metadata/workshop-progress')
      .flush({
        ...progress,
        sections: [
          {
            ...section,
            workshops: [],
            entryAssessmentId: 'entry-id',
          },
        ],
      });
    const url = new URL(
      vm.assessmentLinks()[section.sectionId],
      'https://example.test'
    );
    expect(url.searchParams.get('test')).toBe('entry-id');
    expect(url.searchParams.get('launch')).toBe('direct');
    expect(url.searchParams.get('returnTo')).toBe('/workshops/overview?subject=angular');
    const legacy = new URL(vm.assessmentUrl('go/one'), 'https://example.test');
    expect(legacy.searchParams.get('returnTo')).toBe('/workshops/overview?subject=go%2Fone');
    expect(legacy.searchParams.has('launch')).toBeFalse();
  });

  it('restores the library subject even when another workshop is in progress', () => {
    const params = new BehaviorSubject(convertToParamMap({ subject: 'go-id' }));
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { queryParamMap: params } },
      ],
    });
    const fixture = TestBed.createComponent(WorkshopJourneyComponent);
    const vm = fixture.componentInstance.vm;
    const element = fixture.nativeElement as HTMLElement;
    const selected = () =>
      element.querySelector('ngx-workshop-directory button[aria-pressed="true"] b')?.textContent;
    const http = TestBed.inject(HttpTestingController);
    const progress = catalog();
    const angular = progress.sections[0];
    angular.workshops = [{ ...workshop, status: 'in-progress' }];
    progress.sections.push({
      ...angular,
      sectionId: 'go-id',
      title: 'GO',
      workshops: [{ ...workshop, sectionId: 'go-id', _id: 'go-workshop', name: 'Intro to GO' }],
    });
    http.expectOne('/api/user-metadata/workshop-progress').flush(progress);
    fixture.detectChanges();
    expect(vm.learning()).toBeFalse();
    expect(selected()).toBe('GO');
    expect(element.textContent).toContain('Intro to GO');
    expect(element.textContent).toContain('Start workshop');
    expect(vm.selectedId()).toBeNull();

    element.querySelector<HTMLButtonElement>('ngx-workshop-directory button')!.click();
    vm.refresh();
    http.expectOne('/api/user-metadata/workshop-progress').flush(progress);
    fixture.detectChanges();
    expect(selected()).toBe('Angular');

    params.next(convertToParamMap({ subject: 'removed' }));
    fixture.detectChanges();
    expect(selected()).toBe('Angular');
    http.verify();
  });
  it('restores a returned lesson from server progress without starting another workshop', () => {
    const params = new BehaviorSubject(
      convertToParamMap({ workshop: 'w1', page: 'page2' })
    );
    const router = {
      navigate: jasmine.createSpy('navigate').and.resolveTo(true),
      navigateByUrl: jasmine
        .createSpy('navigateByUrl')
        .and.resolveTo(true),
    };
    TestBed.configureTestingModule({
      providers: [
        JourneyViewModel,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: router },
        {
          provide: ActivatedRoute,
          useValue: { queryParamMap: params },
        },
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    const vm = TestBed.inject(JourneyViewModel);
    const progress = catalog();
    progress.sections[0].workshops = [
      {
        ...workshop,
        status: 'in-progress',
        viewedPageIds: ['page1', 'page2'],
        workshopDocuments: [
          ...workshop.workshopDocuments,
          {
            _id: 'page2',
            name: 'Next lesson',
            kind: 'PAGE',
            sortId: 1,
          },
        ],
      },
    ];
    http
      .expectOne('/api/user-metadata/workshop-progress')
      .flush(progress);
    TestBed.tick();
    http
      .expectOne(
        '/api/user-metadata/workshop-progress/workshops/w1/pages/page2'
      )
      .flush({ name: 'Next lesson', html: '' });
    expect(vm.selectedId()).toBe('w1');
    expect(vm.pageId()).toBe('page2');
    vm.seen('page2');
    const revisit = http.expectOne(
      '/api/user-metadata/workshop-progress/workshops/w1/pages/page2/seen'
    );
    expect(revisit.request.method).toBe('POST');
    revisit.flush(progress);
    expect(vm.selected()?.viewedPageIds).toEqual(['page1', 'page2']);
    const assessment = new URL(
      vm.assessmentUrl('angular', 'test/one'),
      'https://example.test'
    );
    expect(assessment.pathname).toBe(
      '/take-assessment-test/subjects/angular'
    );
    expect(assessment.searchParams.has('view')).toBeFalse();
    expect(assessment.searchParams.has('subject')).toBeFalse();
    expect(
      new URL(vm.assessmentUrl('section/one'), 'https://example.test')
        .pathname
    ).toBe('/take-assessment-test/subjects/section%2Fone');
    const readerAssessment = new URL(
      activityUrl(vm.assessmentUrl('angular'), 'test', 'test/one')!,
      'https://example.test'
    );
    expect(readerAssessment.pathname).toBe(assessment.pathname);
    expect(
      [...readerAssessment.searchParams.entries()].sort()
    ).toEqual([...assessment.searchParams.entries()].sort());
    expect(assessment.searchParams.get('test')).toBe('test/one');
    expect(assessment.searchParams.get('launch')).toBe('direct');
    expect(assessment.searchParams.get('returnTo')).toBe(
      '/workshops/overview?workshop=w1&page=page2'
    );
    const lab = new URL(vm.labUrl('lab/one'), 'https://example.test');
    expect(lab.pathname).toBe('/coding-labs/explore');
    expect(lab.searchParams.get('returnTo')).toBe(
      '/workshops/overview?workshop=w1&page=page2'
    );
    const readerLab = new URL(
      activityUrl(vm.labUrl(''), 'lab', 'lab/one')!,
      'https://example.test'
    );
    expect(readerLab.pathname).toBe(lab.pathname);
    expect([...readerLab.searchParams.entries()].sort()).toEqual(
      [...lab.searchParams.entries()].sort()
    );
    expect(lab.searchParams.get('launch')).toBe('direct');
    expect(lab.searchParams.get('lab')).toBe('lab/one');
    expect(lab.searchParams.get('workshopName')).toBe(workshop.name);
    const click = new MouseEvent('click', { cancelable: true });
    vm.activity({ url: lab.pathname + lab.search, event: click });
    expect(click.defaultPrevented).toBeTrue();
    expect(router.navigateByUrl).toHaveBeenCalledWith(
      lab.pathname + lab.search
    );
    for (const modifier of [
      { ctrlKey: true }, { metaKey: true }, { shiftKey: true },
      { altKey: true }, { button: 1 },
    ]) {
      const modifiedClick = new MouseEvent('click', { cancelable: true, ...modifier });
      vm.activity({ url: lab.pathname + lab.search, event: modifiedClick });
      expect(modifiedClick.defaultPrevented).toBeFalse();
      expect(router.navigateByUrl).toHaveBeenCalledTimes(1);
    }
    params.next(convertToParamMap({ workshop: 'unavailable' }));
    expect(vm.selectedId()).toBeNull();
    expect(vm.message()).toContain('unavailable');
    params.next(convertToParamMap({}));
    expect(vm.selectedId()).toBeNull();
    http.verify();
  });
});
