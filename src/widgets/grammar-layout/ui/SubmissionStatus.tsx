import type { Submission } from '@/entities/grammar/index.ts';
import { statusOf } from '@/features/grammar-practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import '@/widgets/grammar-layout/ui/grammar.css';

const LABEL = {
  pending: t.grammar.writingPending,
  passed: t.grammar.writingPassed,
  failed: t.grammar.writingNotPassed,
} as const;

export default function SubmissionStatus({
  submission,
}: {
  submission: Submission;
}) {
  const status = statusOf(submission);
  return (
    <span className="grammar-status" data-status={status}>
      {LABEL[status]}
    </span>
  );
}
