// The line shown once a question is answered: the Chinese, its reading and its meaning.
export const formatReveal = (zh: string, py: string, en: string) =>
  `${zh} · ${py} — ${en}`;
