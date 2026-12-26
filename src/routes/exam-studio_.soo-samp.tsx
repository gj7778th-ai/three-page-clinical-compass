import { createFileRoute, redirect } from '@tanstack/react-router';
export const Route = createFileRoute('/exam-studio_/soo-samp')({
 beforeLoad: () => { throw redirect({ to: '/exam-studio', search: { exam: 'ccfp', fmt: 'cce' } }); },
 head: () => ({ meta: [
  { title: 'SOO and SAMP Practice | GP Atlas Exam Studio' },
  { name: 'description', content: 'SOO consultations and four-question SAMP cases for CCFP practice, with Candidate and Examiner tabs.' },
  { property: 'og:title', content: 'SOO and SAMP Practice | GP Atlas' },
  { property: 'og:description', content: 'Separate SOO and SAMP practice bank with candidate and examiner modes.' },
  { property: 'og:type', content: 'website' },
 ] }),
});
