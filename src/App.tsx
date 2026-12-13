import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Countdown } from './components/Countdown';
import { Couple } from './components/Couple';
import { Cover } from './components/Cover';
import { Events } from './components/Events';
import { Footer } from './components/Footer';
import { Gallery } from './components/Gallery';
import { Gifts } from './components/Gifts';
import { LoveStory } from './components/LoveStory';
import { MusicButton } from './components/MusicButton';
import { Opening } from './components/Opening';
import { Rsvp } from './components/Rsvp';
import { Wishes } from './components/Wishes';
import { wedding } from './content/wedding.config';
import { useAudio } from './hooks/useAudio';
import { getPrefillGuestName, parseGuestName } from './lib/guestName';

export function App() {
  const guestName = useMemo(() => parseGuestName(), []);
  const prefillGuestName = useMemo(() => getPrefillGuestName(), []);
  const [isOpened, setIsOpened] = useState(false);
  const [isCoverMounted, setIsCoverMounted] = useState(true);
  const openingRef = useRef<HTMLElement | null>(null);

  const { isPlaying, playFromGesture, toggle } = useAudio(wedding.music.src);

  // Lock page scroll until the guest taps "Buka Undangan".
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    if (!isOpened) {
      const prevHtmlOverflow = html.style.overflow;
      const prevBodyOverflow = body.style.overflow;
      const prevBodyOverscroll = body.style.overscrollBehavior;

      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      body.style.overscrollBehavior = 'none';

      return () => {
        html.style.overflow = prevHtmlOverflow;
        body.style.overflow = prevBodyOverflow;
        body.style.overscrollBehavior = prevBodyOverscroll;
      };
    }

    html.style.overflow = '';
    body.style.overflow = '';
    body.style.overscrollBehavior = '';
  }, [isOpened]);

  const handleOpenInvitation = useCallback(() => {
    // Call play synchronously within the user gesture handler for mobile autoplay rules.
    playFromGesture();
    setIsOpened(true);

    window.requestAnimationFrame(() => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      openingRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }, [playFromGesture]);

  const handleCoverClosed = useCallback(() => {
    setIsCoverMounted(false);
  }, []);

  return (
    <div className="paper-grain relative min-h-[100dvh] w-full bg-cream text-ink">
      {isCoverMounted && (
        <Cover
          guestName={guestName}
          onOpen={handleOpenInvitation}
          onClosed={handleCoverClosed}
        />
      )}

      <main
        id="invitation-content"
        aria-hidden={!isOpened}
        inert={!isOpened ? true : undefined}
        className="mx-auto w-full max-w-[480px] md:max-w-[740px] lg:max-w-[820px]"
      >
        <Opening ref={openingRef} />
        <Couple />
        <Countdown />
        <Events />
        <LoveStory />
        <Gallery />
        <Wishes initialGuestName={prefillGuestName} />
        <Rsvp initialGuestName={prefillGuestName} />
        <Gifts />
        <Footer />
      </main>

      {isOpened && <MusicButton isPlaying={isPlaying} onToggle={toggle} />}
    </div>
  );
}

export default App;
