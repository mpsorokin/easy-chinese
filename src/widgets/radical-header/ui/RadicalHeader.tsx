import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import type { Radical } from '@/entities/radical/index.ts';
import { t } from '@/shared/i18n/index.ts';
import './radicalHeader.css';

type Props = {
  radical: Radical;
  view: 'overview' | 'cards' | 'mistakes';
  back: { to: string; children: string };
  title?: string;
  children?: ReactNode;
};

export default function RadicalHeader({
  radical: r,
  view,
  back,
  title,
  children,
}: Props) {
  return (
    <>
      <PageToolbar back={back}>
        <Link className="radical-brand" to="/">
          {t.appTitle}
        </Link>
      </PageToolbar>
      <header className={'radical-hero radical-hero-' + view}>
        <div className="radical-kicker">
          {t.radicalLabel}
          {view !== 'overview' && (
            <>
              {' '}
              <span lang="zh-Hans">{r.form}</span> ·{' '}
              <span lang="zh-Latn">{r.py}</span>
            </>
          )}
        </div>
        {view === 'overview' ? (
          <div className="radical-name">
            <h1>
              <span lang="zh-Hans">{r.form}</span>{' '}
              <span lang="zh-Latn">{r.py}</span>
            </h1>
            <div>
              <span lang="zh-Hans">{r.name}</span> · {r.en}
            </div>
          </div>
        ) : (
          <h1>{title}</h1>
        )}
        {children}
      </header>
    </>
  );
}
