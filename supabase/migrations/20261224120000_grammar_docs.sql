-- Grammar units get documents of their own, "grammar:unit-1": the rounds, the mistakes and the
-- texts with their assessments. Only the check on the name changes; no row is touched.

alter table public.progress_docs
  drop constraint progress_docs_doc_check,
  add constraint progress_docs_doc_check check (
    doc in ('hsk', 'words', 'activity')
    or doc ~ '^(class|story|radical|grammar):[a-z0-9-]{1,48}$'
  );
