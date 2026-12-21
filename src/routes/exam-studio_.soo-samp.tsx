import { createFileRoute, redirect } from '@tanstack/react-router';
import { ExamLock } from '@/components/ExamLock';
import { SooSampPractice } from '@/components/studio/SooSampPractice';
export const Route = createFileRoute('/exam-studio_/soo-samp')({
 beforeLoad: () => { throw redirect({ to: '/exam-studio', search: { exam: 'ccfp', fmt: 'cce' } }); },
 head: () => ({ meta: [
  { title: 'SOO and SAMP Practice | GP Atlas Exam Studio' },
  { name: 'description', content: '200 SOO cases and 200 SAMP questions adapted from CCE, ISCE/OSCE, CBD and StAMPS source material.' },
  { property: 'og:title', content: 'SOO and SAMP Practice | GP Atlas' },
  { property: 'og:description', content: 'Separate SOO and SAMP practice bank with candidate and examiner modes.' },
  { property: 'og:type', content: 'website' },
 ] }),
 component: () => <ExamLock><SooSampPractice /></ExamLock>,
});
