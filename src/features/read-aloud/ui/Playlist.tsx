import { useEffect, useRef, useState } from 'react';
import { t } from '@/shared/i18n/index.ts';
import { SheetDialog, WriteIcon } from '@/shared/ui/index.ts';
import type { Recording } from '@/features/read-aloud/model/useRecording.ts';
import './playlist.css';

export type PlaylistTrack = {
  number: string; // '01'
  titleZh: string;
  titleEn: string;
};

type PlaylistProps = {
  recording: Recording;
  tracks: readonly PlaylistTrack[]; // of the recording's files, in their order
};

function PlaylistSheet({
  recording,
  tracks,
  onClose,
}: PlaylistProps & { onClose: () => void }) {
  const list = useRef<HTMLOListElement>(null);

  // Opens at the part that plays. Runs after the sheet has shown its dialog.
  useEffect(() => {
    const row = list.current?.querySelector<HTMLElement>('[aria-current]');
    if (!list.current || !row) return;
    list.current.scrollTop =
      row.offsetTop - (list.current.clientHeight - row.offsetHeight) / 2;
    row.focus({ preventScroll: true });
  }, []);

  function choose(track: number) {
    if (track !== recording.track) recording.playTrack(track);
    else if (!recording.playing) recording.play();
  }

  return (
    <SheetDialog title={t.recordingPlaylist} onClose={onClose}>
      <ol className="playlist" role="list" ref={list}>
        {tracks.map(({ number, titleZh, titleEn }, track) => {
          const current = track === recording.track;
          return (
            <li key={number}>
              <button
                type="button"
                aria-current={current ? 'true' : undefined}
                onClick={(event) => {
                  choose(track);
                  // Not just unmounted: closing gives the focus back to the player.
                  event.currentTarget.closest('dialog')?.close();
                }}
              >
                <span className="playlist-number">{number}</span>
                <span className="playlist-titles">
                  <strong lang="zh-Hans">{titleZh}</strong>
                  <span>{titleEn}</span>
                </span>
                <WriteIcon
                  name={current && recording.playing ? 'volume' : 'play'}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </SheetDialog>
  );
}

// The button that opens the files of a recording as a list, to go to any of them.
export default function Playlist(props: PlaylistProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t.recordingPlaylist}
        title={t.recordingPlaylist}
        onClick={() => setOpen(true)}
      >
        <WriteIcon name="playlist" />
      </button>
      {open && <PlaylistSheet {...props} onClose={() => setOpen(false)} />}
    </>
  );
}
