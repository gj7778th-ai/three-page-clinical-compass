import { createFileRoute, redirect } from '@tanstack/react-router';
import { ExamLock } from '@/components/ExamLock';
import { CcfpPractice } from '@/components/studio/CcfpPractice';

export const Route = createFileRoute('/exam-studio_/ccfp')({
  beforeLoad: () => { throw redirect({ to: '/exam-studio', search: { exam: 'ccfp', fmt: 'cce' } }); },
  head: () => ({ meta: [
    { title: 'CCFP Practice Adaptations | GP Atlas Exam Studio' },
    { name: 'description', content: 'Source-supported SOO-style consultations and SAMP-style short-menu practice in GP Atlas.' },
    { property: 'og:title', content: 'CCFP Practice Adaptations | GP Atlas' },
    { property: 'og:description', content: 'Supplementary family-medicine study adaptations with patient summaries and examiner material.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: () => <ExamLock><CcfpPractice /></ExamLock>,
});
