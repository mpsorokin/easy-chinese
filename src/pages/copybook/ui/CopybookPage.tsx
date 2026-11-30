// The copybook page: one character set to write character by character. The routes that
// build a set from the URL are in CopybookScreen.tsx.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import Header from '@/features/copybook/ui/Header.tsx';
import StrokeOrder from '@/entities/hanzi/ui/StrokeOrder.tsx';
import CopybookSteps from '@/features/copybook/ui/CopybookSteps.tsx';
import WritingCell from '@/entities/hanzi/ui/WritingCell.tsx';
import type { WriterHandle } from '@/entities/hanzi/model/writer.ts';
import SummaryOverlay from '@/features/copybook/ui/SummaryOverlay.tsx';
import SetComplete from '@/features/copybook/ui/SetComplete.tsx';
import WordContext from '@/features/copybook/ui/WordContext.tsx';
import Controls from '@/features/copybook/ui/Controls.tsx';
import SettingsPanel from '@/features/copybook/ui/SettingsPanel.tsx';
import PageToolbar from '@/features/toggle-theme/ui/PageToolbar.tsx';
import { normalizeLastChar, wrapAt } from '@/entities/hanzi/model/chars.ts';
import type { CharEntry, HskWord } from '@/entities/hanzi/model/types.ts';
import type { FinalGrade } from '@/entities/exercise/model/grading.ts';
import { copybookStore } from '@/entities/settings/model/copybookStore.ts';
import type { LastKey } from '@/entities/settings/model/copybookStore.ts';
import { useProgress } from '@/entities/progress/model/useProgress.ts';
import { normalizeSettings } from '@/entities/settings/model/settings.ts';
import { usePersistentState } from '@/shared/hooks/usePersistentState.ts';
import { useCharData } from '@/entities/hanzi/model/useCharData.ts';
import { useCopybook } from '@/features/copybook/model/useCopybook.ts';
import { t } from '@/shared/i18n/en.ts';
import WriteIcon from '@/shared/ui/WriteIcon.tsx';
import '@/pages/copybook/ui/write.css';

// The stroke-order strip is shown unless the user hid it.
const normalizeShown = (raw: unknown): boolean => raw !== false;
// Open character of a finite set: checked against the set itself, '' when missing.
const normalizeSetChar = (raw: unknown): string =>
  typeof raw === 'string' ? raw : '';

// What the copybook cycles through. Every set comes from the URL, so a page survives a
// reload or a shared link, and keeps its own open character (lastKey).
export type CopybookSet = {
  id: string; // remounts the copybook when the set changes
  list: readonly CharEntry[];
  lastKey: LastKey;
  back: { to: string; label: string };
  level?: string; // HSK level shown next to the counter
  exitable: boolean; // a "leave the set" button that opens the deck copybook
  // The decks go round and round; every other set ends with a summary after its last
  // character instead of starting over from the first one.
  wrap?: boolean;
  words?: readonly HskWord[]; // lesson words, to show which word a character belongs to
};

// The page that opened a set may pass the character to start at ({ start } in the
// navigation state); otherwise the set's last open character is used.
function startChar(state: unknown, list: readonly CharEntry[]) {
  if (state === null || typeof state !== 'object' || !('start' in state))
    return undefined;
  const { start } = state;
  return typeof start === 'string' && list.some((e) => e.c === start)
    ? start
    : undefined;
}

// Remounts the page when the set changes.
export default function Copybook({ set }: { set: CopybookSet }) {
  return <CopybookPage key={set.id} set={set} />;
}

