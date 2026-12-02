import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { ChevronLeft, ChevronRight, MessageCircle, Pause, Play, Radio, Route } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { products } from '../../data/products';
import { SiteImage } from '../ui/SiteImage';
import { PhoneShell } from './PhoneShell';

/*
 * "Guidance for the whole journey", played on RideGuide's own screens: one morning trip from the
 * RideGuide 2.0 prototype, from asking to arriving, with Line 1 breaking on the way. A finger shows each
 * tap that moves the app on; the rest happens as the clock does. Times and lines are sample data.
 */

const SKY = '#5aa9ff';
const BLUE = '#3b82f6';
const DIR = '/assets/rideguide/tour/';

type Frame = { src: string; caption: string; alt: string; ms: number; tap?: [x: number, y: number] };

const feature = (title: string) => products.find((p) => p.slug === 'ai-rideguide')!.features.find((f) => f.title === title)!;

const CHAPTERS: { icon: LucideIcon; title: string; text: string; frames: Frame[] }[] = [
  {
    icon: MessageCircle,
    ...feature('Ask naturally'),
    frames: [
      { src: '01-ask.png', ms: 3000, tap: [42, 32.6], caption: 'Ask in your own words', alt: 'RideGuide’s Ask sheet: “Where are you headed?”, with recent asks such as “Union by 9, happy to cycle”.' },
      { src: '02-plans.png', ms: 3200, tap: [33, 69], caption: 'Compare plans on one timeline', alt: 'Plans from Finch to Union, arriving by 9:00 with a bike allowed: Line 1 leaving 8:00, or cycling to the GO.' },
      { src: '03-trip.png', ms: 3200, tap: [86.4, 54.7], caption: 'See every leg, then start', alt: 'The chosen plan: leave at 8:00, walk two minutes to platform 2, then Line 1 southbound from Finch to Union.' },
    ],
  },
  {
    icon: Route,
    ...feature('Connect the journey'),
    frames: [
      { src: '04-before.png', ms: 2600, caption: 'Know when to leave', alt: 'Before leaving: the trip is on time, with three minutes until it’s time to go.' },
      { src: '05-walk.png', ms: 2600, caption: 'Walk to platform 2', alt: 'Walking to platform 2 at Finch, with the next trains due and scheduled.' },
      { src: '06-platform.png', ms: 2800, caption: 'Catch the 8:02 train', alt: 'At the platform for the 8:02 Line 1 train, with the stop to get off at.' },
    ],
  },
  {
    icon: Radio,
    ...feature('Stay informed'),
    frames: [
      { src: '07-replanning.png', ms: 2400, caption: 'Line 1 stops running. RideGuide replans.', alt: 'An alert reads “Line 1 not running Finch–York Mills” and RideGuide shows that it is replanning.' },
      { src: '08-ways-on.png', ms: 3400, tap: [50, 92.6], caption: 'Take the shuttle, still there by 9:00', alt: 'Ways on: take the shuttle from Finch, bay 4, then Line 1, and still arrive by 9:00; or the 97 Yonge, or bike to the GO.' },
      { src: '09-back-on-plan.png', ms: 2800, caption: 'Back on plan', alt: 'Back on plan: the shuttle from Finch, bay 4, to York Mills.' },
      { src: '10-arrived.png', ms: 3000, caption: 'Arrived at Union, with time to spare', alt: 'Arrived at Union with 13 minutes to spare.' },
    ],
  },
];

const FRAMES = CHAPTERS.flatMap((chapter, c) => chapter.frames.map((frame) => ({ ...frame, src: DIR + frame.src, chapter: c })));
const CHAPTER_START = CHAPTERS.map((_, c) => FRAMES.findIndex((f) => f.chapter === c));

/** A fingertip: it lands, presses, and lets go with a ripple, just before the screen it opens. */
const Tap = ({ at: [x, y], delay }: { at: [number, number]; delay: number }) => (
  <span aria-hidden className="pointer-events-none absolute z-[3] -ml-6 -mt-6 h-12 w-12" style={{ left: `${x}%`, top: `${y}%` }}>
    <motion.span
      className="absolute inset-0 rounded-full border-2 border-white/90 bg-[#0a2540]/30"
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: [0.5, 1, 0.82, 0.82], opacity: [0, 1, 1, 0] }}
      transition={{ delay, duration: 0.85, times: [0, 0.35, 0.6, 1] }}
    />
    <motion.span
      className="absolute inset-0 rounded-full border-2 border-white"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 2.3, opacity: [0, 0.75, 0] }}
      transition={{ delay: delay + 0.5, duration: 0.6, ease: 'easeOut' }}
    />
  </span>
);

