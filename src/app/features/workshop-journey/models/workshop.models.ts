import type {
  WorkshopSectionProgressDto,
  WorkshopProgressDto,
} from '@tmdjr/user-metadata-contracts';
// Additive field until the generated progress contract is published.
export type SectionProgress = WorkshopSectionProgressDto & {
  entryAssessmentId?: string;
};
export type ProgressCatalog = Omit<
  WorkshopProgressDto,
  'sections'
> & { sections: SectionProgress[] };
export type {
  EligibleWorkshopDto as Workshop,
  WorkshopReadingDto as Reading,
  DemoAssessmentResultDto as SampleResult,
} from '@tmdjr/user-metadata-contracts';
export type SampleAnswer = 'component' | 'database';
