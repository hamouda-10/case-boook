import { useEffect, useRef } from 'react';
import { ASSETS } from '../caseData';

interface RoomBackgroundProps {
  reducedMotion: boolean;
}

export function RoomBackground({ reducedMotion }: RoomBackgroundProps) {
  const vidARef = useRef<HTMLVideoElement | null>(null);
  const vidBRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const vidA = vidARef.current;
    const vidB = vidBRef.current;
    if (!vidA || !vidB) return;

    let active = vidA;
    let standby = vidB;
    let transitioning = false;
    let started = false;
    let rafId = 0;

    active.style.zIndex = '1';
    active.style.opacity = '0';
    standby.style.zIndex = '0';
    standby.style.opacity = '0';

    const onFirstReady = () => {
      if (started) return;
      started = true;
      active.style.transition = 'opacity 0.6s ease';
      active.style.opacity = '1';
      window.setTimeout(() => {
        if (active) active.style.transition = '';
      }, 650);
    };

    const handlePlaying = () => onFirstReady();
    vidA.addEventListener('playing', handlePlaying, { once: true });
    vidA.addEventListener('loadeddata', handlePlaying, { once: true });

    const tryPlay = (v: HTMLVideoElement) => {
      const p = v.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Poster fallback remains visible if autoplay is blocked
        });
      }
    };

    tryPlay(active);

    const tick = () => {
      if (!transitioning && active.currentTime >= 4.84) {
        transitioning = true;
        standby.currentTime = 0;
        standby.style.transition = '';
        standby.style.zIndex = '2';
        standby.style.opacity = '0';
        tryPlay(standby);
      }

      if (transitioning) {
        const progress = Math.min(1, standby.currentTime / 0.2);
        standby.style.opacity = String(progress);
        if (progress >= 1) {
          active.pause();
          active.currentTime = 0;
          active.style.opacity = '0';
          active.style.zIndex = '0';
          standby.style.zIndex = '1';
          const prev = active;
          active = standby;
          standby = prev;
          transitioning = false;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      vidA.removeEventListener('playing', handlePlaying);
      vidA.removeEventListener('loadeddata', handlePlaying);
      vidA.pause();
      vidB.pause();
    };
  }, [reducedMotion]);

  return (
    <div
      className="room"
      style={{ backgroundImage: `url("${ASSETS.room}")` }}
      aria-hidden="true"
    >
      {!reducedMotion && (
        <>
          <video
            ref={vidARef}
            className="room-video"
            src={ASSETS.roomloop}
            muted
            playsInline
            preload="auto"
          />
          <video
            ref={vidBRef}
            className="room-video"
            src={ASSETS.roomloop}
            muted
            playsInline
            preload="auto"
          />
        </>
      )}
    </div>
  );
}
