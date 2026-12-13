import { strings } from '../content/strings.id';
import { wedding } from '../content/wedding.config';

interface MusicButtonProps {
  isPlaying: boolean;
  onToggle: () => void;
}

/**
 * Floating round audio toggle button with a spinning disc icon when active.
 */
export function MusicButton({ isPlaying, onToggle }: MusicButtonProps) {
  const label = isPlaying ? strings.music.pauseLabel : strings.music.playLabel;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={isPlaying}
      title={wedding.music.title ? `${label} — ${wedding.music.title}` : label}
      className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-terracotta/35 bg-cream/95 text-bark shadow-soft backdrop-blur-sm transition-transform duration-200 hover:scale-105 active:scale-95"
    >
      <span className="sr-only" aria-live="polite">
        {isPlaying ? strings.music.playingStatus : strings.music.pausedStatus}
      </span>

      {/* Vinyl / botanical disc */}
      <svg
        viewBox="0 0 24 24"
        className={`h-6 w-6 ${isPlaying ? 'animate-spin-slow text-terracotta-deep' : 'text-bark/75'}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5.5" strokeOpacity="0.45" strokeDasharray="3 2" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>

      {/* Small play/pause badge */}
      <span
        aria-hidden="true"
        className={`absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-cream shadow-xs ${
          isPlaying ? 'bg-moss-deep' : 'bg-terracotta-deep'
        }`}
      >
        {isPlaying ? '❚❚' : '▶'}
      </span>
    </button>
  );
}
