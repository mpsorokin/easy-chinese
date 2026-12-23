// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import { t } from '@/shared/i18n/en.ts';
import DialogueReader from '@/widgets/dialogue-reader/ui/DialogueReader.tsx';

const hello = {
  segments: [{ t: '你', py: 'nǐ' }, { t: '好', py: 'hǎo' }, { t: '！' }],
  en: 'Hello!',
};

const renderReader = () =>
  render(
    <MemoryRouter>
      <DialogueReader
        title="Title"
        backTo="/"
        backLabel="Back"
        lines={[hello, { segments: [{ t: '谢', py: 'xiè' }], en: 'Thanks' }]}
      />
    </MemoryRouter>,
  );

it('shows ruby and English behind their own switches', () => {
  const { container } = renderReader();
  const dialogue = container.querySelector('#course-dialogue')!;
  expect(container.querySelector('ruby rt')?.textContent).toBe('nǐ');
  expect(screen.getByText('Hello!')).toBeTruthy();
  expect(dialogue.getAttribute('data-pinyin')).toBe('false');
  expect(dialogue.getAttribute('data-english')).toBe('false');

  fireEvent.click(screen.getByRole('button', { name: t.readingPinyin }));
  expect(dialogue.getAttribute('data-pinyin')).toBe('true');
  expect(dialogue.getAttribute('data-english')).toBe('false');
  fireEvent.click(screen.getByRole('button', { name: t.readingEnglish }));
  expect(dialogue.getAttribute('data-english')).toBe('true');
});

it('has the sentence player, with the first line current', () => {
  const { container } = renderReader();
  const player = screen.getByRole('region', { name: t.readingPlayer });
  expect(within(player).getByText('1 / 2')).toBeTruthy();
  expect(
    within(player).getByRole('slider').getAttribute('aria-valuetext'),
  ).toBe(t.readingSentence(1, 2));
  const rows = container.querySelectorAll('.course-dialogue-row');
  expect(rows[0]!.getAttribute('aria-current')).toBe('true');
  expect(rows[1]!.getAttribute('aria-current')).toBeNull();
});

it('opens the card of an HSK word of a line', () => {
  const { container } = renderReader();
  const dialog = container.querySelector('dialog')!;
  dialog.showModal = () => {
    dialog.open = true;
  };
  const word = container.querySelector<HTMLButtonElement>('.story-word')!;
  expect(word.textContent).toBe('你nǐ好hǎo');
  fireEvent.click(word);
  expect(screen.getByRole('dialog', { name: '你好' })).toBeTruthy();
});
