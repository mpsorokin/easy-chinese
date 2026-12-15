import { useEffect, useState } from 'react';
import '@/shared/ui/toast.css';

export const TOAST_MS = 2_500;

// A short note at the bottom of the screen that hides itself. The live region is always
// there, so screen readers announce each new message. A new `id` shows the message again.
export default function Toast({
  message,
  id,
}: {
  message: string | undefined;
  id: number;
}) {
  // The id of the last message that timed out.
  const [expired, setExpired] = useState<number | undefined>(undefined);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setExpired(id), TOAST_MS);
    return () => clearTimeout(timer);
  }, [message, id]);

  return (
    <div className="toast-region" role="status">
      {message && expired !== id && (
        <span key={id} className="toast">
          {message}
        </span>
      )}
    </div>
  );
}
