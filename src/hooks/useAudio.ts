import { useCallback, useEffect, useRef, useState } from 'react';

interface UseAudioResult {
  isPlaying: boolean;
  isBlocked: boolean;
  playFromGesture: () => void;
  toggle: () => void;
}

/**
 * Manages background wedding audio with metadata-only preloading,
 * autoplay-policy fallback, and automatic pause/resume on tab visibility changes.
 */
export function useAudio(src: string): UseAudioResult {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wasPlayingBeforeHiddenRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  const ensureAudio = useCallback((): HTMLAudioElement | null => {
    if (!src) {
      return null;
    }
    if (audioRef.current) {
      return audioRef.current;
    }

    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = 0.65;
    audioRef.current = audio;
    return audio;
  }, [src]);

  useEffect(() => {
    const audio = ensureAudio();
    if (!audio) {
      return;
    }

    const handlePlay = () => {
      setIsPlaying(true);
      setIsBlocked(false);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (!audio.paused) {
          wasPlayingBeforeHiddenRef.current = true;
          audio.pause();
        }
      } else if (wasPlayingBeforeHiddenRef.current) {
        wasPlayingBeforeHiddenRef.current = false;
        void audio.play().catch(() => {
          setIsPlaying(false);
        });
      }
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
      wasPlayingBeforeHiddenRef.current = false;
    };
  }, [ensureAudio]);

  const playFromGesture = useCallback(() => {
    const audio = ensureAudio();
    if (!audio) {
      return;
    }

    wasPlayingBeforeHiddenRef.current = false;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setIsBlocked(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setIsBlocked(true);
        });
    }
  }, [ensureAudio]);

  const toggle = useCallback(() => {
    const audio = ensureAudio();
    if (!audio) {
      return;
    }

    if (!audio.paused) {
      wasPlayingBeforeHiddenRef.current = false;
      audio.pause();
      setIsPlaying(false);
      return;
    }

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setIsBlocked(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setIsBlocked(true);
        });
    }
  }, [ensureAudio]);

  return {
    isPlaying,
    isBlocked,
    playFromGesture,
    toggle,
  };
}
