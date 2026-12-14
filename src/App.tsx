import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import {
  ASSETS,
  BOOK_H,
  BOOK_W,
  CASES,
  LENS_RADIUS,
  LENS_REST_ROT,
  LENS_REST_UV,
  LENS_RING_X,
  LENS_RING_Y,
  LENS_Z,
  LENS_ZOOM,
  MAGNIFIER_H,
  MAGNIFIER_W,
  POSE,
  STAGE_H,
  STAGE_W,
  TORN_NOTE_DETAIL,
  correctedCenter,
  spriteHeight,
  spriteStyle,
  unproject,
  type CaseDefinition,
  type EvidenceDetail,
  type SpriteKey,
} from './caseData';
import { RoomBackground } from './components/RoomBackground';
import { EvidenceModal } from './components/EvidenceModal';

function makeItemBoxStyle(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  z: number
): CSSProperties {
  const [ux, uy] = correctedCenter(x, y, z);
  return {
    left: `${ux - w / 2}px`,
    top: `${uy - h / 2}px`,
    width: `${w}px`,
    height: `${h}px`,
    transform: `translateZ(${z}px) rotate(${r}deg)`,
  };
}

function makeSpriteBoxStyle(
  sprite: SpriteKey,
  x: number,
  y: number,
  w: number,
  r: number,
  z: number
): CSSProperties {
  const h = spriteHeight(sprite, w);
  return makeItemBoxStyle(x, y, w, h, r, z);
}

