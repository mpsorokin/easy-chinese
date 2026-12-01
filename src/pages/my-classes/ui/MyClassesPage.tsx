import { Link, Navigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { classesPath, readingPath } from '@/shared/config/index.ts';
import { classLesson } from '@/entities/class-lesson/index.ts';
import ClassCatalog from '@/pages/my-classes/ui/ClassCatalog.tsx';
import ClassLessonView from '@/pages/my-classes/ui/ClassLessonView.tsx';
import '@/pages/my-classes/ui/myClasses.css';

// '/my-classes' lists the classes; '/my-classes/<n>' shows the notes of one.
export default function MyClassesPage() {
  const { lesson: id } = useParams();
  const lesson = classLesson(id);
  if (id && !lesson) return <Navigate to={classesPath} replace />;

  return (
    <main className="app page-frame my-classes">
      <PageToolbar
        back={{
          to: lesson ? classesPath : '/',
          children: lesson ? t.myClasses : t.homeLabel,
        }}
      >
        {!lesson && (
          <Link className="back-link classes-reading-link" to={readingPath}>
            {t.reading} <span lang="zh-Hans">阅读</span>
          </Link>
        )}
      </PageToolbar>
      {lesson ? (
        <ClassLessonView key={lesson.id} lesson={lesson} />
      ) : (
        <ClassCatalog />
      )}
    </main>
  );
}
