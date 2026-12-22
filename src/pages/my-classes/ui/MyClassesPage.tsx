import { Suspense, use } from 'react';
import { Navigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { classesPath } from '@/shared/config/index.ts';
import { classLesson, loadClassLesson } from '@/entities/class-lesson/index.ts';
import { useProgress } from '@/entities/practice/index.ts';
import { classBosses } from '@/features/journey/index.ts';
import BossView from '@/pages/my-classes/ui/BossView.tsx';
import ClassCatalog from '@/pages/my-classes/ui/ClassCatalog.tsx';
import ClassLessonView from '@/pages/my-classes/ui/ClassLessonView.tsx';
import '@/pages/my-classes/ui/myClasses.css';

export default function MyClassesPage() {
  return (
    <main className="app page-frame my-classes">
      <PageToolbar back={{ to: '/', children: t.homeLabel }} />
      <ClassCatalog />
    </main>
  );
}

export function ClassLessonPage() {
  const { lesson: id } = useParams();
  const { progress } = useProgress();
  const lesson = classLesson(id);
  const boss = lesson
    ? undefined
    : classBosses(progress).find((item) => item.id === id);
  if (!lesson && !boss) return <Navigate to={classesPath} replace />;

  return (
    <main className="app page-frame my-classes">
      <PageToolbar back={{ to: classesPath, children: t.myClasses }} />
      {boss && <BossView boss={boss} />}
      {lesson && (
        <Suspense fallback={null}>
          <FullClassLesson key={lesson.id} id={lesson.id} />
        </Suspense>
      )}
    </main>
  );
}

// The lesson's full notes come in their own chunk (loadClassLesson).
function FullClassLesson({ id }: { id: number }) {
  const lesson = use(loadClassLesson(id));
  return lesson ? <ClassLessonView lesson={lesson} /> : null;
}