function buildStringPath(points: Array<[number, number]>, closed: boolean): string {
  if (points.length === 0) return '';
  const parts = points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0]} ${pt[1]}`);
  if (closed) parts.push('Z');
  return parts.join(' ');
}

export default function App() {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const [caseIdx, setCaseIdx] = useState(0);
  const [leftSpreadImg, setLeftSpreadImg] = useState<string>(CASES[0].baseImage);
  const [rightSpreadImg, setRightSpreadImg] = useState<string>(CASES[0].baseImage);
  const [inkImg, setInkImg] = useState<string>(CASES[0].inkImage);
  const [bannerText, setBannerText] = useState<string>(CASES[0].bannerText);
  const [bannerFading, setBannerFading] = useState(false);
  const [copyParagraphs, setCopyParagraphs] = useState<[string, string]>(
    CASES[0].paragraphs
  );
  const [visibleLayers, setVisibleLayers] = useState<Record<number, boolean>>({
    0: true,
    1: false,
    2: false,
  });

  // Intro state
  const [introPending, setIntroPending] = useState(!reducedMotion);
  const [showClosedBook, setShowClosedBook] = useState(!reducedMotion);
  const [leftIntroHidden, setLeftIntroHidden] = useState(!reducedMotion);
  const [case0Ready, setCase0Ready] = useState(reducedMotion);

  // Selected evidence inspection modal
  const [inspectedEvidence, setInspectedEvidence] =
    useState<EvidenceDetail | null>(null);

  // DOM refs for high-frequency RAF & Web Animations API choreography
  const frameRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<HTMLElement | null>(null);
  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const stageFadeRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bookRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const edgesRef = useRef<HTMLDivElement | null>(null);
  const leftPageRef = useRef<HTMLDivElement | null>(null);
  const rightPageRef = useRef<HTMLDivElement | null>(null);
  const leafRef = useRef<HTMLDivElement | null>(null);
  const leafFrontRef = useRef<HTMLDivElement | null>(null);
  const leafBackRef = useRef<HTMLDivElement | null>(null);
  const coverRef = useRef<HTMLDivElement | null>(null);
  const pbRightRef = useRef<HTMLDivElement | null>(null);
  const pbBottomRef = useRef<HTMLDivElement | null>(null);
  const pbTopRef = useRef<HTMLDivElement | null>(null);
  const pbSpineRef = useRef<HTMLDivElement | null>(null);

  // Persistent item drop refs
  const noteDropRef = useRef<HTMLDivElement | null>(null);
  const leftBinderDropRef = useRef<HTMLDivElement | null>(null);
  const bannerDropRef = useRef<HTMLDivElement | null>(null);
  const rbDropRef = useRef<HTMLDivElement | null>(null);
  const lbDropRef = useRef<HTMLDivElement | null>(null);
  const magDropRef = useRef<HTMLDivElement | null>(null);

  // Magnifier live spring refs
  const magnifierRef = useRef<HTMLDivElement | null>(null);
  const lensRotRef = useRef<HTMLDivElement | null>(null);
  const lensInkRef = useRef<HTMLDivElement | null>(null);

  // Case layer refs
  const layerRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);

  // Mutable animation/physics state
  const isStackedRef = useRef(false);
  const caseIdxRef = useRef(0);
  const turningRef = useRef(false);
  const lensActiveRef = useRef(reducedMotion);
  const reducedMotionRef = useRef(reducedMotion);
  const introDoneRef = useRef(reducedMotion);
  const inspectedRef = useRef<EvidenceDetail | null>(null);

  // Pointer & tilt spring state
  const pointerRef = useRef({
    active: false,
    clientX: 0,
    clientY: 0,
    overBook: false,
  });
  const leaveTimerRef = useRef<number | null>(null);

  const tiltRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
  });

  const lensRef = useRef({
    u: LENS_REST_UV[0],
    v: LENS_REST_UV[1],
    r: LENS_REST_ROT,
    vu: 0,
    vv: 0,
    vr: 0,
    tu: LENS_REST_UV[0],
    tv: LENS_REST_UV[1],
    tr: LENS_REST_ROT,
  });

  // Step queue & wheel state
  const lastStepTimeRef = useRef(0);
  const queuedDirRef = useRef<number | null>(null);
  const queueTimerRef = useRef<number | null>(null);

  const wheelStateRef = useRef({
    mags: [] as number[],
    lastTime: 0,
    armed: true,
    lastMag: 0,
  });

  // Keep refs synced
  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    inspectedRef.current = inspectedEvidence;
  }, [inspectedEvidence]);

  // Listen for reduced motion preference changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Preload all spreads, inks, sprite sheets & portrait on start
  useEffect(() => {
    const urls = [
      ASSETS.base07,
      ASSETS.base08,
      ASSETS.base09,
      ASSETS.ink07,
      ASSETS.ink08,
      ASSETS.ink09,
      ASSETS.sheetA,
      ASSETS.sheetB,
      ASSETS.sheet08,
      ASSETS.sheet09,
      ASSETS.portrait,
    ];
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Viewport scale (--u) and stacked layout stage scale
  useEffect(() => {
    const updateLayout = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const stacked = vw <= 820 || vw / Math.max(1, vh) <= 11 / 10;
      isStackedRef.current = stacked;

      if (!stacked) {
        const u = Math.min(vw / 1440, vh / 900);
        document.documentElement.style.setProperty('--u', String(u));
        if (stageWrapRef.current) {
          stageWrapRef.current.style.height = '';
        }
        if (stageRef.current) {
          stageRef.current.style.transform = '';
        }
      } else {
        document.documentElement.style.setProperty('--u', '1');
        if (stageWrapRef.current && stageRef.current) {
          const wrapW = stageWrapRef.current.clientWidth;
          const k = wrapW / STAGE_W;
          stageRef.current.style.transform = `scale(${k})`;
          stageWrapRef.current.style.height = `${STAGE_H * k}px`;
        }
      }
    };

    updateLayout();
    window.addEventListener('resize', updateLayout);
    window.addEventListener('orientationchange', updateLayout);
    return () => {
      window.removeEventListener('resize', updateLayout);
      window.removeEventListener('orientationchange', updateLayout);
    };
  }, []);

  // Animate a case layer's items, pins, cutout, and red string IN
  const animateCaseItemsIn = useCallback((idx: number) => {
    const layer = layerRefs.current[idx];
    if (!layer) return;

    const regularItems = Array.from(
      layer.querySelectorAll<HTMLElement>('[data-anim="regular"]')
    );
    regularItems.forEach((el, i) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          {
            transform: 'translateZ(150px) translateY(-24px) rotate(5deg) scale(1.06)',
            opacity: 0,
          },
          {
            transform: 'translateZ(-4px) scale(0.99)',
            opacity: 1,
            offset: 0.72,
          },
          {
            transform: 'translateZ(0px) scale(1)',
            opacity: 1,
          },
        ],
        {
          duration: 640,
          delay: i * 110,
          easing: 'cubic-bezier(0.2, 0.7, 0.25, 1)',
          fill: 'backwards',
        }
      );
    });

    const cutoutEl = layer.querySelector<HTMLElement>('[data-anim="cutout"]');
    if (cutoutEl) {
      cutoutEl.getAnimations().forEach((a) => a.cancel());
      cutoutEl.animate(
        [
          {
            transform: 'translateZ(120px) scale(1.1) rotateX(0deg)',
            opacity: 0,
          },
          {
            transform: 'translateZ(0px) scale(1) rotateX(-46deg)',
            opacity: 1,
            offset: 0.6,
          },
          {
            transform: 'translateZ(0px) scale(1) rotateX(-38deg)',
            opacity: 1,
          },
        ],
        {
          duration: 900,
          delay: 140,
          easing: 'cubic-bezier(0.2, 0.7, 0.25, 1)',
          fill: 'backwards',
        }
      );
    }

    const pins = Array.from(
      layer.querySelectorAll<HTMLElement>('[data-anim="pin"]')
    );
    pins.forEach((el, i) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          {
            transform: 'translateZ(60px) scale(1.6)',
            opacity: 0,
          },
          {
            transform: 'translateZ(0px) scale(1)',
            opacity: 1,
          },
        ],
        {
          duration: 380,
          delay: 380 + i * 120,
          easing: 'cubic-bezier(0.3, 1.5, 0.5, 1)',
          fill: 'backwards',
        }
      );
    });

    const path = layer.querySelector<SVGPathElement>('.string-path');
    if (path) {
      path.getAnimations().forEach((a) => a.cancel());
      const len = path.getTotalLength();
      path.style.opacity = '1';
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
      const anim = path.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        {
          duration: 900,
          delay: 420 + pins.length * 120,
          easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
          fill: 'forwards',
        }
      );
      anim.onfinish = () => {
        path.style.strokeDasharray = '';
        path.style.strokeDashoffset = '';
      };
    }
  }, []);

  // Animate a case layer's items OUT (top-most first)
  const animateCaseItemsOut = useCallback((idx: number): Promise<void> => {
    const layer = layerRefs.current[idx];
    if (!layer) return Promise.resolve();

    const items = Array.from(
      layer.querySelectorAll<HTMLElement>('[data-anim]')
    ).reverse();

    const anims: Animation[] = [];
    items.forEach((el, i) => {
      const a = el.animate(
        [
          {
            transform: getComputedStyle(el).transform === 'none'
              ? 'translateZ(0px)'
              : getComputedStyle(el).transform,
            opacity: 1,
          },
          {
            transform: 'translateZ(90px) translateY(-30px) rotate(-4deg)',
            opacity: 0,
          },
        ],
        {
          duration: 300,
          delay: i * 22,
          easing: 'cubic-bezier(0.5, 0, 0.8, 0.4)',
          fill: 'forwards',
        }
      );
      anims.push(a);
    });

    const path = layer.querySelector<SVGPathElement>('.string-path');
    if (path) {
      anims.push(
        path.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 240,
          easing: 'ease-out',
          fill: 'forwards',
        })
      );
    }

    return Promise.race([
      Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {}),
      new Promise<void>((res) => window.setTimeout(res, 260)),
    ]);
  }, []);

  // Intro Timeline (Section 8)
  useEffect(() => {
    if (reducedMotion) {
      setIntroPending(false);
      setShowClosedBook(false);
      setLeftIntroHidden(false);
      setCase0Ready(true);
      introDoneRef.current = true;
      lensActiveRef.current = true;
      return;
    }

    let cancelled = false;
    let coverTrackRaf = 0;
    const timers: number[] = [];

    const addTimer = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timers.push(id);
    };

    const finishIntroFailsafe = () => {
      if (cancelled || introDoneRef.current) return;
      introDoneRef.current = true;
      setIntroPending(false);
      setShowClosedBook(false);
      setLeftIntroHidden(false);
      setCase0Ready(true);
      if (edgesRef.current) edgesRef.current.style.clipPath = '';
      if (shadowRef.current) shadowRef.current.style.clipPath = '';
      if (rightPageRef.current) rightPageRef.current.style.transform = '';
      lensActiveRef.current = true;
    };

    const runTimeline = () => {
      if (cancelled) return;
      setIntroPending(false);

      // Clip edges and shadow to right half while book is closed
      if (edgesRef.current) {
        edgesRef.current.style.clipPath = 'inset(-60px -60px -60px 450px)';
      }
      if (shadowRef.current) {
        shadowRef.current.style.clipPath = 'inset(-60px -60px -60px 450px)';
      }
      if (rightPageRef.current) {
        rightPageRef.current.style.transform = 'translateZ(28px)';
      }

      // 150ms: Title reveal
      if (titleRef.current) {
        titleRef.current.animate(
          [
            { opacity: 0, transform: 'translateY(22px)', filter: 'blur(8px)' },
            { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' },
          ],
          {
            duration: 1000,
            delay: 150,
            easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
            fill: 'backwards',
          }
        );
      }

      // 250ms: Book fly-in & fade on flat stage wrapper (never opacity on preserve-3d book!)
      if (stageFadeRef.current) {
        const flyAnim = stageFadeRef.current.animate(
          [
            {
              opacity: 0,
              transform: 'translate(160px, 120px) scale(0.86)',
            },
            {
              opacity: 1,
              offset: 0.55,
            },
            {
              opacity: 1,
              transform: 'translate(0px, 0px) scale(1)',
            },
          ],
          {
            duration: 1100,
            delay: 250,
            easing: 'cubic-bezier(0.16, 0.8, 0.24, 1)',
            fill: 'backwards',
          }
        );
        flyAnim.onfinish = () => {
          flyAnim.cancel();
        };
      }

      // 320ms: Portrait reveal
      if (portraitRef.current) {
        portraitRef.current.animate(
          [
            { opacity: 0, transform: 'translateY(30px)', filter: 'blur(8px)' },
            { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' },
          ],
          {
            duration: 1200,
            delay: 320,
            easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
            fill: 'backwards',
          }
        );
      }

      // 1050ms: Cover swings open, page block settles 37px -> 9px, right page sinks 28px -> 0
      addTimer(() => {
        const coverEasing = 'cubic-bezier(0.6, 0.05, 0.3, 1)';
        const coverDur = 1050;

        if (coverRef.current) {
          coverRef.current.animate(
            [
              { transform: 'translateZ(29px) rotateY(0deg)' },
              { transform: 'translateZ(36px) rotateY(-95deg)', offset: 0.5 },
              { transform: 'translateZ(2px) rotateY(-180deg)' },
            ],
            {
              duration: coverDur,
              easing: coverEasing,
              fill: 'forwards',
            }
          );
        }

        const ratio = 9 / 37;
        if (pbRightRef.current) {
          pbRightRef.current.animate(
            [
              { transform: 'translateZ(-9px) rotateY(-90deg) scaleX(1)' },
              { transform: `translateZ(-9px) rotateY(-90deg) scaleX(${ratio})` },
            ],
            { duration: coverDur, easing: coverEasing, fill: 'forwards' }
          );
        }
        if (pbSpineRef.current) {
          pbSpineRef.current.animate(
            [
              { transform: 'translateZ(-9px) rotateY(90deg) scaleX(1)' },
              { transform: `translateZ(-9px) rotateY(90deg) scaleX(${ratio})` },
            ],
            { duration: coverDur, easing: coverEasing, fill: 'forwards' }
          );
        }
        if (pbBottomRef.current) {
          pbBottomRef.current.animate(
            [
              { transform: 'translateZ(-9px) rotateX(90deg) scaleY(1)' },
              { transform: `translateZ(-9px) rotateX(90deg) scaleY(${ratio})` },
            ],
            { duration: coverDur, easing: coverEasing, fill: 'forwards' }
          );
        }
        if (pbTopRef.current) {
          pbTopRef.current.animate(
            [
              { transform: 'translateZ(-9px) rotateX(-90deg) scaleY(1)' },
              { transform: `translateZ(-9px) rotateX(-90deg) scaleY(${ratio})` },
            ],
            { duration: coverDur, easing: coverEasing, fill: 'forwards' }
          );
        }
        if (rightPageRef.current) {
          const sinkAnim = rightPageRef.current.animate(
            [{ transform: 'translateZ(28px)' }, { transform: 'translateZ(0px)' }],
            { duration: coverDur, easing: coverEasing, fill: 'forwards' }
          );
          sinkAnim.onfinish = () => {
            if (rightPageRef.current) rightPageRef.current.style.transform = '';
            sinkAnim.cancel();
          };
        }

        // Uncover edges & shadow smoothly from cover angle cosine
        const trackCover = () => {
          if (cancelled || !coverRef.current) return;
          const tStr = getComputedStyle(coverRef.current).transform;
          if (tStr && tStr !== 'none') {
            const m = new DOMMatrixReadOnly(tStr);
            const c = m.m11; // cos(rotateY angle)
            let leftInset = 450;
            if (c <= -0.9) {
              const frac = Math.min(1, Math.max(0, (-0.9 - c) / 0.1));
              leftInset = 450 * (1 - frac);
            }
            const clip = `inset(-60px -60px -60px ${leftInset.toFixed(1)}px)`;
            if (edgesRef.current) edgesRef.current.style.clipPath = clip;
            if (shadowRef.current) shadowRef.current.style.clipPath = clip;
          }
          coverTrackRaf = window.requestAnimationFrame(trackCover);
        };
        coverTrackRaf = window.requestAnimationFrame(trackCover);
      }, 1050);

      // 1500ms + 140*i: Copy paragraphs reveal
      if (copyRef.current) {
        const ps = Array.from(copyRef.current.querySelectorAll('p'));
        ps.forEach((p, i) => {
          p.animate(
            [
              { opacity: 0, transform: 'translateY(16px)', filter: 'blur(6px)' },
              { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' },
            ],
            {
              duration: 900,
              delay: 1500 + i * 140,
              easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
              fill: 'backwards',
            }
          );
        });
      }

      // 1800ms + 120*i: Control buttons reveal
      if (controlsRef.current) {
        const btns = Array.from(
          controlsRef.current.querySelectorAll<HTMLElement>('.ctrl-btn, .ctrl-sep')
        );
        btns.forEach((btn, i) => {
          btn.animate(
            [
              { opacity: 0, transform: 'translateY(12px)', filter: 'blur(6px)' },
              { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' },
            ],
            {
              duration: 800,
              delay: 1800 + i * 120,
              easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
              fill: 'backwards',
            }
          );
        });
      }

      // 2100ms: Cover lands -> remove cover/block, reveal left half, drop persistent items
      addTimer(() => {
        window.cancelAnimationFrame(coverTrackRaf);
        setShowClosedBook(false);
        setLeftIntroHidden(false);
        if (edgesRef.current) edgesRef.current.style.clipPath = '';
        if (shadowRef.current) shadowRef.current.style.clipPath = '';
        if (rightPageRef.current) rightPageRef.current.style.transform = '';

        const persistentDrops = [
          noteDropRef.current,
          leftBinderDropRef.current,
          bannerDropRef.current,
          rbDropRef.current,
          lbDropRef.current,
          magDropRef.current,
        ];
        persistentDrops.forEach((el, i) => {
          if (!el) return;
          el.animate(
            [
              {
                transform:
                  'translateZ(150px) translateY(-24px) rotate(5deg) scale(1.06)',
                opacity: 0,
              },
              {
                transform: 'translateZ(-4px) scale(0.99)',
                opacity: 1,
                offset: 0.72,
              },
              {
                transform: 'translateZ(0px) scale(1)',
                opacity: 1,
              },
            ],
            {
              duration: 640,
              delay: i * 90,
              easing: 'cubic-bezier(0.2, 0.7, 0.25, 1)',
              fill: 'backwards',
            }
          );
        });
      }, 2100);

      // 2360ms (cover end + 260): Case 07 items, pins, string animate in
      addTimer(() => {
        setCase0Ready(true);
        window.requestAnimationFrame(() => {
          if (!cancelled) animateCaseItemsIn(0);
        });
      }, 2360);

      // 3000ms (cover end + 900): Lens active
      addTimer(() => {
        introDoneRef.current = true;
        lensActiveRef.current = true;
      }, 3000);
    };

    const fontsReady =
      document.fonts && document.fonts.ready
        ? document.fonts.ready
        : Promise.resolve();

    Promise.race([
      fontsReady,
      new Promise<void>((res) => window.setTimeout(res, 1500)),
    ]).then(() => {
      if (!cancelled) runTimeline();
    });

    // 6s hard failsafe
    addTimer(finishIntroFailsafe, 6000);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(coverTrackRaf);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [reducedMotion, animateCaseItemsIn]);

  // Main RAF Loop: 3D Tilt Spring + Magnifier Lens Spring + Direct DOM updates
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const tilt = tiltRef.current;
      const lens = lensRef.current;
      const ptr = pointerRef.current;

      // 1. Update 3D book tilt springs (desktop only, not reduced motion)
      if (
        !isStackedRef.current &&
        !reducedMotionRef.current &&
        ptr.active &&
        !inspectedRef.current
      ) {
        const vw = Math.max(1, window.innerWidth);
        const vh = Math.max(1, window.innerHeight);
        tilt.tx = -(ptr.clientY / vh - 0.5) * 9;
        tilt.ty = (ptr.clientX / vw - 0.5) * 11;
      } else {
        tilt.tx = 0;
        tilt.ty = 0;
      }

      if (reducedMotionRef.current || isStackedRef.current) {
        tilt.x = 0;
        tilt.y = 0;
        tilt.vx = 0;
        tilt.vy = 0;
      } else {
        const fx = (tilt.tx - tilt.x) * 40 - tilt.vx * 11;
        tilt.vx += fx * dt;
        tilt.x += tilt.vx * dt;

        const fy = (tilt.ty - tilt.y) * 40 - tilt.vy * 11;
        tilt.vy += fy * dt;
        tilt.y += tilt.vy * dt;
      }

      if (bookRef.current) {
        bookRef.current.style.transform = `rotateZ(${POSE.rzDeg}deg) rotateX(${(
          POSE.rxDeg + tilt.x
        ).toFixed(3)}deg) rotateY(${(POSE.ryDeg + tilt.y).toFixed(
          3
        )}deg) scale(${POSE.s})`;
      }

      // 2. Aim magnifier lens if pointer is active & inside book
      if (
        lensActiveRef.current &&
        !reducedMotionRef.current &&
        ptr.active &&
        !inspectedRef.current &&
        stageRef.current
      ) {
        const rect = stageRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const stageX = ((ptr.clientX - rect.left) * STAGE_W) / rect.width;
          const stageY = ((ptr.clientY - rect.top) * STAGE_H) / rect.height;
          const [u, v] = unproject(stageX, stageY, LENS_Z, tilt.x, tilt.y);
          const inside =
            u >= 8 && u <= BOOK_W - 8 && v >= 8 && v <= BOOK_H - 8;
          if (inside) {
            ptr.overBook = true;
            if (leaveTimerRef.current !== null) {
              window.clearTimeout(leaveTimerRef.current);
              leaveTimerRef.current = null;
            }
            lens.tu = u;
            lens.tv = v;
            lens.tr = LENS_REST_ROT + ((u - BOOK_W / 2) / (BOOK_W / 2)) * 10;
          } else if (ptr.overBook) {
            ptr.overBook = false;
            if (leaveTimerRef.current === null) {
              leaveTimerRef.current = window.setTimeout(() => {
                lens.tu = LENS_REST_UV[0];
                lens.tv = LENS_REST_UV[1];
                lens.tr = LENS_REST_ROT;
                leaveTimerRef.current = null;
              }, 700);
            }
          }
        }
      }

      // 3. Magnifier springs (u, v: 120 / 20; r: 80 / 16)
      if (reducedMotionRef.current) {
        lens.u = LENS_REST_UV[0];
        lens.v = LENS_REST_UV[1];
        lens.r = LENS_REST_ROT;
      } else {
        const fu = (lens.tu - lens.u) * 120 - lens.vu * 20;
        lens.vu += fu * dt;
        lens.u += lens.vu * dt;

        const fv = (lens.tv - lens.v) * 120 - lens.vv * 20;
        lens.vv += fv * dt;
        lens.v += lens.vv * dt;

        const fr = (lens.tr - lens.r) * 80 - lens.vr * 16;
        lens.vr += fr * dt;
        lens.r += lens.vr * dt;
      }

      if (magnifierRef.current) {
        magnifierRef.current.style.left = `${(lens.u - LENS_RING_X).toFixed(2)}px`;
        magnifierRef.current.style.top = `${(lens.v - LENS_RING_Y).toFixed(2)}px`;
        magnifierRef.current.style.transform = `translateZ(${LENS_Z}px) rotate(${lens.r.toFixed(
          2
        )}deg)`;
      }
      if (lensRotRef.current) {
        lensRotRef.current.style.transform = `rotate(${(-lens.r).toFixed(2)}deg)`;
      }
      if (lensInkRef.current) {
        const tx = LENS_RADIUS - lens.u * LENS_ZOOM;
        const ty = LENS_RADIUS - lens.v * LENS_ZOOM;
        lensInkRef.current.style.transform = `translate(${tx.toFixed(
          2
        )}px, ${ty.toFixed(2)}px)`;
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
    };
  }, []);

  // Pointer listeners for tilt & magnifier aiming
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.active = true;
      pointerRef.current.clientX = e.clientX;
      pointerRef.current.clientY = e.clientY;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
      pointerRef.current.overBook = false;
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
      leaveTimerRef.current = window.setTimeout(() => {
        lensRef.current.tu = LENS_REST_UV[0];
        lensRef.current.tv = LENS_REST_UV[1];
        lensRef.current.tr = LENS_REST_ROT;
        leaveTimerRef.current = null;
      }, 700);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
    };
  }, []);

  // Case Turn Execution (Section 7)
  const goToCase = useCallback(
    async (nextIdx: number) => {
      const curIdx = caseIdxRef.current;
      if (
        turningRef.current ||
        nextIdx < 0 ||
        nextIdx >= CASES.length ||
        nextIdx === curIdx
      ) {
        return;
      }

      const oldCase = CASES[curIdx];
      const newCase = CASES[nextIdx];
      const forward = nextIdx > curIdx;

      // Reduced motion instant swap
      if (reducedMotionRef.current) {
        caseIdxRef.current = nextIdx;
        setCaseIdx(nextIdx);
        setLeftSpreadImg(newCase.baseImage);
        setRightSpreadImg(newCase.baseImage);
        setInkImg(newCase.inkImage);
        setBannerText(newCase.bannerText);
        setCopyParagraphs(newCase.paragraphs);
        setVisibleLayers({
          0: nextIdx === 0,
          1: nextIdx === 1,
          2: nextIdx === 2,
        });
        return;
      }

      turningRef.current = true;
      caseIdxRef.current = nextIdx;
      setCaseIdx(nextIdx);

      // Banner swap (fade 350ms, swap at 380ms, fade back in)
      setBannerFading(true);
      window.setTimeout(() => {
        setBannerText(newCase.bannerText);
        setBannerFading(false);
      }, 380);

      // Copy swap (fade out 260ms, swap, rise in 700ms staggered 120ms)
      if (copyRef.current) {
        const oldPs = Array.from(copyRef.current.querySelectorAll('p'));
        oldPs.forEach((p) => {
          p.animate(
            [
              { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' },
              { opacity: 0, transform: 'translateY(-8px)', filter: 'blur(4px)' },
            ],
            { duration: 260, easing: 'ease-in', fill: 'forwards' }
          );
        });
        window.setTimeout(() => {
          setCopyParagraphs(newCase.paragraphs);
          window.requestAnimationFrame(() => {
            if (!copyRef.current) return;
            const newPs = Array.from(copyRef.current.querySelectorAll('p'));
            newPs.forEach((p, i) => {
              p.getAnimations().forEach((a) => a.cancel());
              p.animate(
                [
                  {
                    opacity: 0,
                    transform: 'translateY(14px)',
                    filter: 'blur(6px)',
                  },
                  {
                    opacity: 1,
                    transform: 'translateY(0px)',
                    filter: 'blur(0px)',
                  },
                ],
                {
                  duration: 700,
                  delay: i * 120,
                  easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
                  fill: 'backwards',
                }
              );
            });
          });
        }, 260);
      } else {
        setCopyParagraphs(newCase.paragraphs);
      }

      // 1. Old items out
      await animateCaseItemsOut(curIdx);

      // Hide old layer 420ms later (once page turn covers it)
      window.setTimeout(() => {
        setVisibleLayers((prev) => ({ ...prev, [curIdx]: false }));
        const oldLayer = layerRefs.current[curIdx];
        if (oldLayer) {
          oldLayer
            .querySelectorAll<HTMLElement>('[data-anim], .string-path')
            .forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
        }
      }, 420);

      // 2. Page Turn (950ms)
      const leaf = leafRef.current;
      const leafFront = leafFrontRef.current;
      const leafBack = leafBackRef.current;

      if (forward) {
        setLeftSpreadImg(oldCase.baseImage);
        setRightSpreadImg(newCase.baseImage);
        if (leafFront) {
          leafFront.style.backgroundImage = `url("${oldCase.baseImage}")`;
        }
        if (leafBack) {
          leafBack.style.backgroundImage = `url("${newCase.baseImage}")`;
        }
      } else {
        setLeftSpreadImg(newCase.baseImage);
        setRightSpreadImg(oldCase.baseImage);
        if (leafFront) {
          leafFront.style.backgroundImage = `url("${newCase.baseImage}")`;
        }
        if (leafBack) {
          leafBack.style.backgroundImage = `url("${oldCase.baseImage}")`;
        }
      }

      // Swap magnifier ink 470ms into turn
      window.setTimeout(() => {
        setInkImg(newCase.inkImage);
      }, 470);

      const turnDur = 950;
      const turnEase = 'cubic-bezier(0.55, 0.05, 0.35, 1)';

      if (leaf) {
        leaf.classList.add('active');
        const fromDeg = forward ? 0 : -180;
        const toDeg = forward ? -180 : 0;

        const leafAnim = leaf.animate(
          [
            { transform: `translateZ(1px) rotateY(${fromDeg}deg)` },
            { transform: 'translateZ(30px) rotateY(-90deg)', offset: 0.5 },
            { transform: `translateZ(1px) rotateY(${toDeg}deg)` },
          ],
          { duration: turnDur, easing: turnEase }
        );

        const uncoveredPage = forward ? rightPageRef.current : leftPageRef.current;
        if (uncoveredPage) {
          uncoveredPage.animate(
            [
              { filter: 'brightness(1)' },
              { filter: 'brightness(0.62)', offset: 0.5 },
              { filter: 'brightness(1)' },
            ],
            { duration: turnDur, easing: turnEase }
          );
        }

        [leafFront, leafBack].forEach((face) => {
          if (!face) return;
          face.animate(
            [
              { filter: 'brightness(1)' },
              { filter: 'brightness(0.8)', offset: 0.5 },
              { filter: 'brightness(1)' },
            ],
            { duration: turnDur, easing: turnEase }
          );
        });

        await leafAnim.finished.catch(() => {});
        leaf.classList.remove('active');
      }

      // Both halves now show the new spread
      setLeftSpreadImg(newCase.baseImage);
      setRightSpreadImg(newCase.baseImage);

      // 3. New case items in
      setVisibleLayers({
        0: nextIdx === 0,
        1: nextIdx === 1,
        2: nextIdx === 2,
      });
      window.requestAnimationFrame(() => {
        animateCaseItemsIn(nextIdx);
      });

      // Unlock input 500ms after turn ends
      window.setTimeout(() => {
        turningRef.current = false;
      }, 500);
    },
    [animateCaseItemsIn, animateCaseItemsOut]
  );

  // Step Queue: steps fire at least 1.1s apart; remember latest queued direction
  const requestStep = useCallback(
    (dir: number) => {
      if (!introDoneRef.current && !reducedMotionRef.current) return;
      if (inspectedRef.current) return;

      const tryFire = (d: number) => {
        const now = performance.now();
        const elapsed = now - lastStepTimeRef.current;
        const minGap = reducedMotionRef.current ? 120 : 1100;

        if (!turningRef.current && elapsed >= minGap) {
          queuedDirRef.current = null;
          if (queueTimerRef.current !== null) {
            window.clearTimeout(queueTimerRef.current);
            queueTimerRef.current = null;
          }
          const target = caseIdxRef.current + d;
          if (target >= 0 && target < CASES.length) {
            lastStepTimeRef.current = now;
            goToCase(target);
          }
        } else {
          queuedDirRef.current = d;
          if (queueTimerRef.current === null) {
            const wait = Math.max(120, minGap - elapsed);
            queueTimerRef.current = window.setTimeout(() => {
              queueTimerRef.current = null;
              const nextD = queuedDirRef.current;
              if (nextD !== null) {
                tryFire(nextD);
              }
            }, wait);
          }
        }
      };

      tryFire(dir);
    },
    [goToCase]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (inspectedRef.current) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key;
      if (
        key === 'ArrowRight' ||
        key === 'PageDown' ||
        key === 'e' ||
        key === 'E'
      ) {
        e.preventDefault();
        requestStep(1);
      } else if (
        key === 'ArrowLeft' ||
        key === 'PageUp' ||
        key === 'q' ||
        key === 'Q' ||
        key === 'b' ||
        key === 'B'
      ) {
        e.preventDefault();
        requestStep(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [requestStep]);

  // Smart Wheel Detector (Desktop only, Section 7)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (isStackedRef.current || inspectedRef.current) return;
      e.preventDefault();

      const raw =
        Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (raw === 0) return;

      let scaled = raw;
      if (e.deltaMode === 1) scaled *= 33;
      else if (e.deltaMode === 2) scaled *= window.innerHeight;

      const mag = Math.abs(scaled);
      const dir = scaled > 0 ? 1 : -1;
      const now = performance.now();
      const ws = wheelStateRef.current;

      // Gap > 180ms resets history & re-arms
      if (now - ws.lastTime > 180) {
        ws.mags = [];
        ws.armed = true;
        ws.lastMag = 0;
      }
      ws.lastTime = now;

      // Falling magnitude (< 97% of previous) re-arms
      if (ws.lastMag > 0 && mag < ws.lastMag * 0.97) {
        ws.armed = true;
      }

      const prev4 = ws.mags.slice(-4);
      const avg4 =
        prev4.length > 0
          ? prev4.reduce((a, b) => a + b, 0) / prev4.length
          : 0;

      const isFirst = ws.mags.length === 0;
      const isImpulse =
        ws.armed && (isFirst || mag > 1.35 * avg4 + 2);
      const isSustained =
        ws.mags.length >= 2 &&
        mag >= 0.98 * avg4 &&
        mag >= 8 &&
        now - lastStepTimeRef.current >= 1100;

      if (isImpulse) {
        ws.armed = false;
        requestStep(dir);
      } else if (isSustained) {
        requestStep(dir);
      }

      ws.lastMag = mag;
      ws.mags.push(mag);
      if (ws.mags.length > 8) ws.mags.shift();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [requestStep]);

  // Touch swipe outside pages (Section 7)
  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || inspectedRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.stage')) {
        tracking = false;
        return;
      }
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!tracking || e.changedTouches.length !== 1) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        // Swipe left -> next, swipe right -> previous
        requestStep(dx < 0 ? 1 : -1);
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [requestStep]);

  // Persistent item corrected placement styles (computed once)
  const persistentStyles = useMemo(() => {
    return {
      note: makeSpriteBoxStyle('note', 128, 104, 262, -3, 16),
      leftBinder: makeSpriteBoxStyle('binder', 8, 423, 150, 90, 22),
      banner: makeSpriteBoxStyle('banner', 238, 512, 392, 4, 7),
      lb: makeItemBoxStyle(-36, 318, 64, 110, 0, 10),
      rb: makeItemBoxStyle(930, 318, 64, 110, 0, 10),
    };
  }, []);

  const handleSketchButton = () => {
    if (caseIdx >= CASES.length - 1) {
      requestStep(-1);
    } else {
      requestStep(1);
    }
  };

  const handleBackButton = () => {
    requestStep(-1);
  };

  const isFirst = caseIdx === 0;
  const isLast = caseIdx === CASES.length - 1;

  return (
    <>
      <RoomBackground reducedMotion={reducedMotion} />

      <main
        ref={frameRef}
        className={`frame${introPending ? ' intro-pending' : ''}`}
      >
        {/* 1. Title */}
        <h1 ref={titleRef} className="title">
          دفتر القضايا
        </h1>

        {/* 2. 3D Book Stage */}
        <div ref={stageWrapRef} className="stage-wrap">
          <div ref={stageFadeRef} className="stage-fade">
            <div ref={stageRef} className="stage">
              <div
                ref={bookRef}
                className="book"
                style={{
                  transform: `rotateZ(${POSE.rzDeg}deg) rotateX(${POSE.rxDeg}deg) rotateY(${POSE.ryDeg}deg) scale(${POSE.s})`,
                }}
              >
                {/* Drop shadow beneath book */}
                <div ref={shadowRef} className="book-shadow" aria-hidden="true" />

                {/* 3 edge slabs for open-book page block thickness */}
                <div ref={edgesRef} className="book-edges" aria-hidden="true">
                  <div className="edge-slab edge-board" />
                  <div className="edge-slab edge-pages-1" />
                  <div className="edge-slab edge-pages-2" />
                </div>

                {/* Spread left & right half pages */}
                <div
                  ref={leftPageRef}
                  className={`half-page half-left${
                    leftIntroHidden ? ' left-intro-hidden' : ''
                  }`}
                  style={{ backgroundImage: `url("${leftSpreadImg}")` }}
                  aria-hidden="true"
                />
                <div
                  ref={rightPageRef}
                  className="half-page half-right"
                  style={{ backgroundImage: `url("${rightSpreadImg}")` }}
                  aria-hidden="true"
                />

                {/* Turning leaf */}
                <div ref={leafRef} className="turning-leaf" aria-hidden="true">
                  <div ref={leafFrontRef} className="leaf-face leaf-front" />
                  <div ref={leafBackRef} className="leaf-face leaf-back" />
                </div>

                {/* Per-case evidence layers (07, 08, 09) */}
                {CASES.map((c, idx) => (
                  <CaseEvidenceLayer
                    key={c.id}
                    caseDef={c}
                    visible={
                      Boolean(visibleLayers[idx]) && (idx !== 0 || case0Ready)
                    }
                    layerRef={(el) => {
                      layerRefs.current[idx] = el;
                    }}
                    onInspect={setInspectedEvidence}
                  />
                ))}

                {/* Persistent item: Torn Note */}
                <div
                  className={`item-holder interactive hover-note${
                    leftIntroHidden ? ' left-intro-hidden' : ''
                  }`}
                  style={persistentStyles.note}
                  role="button"
                  tabIndex={0}
                  aria-label="مذكرة ممزقة: قابلني عند البوابة الجنوبية بعد الإحاطة"
                  onClick={() => setInspectedEvidence(TORN_NOTE_DETAIL)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setInspectedEvidence(TORN_NOTE_DETAIL);
                    }
                  }}
                >
                  <div ref={noteDropRef} className="item-inner">
                    <div
                      className="sprite sh"
                      style={spriteStyle('note')}
                      role="img"
                      aria-label="مذكرة ممزقة"
                    />
                  </div>
                </div>

                {/* Persistent item: Left Binder Clip */}
                <div
                  className={`item-holder${
                    leftIntroHidden ? ' left-intro-hidden' : ''
                  }`}
                  style={persistentStyles.leftBinder}
                  aria-hidden="true"
                >
                  <div ref={leftBinderDropRef} className="item-inner">
                    <div className="sprite sh" style={spriteStyle('binder')} />
                  </div>
                </div>

                {/* Persistent item: Ribbon Banner */}
                <div
                  className={`item-holder${
                    leftIntroHidden ? ' left-intro-hidden' : ''
                  }`}
                  style={persistentStyles.banner}
                >
                  <div ref={bannerDropRef} className="item-inner">
                    <div className="sprite sh" style={spriteStyle('banner')} />
                    <div
                      className={`banner-text${bannerFading ? ' fading' : ''}`}
                    >
                      {bannerText}
                    </div>
                  </div>
                </div>

                {/* Persistent item: LB Tab (Previous case) */}
                <div
                  className={`item-holder${
                    leftIntroHidden ? ' left-intro-hidden' : ''
                  }`}
                  style={persistentStyles.lb}
                >
                  <div ref={lbDropRef} className="item-inner">
                    <button
                      type="button"
                      className="tab-btn"
                      aria-label="القضية السابقة"
                      disabled={isFirst}
                      onClick={() => requestStep(-1)}
                    >
                      <span className="tab-scale-inner">
                        <svg
                          className="tab-diamond"
                          viewBox="0 0 44 68"
                          aria-hidden="true"
                        >
                          <path
                            d="M22 2 42 34 22 66 2 34Z"
                            fill="#111"
                            stroke="#f2f2f2"
                            strokeWidth="2.4"
                          />
                          <path
                            d="M26 22 15 34l11 12"
                            fill="none"
                            stroke="#fff"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="tab-chip">سابق</span>
                      </span>
                    </button>
                  </div>
                </div>

                {/* Persistent item: RB Tab (Next case) */}
                <div
                  className={`item-holder${
                    showClosedBook ? ' left-intro-hidden' : ''
                  }`}
                  style={persistentStyles.rb}
                >
                  <div ref={rbDropRef} className="item-inner">
                    <button
                      type="button"
                      className="tab-btn"
                      aria-label="القضية التالية"
                      disabled={isLast}
                      onClick={() => requestStep(1)}
                    >
                      <span className="tab-scale-inner">
                        <svg
                          className="tab-diamond"
                          viewBox="0 0 44 68"
                          aria-hidden="true"
                        >
                          <path
                            d="M22 2 42 34 22 66 2 34Z"
                            fill="#111"
                            stroke="#f2f2f2"
                            strokeWidth="2.4"
                          />
                          <path
                            d="M18 22l11 12-11 12"
                            fill="none"
                            stroke="#fff"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="tab-chip">تالي</span>
                      </span>
                    </button>
                  </div>
                </div>

                {/* Persistent item: Brass Magnifying Glass with 1.65× Cyan Clue Lens */}
                <div
                  ref={magnifierRef}
                  className={`magnifier-holder${
                    showClosedBook ? ' left-intro-hidden' : ''
                  }`}
                  style={{
                    left: `${LENS_REST_UV[0] - LENS_RING_X}px`,
                    top: `${LENS_REST_UV[1] - LENS_RING_Y}px`,
                    width: `${MAGNIFIER_W}px`,
                    height: `${MAGNIFIER_H}px`,
                    transformOrigin: `${LENS_RING_X}px ${LENS_RING_Y}px`,
                    transform: `translateZ(${LENS_Z}px) rotate(${LENS_REST_ROT}deg)`,
                  }}
                  aria-hidden="true"
                >
                  <div ref={magDropRef} className="item-inner">
                    {/* Circular magnifying lens behind the brass rim */}
                    <div
                      ref={lensRotRef}
                      className="magnifier-lens"
                      style={{
                        left: `${LENS_RING_X - LENS_RADIUS}px`,
                        top: `${LENS_RING_Y - LENS_RADIUS}px`,
                        width: `${LENS_RADIUS * 2}px`,
                        height: `${LENS_RADIUS * 2}px`,
                        transform: `rotate(${-LENS_REST_ROT}deg)`,
                      }}
                    >
                      <div
                        ref={lensInkRef}
                        className="magnifier-ink"
                        style={{
                          width: `${BOOK_W * LENS_ZOOM}px`,
                          height: `${BOOK_H * LENS_ZOOM}px`,
                          backgroundImage: `url("${inkImg}")`,
                          transform: `translate(${
                            LENS_RADIUS - LENS_REST_UV[0] * LENS_ZOOM
                          }px, ${
                            LENS_RADIUS - LENS_REST_UV[1] * LENS_ZOOM
                          }px)`,
                        }}
                      />
                      <div className="magnifier-glare" />
                    </div>
                    {/* Magnifier brass rim & handle sprite */}
                    <div
                      className="sprite sh magnifier-rim"
                      style={spriteStyle('magnifier')}
                    />
                  </div>
                </div>

                {/* 3D Closed Book (Page Block + Leather Cover — Intro only) */}
                {showClosedBook && (
                  <>
                    <div className="page-block" aria-hidden="true">
                      <div ref={pbRightRef} className="pb-plane pb-right" />
                      <div ref={pbBottomRef} className="pb-plane pb-bottom" />
                      <div ref={pbTopRef} className="pb-plane pb-top" />
                      <div ref={pbSpineRef} className="pb-plane pb-spine" />
                    </div>

                    <div ref={coverRef} className="book-cover" aria-hidden="true">
                      <div className="cover-front">
                        <div className="cover-spine-band" />
                        <div className="cover-stamp">
                          <span className="cover-word">دفتر القضايا</span>
                          <span className="cover-rule" />
                        </div>
                      </div>
                      <div
                        className="cover-back"
                        style={{ backgroundImage: `url("${ASSETS.base07}")` }}
                      />
                      <div className="cover-edge cover-edge-right" />
                      <div className="cover-edge cover-edge-bottom" />
                      <div className="cover-edge cover-edge-top" />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Portrait + Case Copy (contents on desktop, flex row on stacked) */}
        <div className="stacked-row">
          <div
            ref={portraitRef}
            className="portrait"
            style={{ backgroundImage: `url("${ASSETS.portrait}")` }}
            role="img"
            aria-label="صورة المحققة مارا كويل"
          />

          <div ref={copyRef} className="copy" aria-live="polite">
            <p>{copyParagraphs[0]}</p>
            <p>{copyParagraphs[1]}</p>
          </div>
        </div>

        {/* 4. Gamepad-Style Controls */}
        <nav
          ref={controlsRef}
          className="controls"
          aria-label="أزرار التنقل في دفتر القضايا"
        >
          <button
            type="button"
            className="ctrl-btn"
            onClick={handleSketchButton}
            aria-label="الانتقال إلى المخطط التالي أو السابق"
          >
            <svg
              className="ctrl-icon"
              viewBox="0 0 42 42"
              aria-hidden="true"
            >
              <path
                d="M15 3h12v12h12v12H27v12H15V27H3V15h12z"
                fill="#d6cfc8"
                stroke="#8b8580"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <polygon points="21,6 24.5,11 17.5,11" fill="#77706a" />
              <polygon points="21,36 24.5,31 17.5,31" fill="#77706a" />
              <polygon points="6,21 11,17.5 11,24.5" fill="#77706a" />
              <polygon points="36,21 31,17.5 31,24.5" fill="#77706a" />
            </svg>
            <span className="ctrl-labels">
              <span className="ctrl-small">التالي / السابق</span>
              <span className="ctrl-big">المخطط</span>
            </span>
          </button>

          <div className="ctrl-sep" aria-hidden="true" />

          <button
            type="button"
            className="ctrl-btn"
            onClick={handleBackButton}
            disabled={isFirst}
            aria-label="الرجوع إلى القضية السابقة"
          >
            <svg
              className="ctrl-icon"
              viewBox="0 0 42 42"
              aria-hidden="true"
            >
              <circle
                cx="21"
                cy="21"
                r="18.5"
                fill="none"
                stroke="#c9302c"
                strokeWidth="3"
              />
              <text
                x="21"
                y="27"
                textAnchor="middle"
                fill="#c9302c"
                fontFamily="'Aref Ruqaa', 'Amiri', serif"
                fontWeight="700"
                fontSize="22"
              >
                ر
              </text>
            </svg>
            <span className="ctrl-labels">
              <span className="ctrl-small">العودة</span>
              <span className="ctrl-big">رجوع</span>
            </span>
          </button>
        </nav>
      </main>

      <EvidenceModal
        evidence={inspectedEvidence}
        onClose={() => setInspectedEvidence(null)}
      />
    </>
  );
}

interface CaseEvidenceLayerProps {
  caseDef: CaseDefinition;
  visible: boolean;
  layerRef: (el: HTMLDivElement | null) => void;
  onInspect: (detail: EvidenceDetail) => void;
}

function CaseEvidenceLayer({
  caseDef,
  visible,
  layerRef,
  onInspect,
}: CaseEvidenceLayerProps) {
  const stringD = useMemo(
    () => buildStringPath(caseDef.stringPoints, caseDef.stringClosed),
    [caseDef.stringPoints, caseDef.stringClosed]
  );

  const styles = useMemo(() => {
    const pins = caseDef.stringPoints.map(([px, py]) =>
      makeSpriteBoxStyle('pin', px, py + 9, 22, 0, 5)
    );
    const cutout = caseDef.cutout
      ? makeSpriteBoxStyle(
          caseDef.cutout.sprite,
          caseDef.cutout.x,
          caseDef.cutout.y,
          caseDef.cutout.w,
          caseDef.cutout.r,
          caseDef.cutout.z
        )
      : null;
    const photoA = makeSpriteBoxStyle(
      caseDef.photoA.sprite,
      caseDef.photoA.x,
      caseDef.photoA.y,
      caseDef.photoA.w,
      caseDef.photoA.r,
      caseDef.photoA.z
    );
    const photoB = makeSpriteBoxStyle(
      caseDef.photoB.sprite,
      caseDef.photoB.x,
      caseDef.photoB.y,
      caseDef.photoB.w,
      caseDef.photoB.r,
      caseDef.photoB.z
    );
    const suspect = makeSpriteBoxStyle(
      caseDef.suspect.sprite,
      caseDef.suspect.x,
      caseDef.suspect.y,
      caseDef.suspect.w,
      caseDef.suspect.r,
      caseDef.suspect.z
    );
    const cardBinder = makeSpriteBoxStyle(
      'binder',
      caseDef.suspect.x + caseDef.suspect.w * 0.47,
      caseDef.suspect.y - 48,
      128,
      84,
      24
    );
    return { pins, cutout, photoA, photoB, suspect, cardBinder };
  }, [caseDef]);

  const handleKeyInspect = (
    e: React.KeyboardEvent,
    detail: EvidenceDetail
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onInspect(detail);
    }
  };

  return (
    <div
      ref={layerRef}
      className={`case-layer${visible ? '' : ' hidden-layer'}`}
      aria-hidden={!visible}
    >
      {/* Red string connecting pins */}
      <svg
        className="string-svg"
        viewBox={`0 0 ${BOOK_W} ${BOOK_H}`}
        aria-hidden="true"
      >
        <path className="string-path" d={stringD} />
      </svg>

      {/* Red map pins */}
      {styles.pins.map((st, idx) => (
        <div
          key={`${caseDef.id}-pin-${idx}`}
          className="item-holder"
          style={st}
          aria-hidden="true"
        >
          <div className="item-inner" data-anim="pin">
            <div className="sprite sh" style={spriteStyle('pin')} />
          </div>
        </div>
      ))}

      {/* Cut-out physical object (Pocket watch / Brass key) */}
      {caseDef.cutout && styles.cutout && (
        <div
          className="item-holder interactive hover-cutout"
          style={styles.cutout}
          role="button"
          tabIndex={visible ? 0 : -1}
          aria-label={caseDef.cutout.ariaLabel}
          onClick={() => onInspect(caseDef.cutout!.detail)}
          onKeyDown={(e) => handleKeyInspect(e, caseDef.cutout!.detail)}
        >
          <div className="item-inner cutout-stand" data-anim="cutout">
            <div
              className="sprite sh"
              style={spriteStyle(caseDef.cutout.sprite)}
              role="img"
              aria-label={caseDef.cutout.ariaLabel}
            />
          </div>
        </div>
      )}

      {/* Photo A */}
      <div
        className="item-holder interactive hover-photo"
        style={styles.photoA}
        role="button"
        tabIndex={visible ? 0 : -1}
        aria-label={caseDef.photoA.ariaLabel}
        onClick={() => onInspect(caseDef.photoA.detail)}
        onKeyDown={(e) => handleKeyInspect(e, caseDef.photoA.detail)}
      >
        <div className="item-inner" data-anim="regular">
          <div
            className="sprite sh"
            style={spriteStyle(caseDef.photoA.sprite)}
            role="img"
            aria-label={caseDef.photoA.ariaLabel}
          />
        </div>
      </div>

      {/* Photo B */}
      <div
        className="item-holder interactive hover-photo"
        style={styles.photoB}
        role="button"
        tabIndex={visible ? 0 : -1}
        aria-label={caseDef.photoB.ariaLabel}
        onClick={() => onInspect(caseDef.photoB.detail)}
        onKeyDown={(e) => handleKeyInspect(e, caseDef.photoB.detail)}
      >
        <div className="item-inner" data-anim="regular">
          <div
            className="sprite sh"
            style={spriteStyle(caseDef.photoB.sprite)}
            role="img"
            aria-label={caseDef.photoB.ariaLabel}
          />
        </div>
      </div>

      {/* Suspect Card */}
      <div
        className="item-holder interactive hover-suspect"
        style={styles.suspect}
        role="button"
        tabIndex={visible ? 0 : -1}
        aria-label={caseDef.suspect.ariaLabel}
        onClick={() => onInspect(caseDef.suspect.detail)}
        onKeyDown={(e) => handleKeyInspect(e, caseDef.suspect.detail)}
      >
        <div className="item-inner" data-anim="regular">
          <div
            className="sprite sh"
            style={spriteStyle(caseDef.suspect.sprite)}
            role="img"
            aria-label={caseDef.suspect.ariaLabel}
          />
        </div>
      </div>

      {/* Binder clip atop suspect card */}
      <div
        className="item-holder"
        style={styles.cardBinder}
        aria-hidden="true"
      >
        <div className="item-inner" data-anim="regular">
          <div className="sprite sh" style={spriteStyle('binder')} />
        </div>
      </div>
    </div>
  );
}