function CopybookPage({ set }: { set: CopybookSet }) {
  const { list, back } = set;
  const location = useLocation();
  const navigate = useNavigate();
  const start = startChar(location.state, list);
  const wrap = set.wrap ?? false;
  const [lastChar, setLastChar] = usePersistentState(
    copybookStore,
    set.lastKey,
    wrap ? normalizeLastChar : normalizeSetChar,
    { sync: false, initial: start }, // each tab keeps its own open character
  );
  // Every character of a finite set has been written: its summary replaces the cell.
  const [complete, setComplete] = useState(false);
  // The start character is used once: drop it, so a reload keeps the current one.
  useEffect(() => {
    if (start)
      void navigate(location.pathname + location.search, {
        replace: true,
        state: null,
      });
  }, [start, navigate, location.pathname, location.search]);
  const [settings, setSettings] = usePersistentState(
    copybookStore,
    'settings',
    normalizeSettings,
  );
  const [strokeOrderShown, setStrokeOrderShown] = usePersistentState(
    copybookStore,
    'strokeOrderShown',
    normalizeShown,
  );
  const { best, record } = useProgress();

  const writerRef = useRef<WriterHandle>(null);
  // Without a stored character a set opens at its first character not written yet
  // (chosen once: writing it must not move the page on by itself).
  const [firstOpen] = useState(() =>
    Math.max(
      0,
      list.findIndex((x) => !best[x.c]),
    ),
  );
  const stored = list.findIndex((x) => x.c === lastChar);
  const idx = stored >= 0 ? stored : firstOpen;
  const item = wrapAt(list, idx);
  // Warm up the characters ‹ › open next (a finite set's ends wrap here too: after the
  // last character "Again" starts over from the first).
  const charData = useCharData(item.c, [
    wrapAt(list, idx - 1).c,
    wrapAt(list, idx + 1).c,
  ]);
  const { data } = charData; // null while loading or after an error

  // Event handler (called when the last step is done), not during render.
  const onFinish = useCallback(
    (char: string, { grade, total }: FinalGrade) =>
      record({
        char,
        mode: 'copybook',
        grade,
        mistakes: total,
        at: Date.now(),
      }),
    [record],
  );

  const copybook = useCopybook({
    item,
    data,
    settings,
    writerRef,
    onFinish,
  });

  const retryLoad = () => {
    charData.retry();
    copybook.reset(); // new quizKey makes WritingCell load the character again
  };

  const show = (c: string) => {
    setLastChar(c);
    copybook.reset();
  };
  const isLast = idx === list.length - 1;
  const go = (i: number) => {
    if (!wrap && (i < 0 || i >= list.length)) return;
    show(wrapAt(list, i).c);
  };
  // A character skipped earlier, to come back to after the last one.
  const skipped = wrap
    ? undefined
    : list.find((x, i) => i !== idx && !best[x.c]);
  // "Next" after a finished character: the next one, then any skipped one; after the
  // last of a finite set the set is done (and opens at its start next time).
  const advance = () => {
    if (wrap || !isLast) return go(idx + 1);
    if (skipped) return show(skipped.c);
    setLastChar(list[0]!.c);
    copybook.reset();
    setComplete(true);
  };
  const writeAgain = () => {
    setLastChar(list[0]!.c);
    copybook.reset();
    setComplete(false);
  };

  return (
    <main className="page-frame write-page">
      <div className="write-context">
        <PageToolbar
          back={{ to: back.to, className: 'write-back', children: back.label }}
        />
        <div className="write-progress">
          {set.level && (
            <span className="write-level">{t.levelTitle(set.level)}</span>
          )}
          <span>
            {complete
              ? t.writeProgress(list.length, list.length)
              : t.characterOf(idx + 1, list.length)}
          </span>
          {set.exitable && (
            // A set lives in the URL, so leaving it means opening the deck copybook.
            <Link className="write-exit" to="/write">
              {t.practiceExit}
            </Link>
          )}
        </div>
      </div>

      {complete ? (
        <SetComplete list={list} best={best} back={back} onAgain={writeAgain} />
      ) : (
        <>
          <Header
            item={item}
            stars={best[item.c]}
            onPrev={() => go(idx - 1)}
            onNext={() => go(idx + 1)}
            hasPrev={wrap || idx > 0}
            hasNext={wrap || !isLast}
          />

          <WordContext char={item.c} words={set.words} />

          <StrokeOrder
            data={data}
            current={copybook.curStroke}
            onPick={(i) => writerRef.current?.highlight(i)}
            shown={strokeOrderShown}
            onToggle={() => setStrokeOrderShown((v) => !v)}
          />

          <CopybookSteps
            data={data}
            step={copybook.step}
            results={copybook.results}
            gridKind={settings.grid}
          />

          <WritingCell
            ref={writerRef}
            char={item.c}
            gridKind={settings.grid}
            outline={copybook.outline}
            active={copybook.active}
            quizKey={copybook.quizKey}
            strict={settings.strict}
            hint={settings.hint}
            speed={settings.speed}
            {...copybook.handlers}
          >
            <SummaryOverlay
              item={item}
              summary={copybook.summary}
              onAgain={copybook.reset}
              onNext={advance}
              nextLabel={!wrap && isLast && !skipped ? t.finishSet : undefined}
            />
          </WritingCell>

          {/* Only a failed load is reported here; stroke-by-stroke hints are not shown. */}
          {charData.status === 'error' && (
            <div className="status err" role="alert">
              <WriteIcon name="info" />
              <span>
                {t.loadError}
                <button className="retry" onClick={retryLoad}>
                  {t.retry}
                </button>
              </span>
            </div>
          )}

          <Controls
            onShow={copybook.showAnimation}
            onHint={copybook.showHint}
            onRestart={copybook.reset}
          />
        </>
      )}

      <SettingsPanel settings={settings} onChange={setSettings} />

      {back.to !== '/' && (
        <Link className="write-home" to="/">
          {t.homeLabel}
        </Link>
      )}
    </main>
  );
}