const ControlButton = ({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) => (
  <button type="button" onClick={onClick} aria-label={label} className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white">
    {children}
  </button>
);

export const RideGuideTour = ({ intro, cta }: { intro: ReactNode; cta: ReactNode }) => {
  const reduced = useReducedMotion() ?? false;
  const [ref, inView] = useInView({ threshold: 0.3 });
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0); // the screen under the one fading in
  const [playing, setPlaying] = useState(!reduced);
  const frame = FRAMES[index];
  const running = playing && inView;

  // Each screen holds for its own time, then the next one fades in over it. Out of view, it waits.
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => go((index + 1) % FRAMES.length), frame.ms);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, index]);

  const go = (next: number) => {
    setShown(index);
    setIndex(next);
  };
  const step = (by: number) => go((index + by + FRAMES.length) % FRAMES.length);

  return (
    <div ref={ref} className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
      <div>
        {intro}
        <ul className="mt-8 max-w-xl">
          {CHAPTERS.map((chapter, c) => {
            const active = frame.chapter === c;
            const done = frame.chapter > c;
            const within = index - CHAPTER_START[c];
            const total = chapter.frames.length;
            return (
              <li key={chapter.title} className="border-t border-white/15">
                <button
                  type="button"
                  onClick={() => go(CHAPTER_START[c])}
                  aria-current={active ? 'step' : undefined}
                  className="group flex w-full gap-4 py-4 text-left"
                >
                  <span
                    className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full transition-colors duration-300"
                    style={{ background: active ? BLUE : `${BLUE}26` }}
                  >
                    <chapter.icon className="h-5 w-5 transition-colors duration-300" style={{ color: active ? '#fff' : SKY }} />
                  </span>
                  <span className="flex-1">
                    <span className={`block font-semibold transition-colors duration-300 ${active ? 'text-white' : 'text-white/60 group-hover:text-white/85'}`}>{chapter.title}</span>
                    <span className={`mt-1 block text-[15px] leading-relaxed transition-colors duration-300 ${active ? 'text-white/70' : 'text-white/40'}`}>{chapter.text}</span>
                    <span className="mt-3 block h-[3px] overflow-hidden rounded-full bg-white/10">
                      {(active || done) && (
                        <motion.span
                          key={active ? `${index}-${running}` : 'done'}
                          className="block h-full rounded-full"
                          style={{ background: SKY, transformOrigin: '0% 50%' }}
                          initial={{ scaleX: done ? 1 : within / total }}
                          animate={{ scaleX: done ? 1 : running ? (within + 1) / total : (within + 0.5) / total }}
                          transition={{ duration: active && running ? frame.ms / 1000 : 0.3, ease: 'linear' }}
                        />
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {cta}
      </div>

      <div className="flex flex-col items-center py-4">
        <div className="relative w-[var(--w)] [--w:min(74vw,290px)] lg:[--w:310px]">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[160%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50 blur-3xl" style={{ background: 'radial-gradient(closest-side, rgba(59,130,246,.55), transparent)' }} />
          <div className="relative">
            <PhoneShell>
              {/* Every screen stays loaded underneath, so each one is ready before its turn. */}
              {FRAMES.map((f, i) => (
                <SiteImage key={f.src} src={f.src} alt="" aria-hidden sizes="(min-width: 1024px) 310px, 290px" draggable={false} className="absolute inset-0 h-full w-full select-none" style={{ opacity: i === shown ? 1 : 0 }} />
              ))}
              <motion.div key={index} className="absolute inset-0 z-[2]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
                <SiteImage src={frame.src} alt={frame.alt} sizes="(min-width: 1024px) 310px, 290px" draggable={false} className="h-full w-full select-none" />
              </motion.div>
              {running && frame.tap && <Tap key={index} at={frame.tap} delay={Math.max(0, frame.ms / 1000 - 1)} />}
            </PhoneShell>
          </div>
        </div>

        <div className="mt-7 flex w-full max-w-[380px] items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] p-1.5 pl-2">
          <ControlButton label="Previous screen" onClick={() => step(-1)}><ChevronLeft className="h-4 w-4" /></ControlButton>
          <div className="relative min-w-0 flex-1 overflow-hidden text-center" aria-live={playing ? 'off' : 'polite'}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={index}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="truncate text-[13px] font-semibold text-white"
              >
                {frame.caption}
              </motion.p>
            </AnimatePresence>
          </div>
          <ControlButton label="Next screen" onClick={() => step(1)}><ChevronRight className="h-4 w-4" /></ControlButton>
          <ControlButton label={playing ? 'Pause the walkthrough' : 'Play the walkthrough'} onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </ControlButton>
        </div>
        <p className="mt-4 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-white/35">RideGuide app prototype · sample data</p>
      </div>
    </div>
  );
};
