import { Link, Navigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { classesPath, readingPath } from '@/shared/config/index.ts';
import { classLesson } from '@/entities/class-lesson/index.ts';
import ClassCatalog from '@/pages/my-classes/ui/ClassCatalog.tsx';
import ClassLessonView from '@/pages/my-classes/ui/ClassLessonView.tsx';
import '@/pages/my-classes/ui/myClasses.css';

export default function MyClassesPage() {
  return (
    <main className="app page-frame my-classes">
      <PageToolbar back={{ to: '/', children: t.homeLabel }}>
        <Link className="back-link classes-reading-link" to={readingPath}>
          {t.reading} <span lang="zh-Hans">阅读</span>
        </Link>
      </PageToolbar>
      <ClassCatalog />
    </main>
  );
}

export function ClassLessonPage() {
  const { lesson: id } = useParams();
  const lesson = classLesson(id);
  if (!lesson) return <Navigate to={classesPath} replace />;

  return (
    <main className="app page-frame my-classes">
      <PageToolbar back={{ to: classesPath, children: t.myClasses }} />
      <ClassLessonView key={lesson.id} lesson={lesson} />
    </main>
  );
}
