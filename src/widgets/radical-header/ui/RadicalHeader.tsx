import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import type { Radical } from '@/entities/radical/index.ts';
import { t } from '@/shared/i18n/index.ts';
import './radicalHeader.css';

type Back = { to: string; children: string };

// The toolbar and the banner of a `radical-screen` page.
export function ScreenHeader({
  view,
  back,
  kicker,
  children,
}: {
  view: 'overview' | 'cards' | 'mistakes';
  back: Back;
  kicker: ReactNode;
  children?: ReactNode;
}) {
  return (
    <>
      <PageToolbar back={back}>
        <Link className="radical-brand" to="/">
          {t.appTitle}
        </Link>
      </PageToolbar>
      <header className={'radical-hero radical-hero-' + view}>
        <div className="radical-kicker">{kicker}</div>
        {children}
      </header>
    </>
  );
}

type Props = {
  radical: Radical;
  view: 'overview' | 'cards' | 'mistakes';
  back: Back;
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
    <ScreenHeader
      view={view}
      back={back}
      kicker={
        <>
          {t.radicalLabel}
          {view !== 'overview' && (
            <>
              {' '}
              <span lang="zh-Hans">{r.form}</span> ·{' '}
              <span lang="zh-Latn">{r.py}</span>
            </>
          )}
        </>
      }
    >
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
    </ScreenHeader>
  );
}
