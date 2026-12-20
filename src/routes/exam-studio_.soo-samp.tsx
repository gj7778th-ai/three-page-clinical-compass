import { createFileRoute } from '@tanstack/react-router';
import { ExamLock } from '@/components/ExamLock';
import { SooSampPractice } from '@/components/studio/SooSampPractice';
export const Route = createFileRoute('/exam-studio_/soo-samp')({
 head:()=>({meta:[{title:'SOO & SAMP Practice | GP Atlas Exam Studio'},{name:'description',content:'200 SOO cases and 200 SAMP practice questions.'}]}),
 component:()=> <ExamLock><SooSampPractice /></ExamLock>,
});