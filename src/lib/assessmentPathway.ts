import type { Presentation } from './presentations';

const lines = (value: unknown): string[] => {
  if (typeof value === 'string') return value.trim() ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(lines);
  if (value && typeof value === 'object') return [Object.values(value).flatMap(lines).join(' — ')].filter(Boolean);
  return [];
};
/** Fill display gaps only from authored actions or assessment branches; never write treatment. */
export function assessmentPathway(p: Presentation): { steps: string[]; origin: 'authored' | 'actions' | 'assessment' | 'none' } {
  const authored = lines(p.pathway);
  if (authored.length) return { steps: authored, origin: 'authored' };
  const t = p.template ?? {};
  const actions = lines(t['actions']);
  if (actions.length) return { steps: [...new Set([...actions, ...lines(p.followUp)])], origin: 'actions' };
  const questions = Array.isArray(t['questionLinks']) ? t['questionLinks'] : [];
  const branches = questions.flatMap((question: unknown) => {
    if (!question || typeof question !== 'object') return [];
    const q = question as Record<string, unknown>;
    const prompt = typeof q['q'] === 'string' ? q['q'] : '';
    const answers = Array.isArray(q['answers']) ? q['answers'] : [];
    return answers.flatMap((answer: unknown) => {
      if (!answer || typeof answer !== 'object') return [];
      const a = answer as Record<string, unknown>;
      const text = [a['answer'], a['pointsTo'], a['why']].filter((v): v is string => typeof v === 'string' && !!v.trim());
      return prompt && text.length ? [`${prompt} — ${text.join(' → ')}`] : [];
    });
  });
  if (branches.length) return { steps: [...branches, ...lines(p.followUp)], origin: 'assessment' };
  const follow = lines(p.followUp);
  return { steps: follow, origin: follow.length ? 'actions' : 'none' };
}