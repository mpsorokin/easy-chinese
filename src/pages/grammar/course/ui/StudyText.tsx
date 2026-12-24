import { useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ReaderToggles } from '@/features/read-aloud/index.ts';
import '@/pages/grammar/course/ui/course.css';

// The Chinese of a unit under its switches: the pinyin and the English of the examples are
// hidden until asked for, as in the stories. English that explains always shows.
export default function StudyText({ children }: { children: ReactNode }) {
  const [pinyin, setPinyin] = useState(false);
  const [english, setEnglish] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  // A switch changes the height of everything above, so the page scrolls along: the first
  // line under the bar stays where it is. (Safari has no scroll anchoring of its own.)
  function keepPlace(change: () => void) {
    const edge = bar.current!.getBoundingClientRect().bottom;
    const line = [
      ...root.current!.querySelectorAll('.grammar-section :is(li, p, h2, h3)'),
    ].find((element) => element.getBoundingClientRect().top >= edge);
    const before = line?.getBoundingClientRect().top;
    flushSync(change);
    if (!line || before === undefined || window.scrollY === 0) return;
    window.scrollBy({
      top: line.getBoundingClientRect().top - before,
      behavior: 'instant',
    });
  }

  return (
    <div
      ref={root}
      className="grammar-study"
      data-pinyin={pinyin}
      data-english={english}
    >
      <div ref={bar} className="grammar-study-bar">
        <ReaderToggles
          pinyin={pinyin}
          english={english}
          onPinyin={() => keepPlace(() => setPinyin(!pinyin))}
          onEnglish={() => keepPlace(() => setEnglish(!english))}
        />
      </div>
      {children}
    </div>
  );
}
