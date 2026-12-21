import { Workshop } from '../models/workshop.models';

export type Entry = Workshop['workshopDocuments'][number];

export function pathFor(workshop: Workshop) {
  const entries = [...workshop.workshopDocuments].sort((a, b) => a.sortId - b.sortId);
  const lessons = entries.filter((e) => e.kind === 'PAGE');
  const activities = entries.filter((e) => e.kind !== 'PAGE');
  const tests = activities.filter((e) => e.kind === 'ASSESSMENT_TEST');
  const pending = tests.find(
    (e) => !e.resourceId || !workshop.completedAssessmentIds.includes(e.resourceId)
  );
  const next = lessons.find((e) => !workshop.viewedPageIds.includes(e._id));
  return {
    lessons,
    activities,
    tests,
    pending,
    next,
    number: next ? numberLabel(lessons.indexOf(next) + 1) : '',
  };
}

export function numberLabel(value: number) {
  return String(value).padStart(2, '0');
}
