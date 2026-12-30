import { Fragment } from 'react';
import { Link } from 'react-router';
import {
  COURSE_LEVEL,
  courseLessonPath,
  levelLessonsPath,
} from '@/shared/config/index.ts';

const CHINESE = /([\p{Script=Han}，。！？、；：]+)/u;
// A run of underscores is a gap to fill in ("______"): taken whole, it opens no italics.
const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|_{2,}|_[^_]+_|\[[^\]]+\]\([^)]+\))/g;
const ITALIC = /^(?:\*[^*]+\*|_[^_]+_)$/;
const LINK = /^\[([^\]]+)\]\(([^)]+)\)$/;
// The notes link course lessons by their source file (old or current folder), or the
// folder itself for several lessons at once.
const LESSON_FILE =
  /^\.\.\/src\/(?:data\/lessons|entities\/course\/data)\/lesson(\d+)\.ts$/;
const LESSONS_FOLDER =
  /^\.\.\/src\/(?:data\/lessons|entities\/course\/data)\/?$/;

// Where a notes link leads in the app, if anywhere.
function linkTarget(href: string) {
  const lesson = LESSON_FILE.exec(href);
  if (lesson) return courseLessonPath(COURSE_LEVEL, Number(lesson[1]));
  if (LESSONS_FOLDER.test(href)) return levelLessonsPath(COURSE_LEVEL);
  return undefined;
}

function chinese(text: string) {
  return text.split(CHINESE).map((part, index) =>
    index % 2 ? (
      <span key={index} lang="zh-Hans">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

// A line of class notes: **bold**, *italic* or _italic_ and links to course lessons, with
// Chinese runs marked as such for fonts and screen readers.
export default function ClassText({ text }: { text: string }) {
  return text.split(INLINE).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
      return <strong key={index}>{chinese(part.slice(2, -2))}</strong>;
    if (ITALIC.test(part))
      return <em key={index}>{chinese(part.slice(1, -1))}</em>;

    const link = LINK.exec(part);
    if (link) {
      const to = linkTarget(link[2]!);
      // A link with no place in the app keeps only its label.
      if (!to) return <Fragment key={index}>{chinese(link[1]!)}</Fragment>;
      return (
        <Link key={index} to={to} lang="en">
          {link[1]}
        </Link>
      );
    }

    return <Fragment key={index}>{chinese(part)}</Fragment>;
  });
}
