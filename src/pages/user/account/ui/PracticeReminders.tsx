import { useEffect, useRef, useState } from 'react';
import { isInstalled, isIos } from '@/features/install-app/index.ts';
import {
  changeReminders,
  hasSender,
  saveCalendar,
  type ReminderAction,
  type ReminderState,
} from '@/pages/user/account/model/reminders.ts';
import { t } from '@/shared/i18n/index.ts';

const copy = t.reminders;

export default function PracticeReminders() {
  const [state, setState] = useState<ReminderState>({
    daily: false,
    testAt: 0,
  });
  const [busy, setBusy] = useState(hasSender);
  const [message, setMessage] = useState('');
  const changing = useRef(false);
  const install = hasSender && isIos() && !isInstalled();

  useEffect(() => {
    if (!hasSender) return;
    function refresh() {
      if (changing.current) return;
      void changeReminders('status')
        .then((result) => {
          if (!changing.current) setState(result);
        })
        .catch(() => {
          if (!changing.current) setMessage(copy.offline);
        })
        .finally(() => {
          if (!changing.current) setBusy(false);
        });
    }
    refresh();
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
    };
  }, []);

  useEffect(() => {
    if (!state.testAt) return;
    const timer = setTimeout(
      () => setState((old) => ({ ...old, testAt: 0 })),
      Math.max(0, state.testAt - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [state.testAt]);

  async function run(action: ReminderAction) {
    if (!hasSender) {
      saveCalendar(action === 'test');
      setMessage(action === 'test' ? copy.calendarTest : copy.calendarDaily);
      return;
    }
    if (install) return;
    changing.current = true;
    setBusy(true);
    setMessage('');
    try {
      setState(await changeReminders(action));
    } catch (error) {
      const known = [copy.denied, copy.dismissed, copy.unsupported];
      setMessage(
        error instanceof Error && known.includes(error.message)
          ? error.message
          : copy.offline,
      );
    } finally {
      changing.current = false;
      setBusy(false);
    }
  }

  const pending = state.testAt > 0;
  const hint = install
    ? copy.install
    : message ||
      (!hasSender
        ? copy.calendarHint
        : pending
          ? copy.pending(
              new Date(state.testAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              }),
            )
          : '');
  return (
    <section
      className="account-panel account-reminders"
      aria-label={copy.title}
    >
      <svg
        className="reminder-bell"
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5.5 10a6.5 6.5 0 0 1 13 0c0 5 2 5 2 7H3.5c0-2 2-2 2-7ZM10 20a2.5 2.5 0 0 0 4 0M12 2v1.5" />
      </svg>
      <div>
        <h2>{copy.title}</h2>
        <p>{copy.schedule}</p>
      </div>
      <div className="reminder-buttons">
        {hasSender ? (
          <button
            type="button"
            className="reminder-switch"
            role="switch"
            aria-label={copy.title}
            aria-checked={state.daily}
            disabled={busy || install}
            onClick={() => void run(state.daily ? 'disable' : 'enable')}
          >
            <span />
          </button>
        ) : (
          <button
            type="button"
            className="reminder-calendar"
            onClick={() => void run('enable')}
          >
            {copy.calendar}
          </button>
        )}
        <button
          type="button"
          className="accent-pill"
          disabled={busy || pending || install}
          onClick={() => void run('test')}
        >
          {copy.test}
        </button>
      </div>
      <p className="reminder-hint" role="status">
        {hint}
      </p>
    </section>
  );
}
