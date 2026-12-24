import type { ReactNode } from 'react';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import '@/widgets/grammar-layout/ui/grammar.css';

// A page of the grammar course: the row at the top and the look they share. `reading`: a
// narrow page, for text.
export default function GrammarLayout({
  back,
  reading = false,
  children,
}: {
  back: { to: string; children: string };
  reading?: boolean;
  children: ReactNode;
}) {
  return (
    <main
      className={
        'app page-frame grammar-page' + (reading ? ' grammar-reading' : '')
      }
    >
      <PageToolbar back={back} />
      {children}
    </main>
  );
}
