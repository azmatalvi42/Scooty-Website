import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { ArrowLeft, ArrowRight, MapPin, MessageCircle, Radio, Route } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SiteImage } from '../ui/SiteImage';
import { ScrollCue } from '../ui/ScrollCue';
import { PhoneShell } from './PhoneShell';

/*
 * The RideGuide page's hero: three screens from the RideGuide 2.0 prototype, at night, fanned out over
 * the city's transit lines. Left to right they tell a trip: ask where you're headed, follow the plan,
 * and get a way on when a line breaks. The screens are sample data, and the caption says so.
 */

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const CTA = '#1d5fd1';
const SKY = '#5aa9ff';

type Pose = { left: string; top: string; rotate: number; scale: number; z: number; depth: number; delay: number; float: number };

const SCREENS: { src: string; alt: string; chip: { icon: LucideIcon; label: string; tint: string; place: string }; pose: Pose; eager?: boolean }[] = [
  {
    src: '/assets/rideguide/screen-night-home.png',
    alt: 'RideGuide at night: “Where are you headed?” over a map of transit lines, with saved places and the delays affecting you.',
    chip: { icon: MessageCircle, label: 'Ask naturally', tint: SKY, place: '-left-4 top-[16%] sm:-left-10' },
    pose: { left: 'calc(50% - var(--w) / 2 - var(--w) * var(--spread))', top: 'calc(var(--h) * 0.07)', rotate: -7, scale: 0.88, z: 2, depth: -14, delay: 0.35, float: 0.8 },
  },
  {
    src: '/assets/rideguide/screen-night-trip.png',
    alt: 'A trip planned in RideGuide: leave at 8:00, walk two minutes to platform 2, then Line 1 southbound from Finch to Union.',
    chip: { icon: Route, label: 'Connect the journey', tint: '#FEC001', place: 'left-1/2 -bottom-4 -translate-x-1/2' },
    pose: { left: 'calc(50% - var(--w) / 2)', top: '0px', rotate: 0, scale: 1, z: 3, depth: 22, delay: 0.15, float: 0 },
    eager: true,
  },
  {
    src: '/assets/rideguide/screen-night-recover.png',
    alt: 'RideGuide when Line 1 stops running: take the shuttle from Finch and still arrive by 9:00, or one of two other ways on.',
    chip: { icon: Radio, label: 'Stay informed', tint: '#f87171', place: '-right-4 top-[58%] sm:-right-10' },
    pose: { left: 'calc(50% - var(--w) / 2 + var(--w) * var(--spread))', top: 'calc(var(--h) * 0.07)', rotate: 7, scale: 0.88, z: 2, depth: -14, delay: 0.45, float: 1.6 },
  },
];

const Device = ({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) => (
  <PhoneShell>
    <SiteImage
      src={src}
      alt={alt}
      sizes="(min-width: 1024px) 290px, 200px"
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      draggable={false}
      className="absolute inset-0 h-full w-full select-none"
    />
  </PhoneShell>
);

const Chip = ({ icon: Icon, label, tint, place }: { icon: LucideIcon; label: string; tint: string; place: string }) => (
  <span className={`absolute z-10 hidden items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-[#0b1626]/70 py-1.5 pl-1.5 pr-3.5 text-[13px] font-bold text-white backdrop-blur-md sm:inline-flex ${place}`}>
    <span className="grid h-7 w-7 place-items-center rounded-full" style={{ background: `${tint}26` }}>
      <Icon className="h-3.5 w-3.5" style={{ color: tint }} />
    </span>
    {label}
  </span>
);

/** Each phone sits at its own depth, so a moving pointer turns the trio like a scene. */
const Phone = ({ screen, px, py, still }: { screen: (typeof SCREENS)[number]; px: MotionValue<number>; py: MotionValue<number>; still: boolean }) => {
  const { pose } = screen;
  const x = useTransform(px, (v) => v * pose.depth);
  const y = useTransform(py, (v) => v * pose.depth * 0.6);
  return (
    <div className="absolute w-[var(--w)]" style={{ left: pose.left, top: pose.top, zIndex: pose.z }}>
      <motion.div style={still ? undefined : { x, y }}>
        <motion.div
          initial={{ opacity: 0, y: 70, rotate: 0, scale: pose.scale * 0.94 }}
          animate={{ opacity: 1, y: 0, rotate: pose.rotate, scale: pose.scale }}
          transition={{ duration: 1.1, delay: pose.delay, ease: EASE }}
        >
          <motion.div
            animate={still ? undefined : { y: [0, -9, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: pose.float }}
            className="relative"
          >
            <Device src={screen.src} alt={screen.alt} eager={screen.eager} />
            <Chip {...screen.chip} />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

/** The city's lines behind the phones: the colours of the map in the screens, with a pulse running each one. */
const TransitLines = () => {
  const lines = [
    { d: 'M-40 760 C 260 700, 420 520, 640 470 S 1040 300, 1480 120', color: '#FEC001' },
    { d: 'M-40 300 C 220 340, 420 420, 700 600 S 1120 820, 1480 760', color: '#3b82f6' },
    { d: 'M380 -40 C 420 200, 560 360, 820 420 S 1180 560, 1300 940', color: '#2e9e5b' },
  ];
  return (
    <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
      {lines.map((line, i) => (
        <g key={line.color}>
          <path d={line.d} fill="none" stroke={line.color} strokeOpacity=".16" strokeWidth="3" strokeLinecap="round" />
          <path
            d={line.d}
            pathLength={1000}
            fill="none"
            stroke={line.color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="70 930"
            className="rg-hero-pulse"
            style={{ animationDelay: `${i * -3.1}s`, opacity: 0.55 }}
          />
        </g>
      ))}
      {/* Stations on the phones' side only, and only where the copy sits beside them rather than above. */}
      <g className="hidden lg:inline">
        {[[820, 420], [1040, 300], [1180, 640]].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="#0b1626" stroke="#ffffff" strokeOpacity=".35" strokeWidth="2" />
        ))}
      </g>
    </svg>
  );
};

export const RideGuideHero = ({
  heroRef,
  headline,
  description,
  tagline,
  trust,
  onTalk,
  onDemo,
}: {
  heroRef: (el: HTMLElement | null) => void;
  headline: string;
  description: string;
  tagline: string;
  trust: ReactNode;
  onTalk: () => void;
  onDemo: () => void;
}) => {
  const still = useReducedMotion() ?? false;
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 60, damping: 18 });
  const py = useSpring(my, { stiffness: 60, damping: 18 });

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (still || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    mx.set((event.clientX - box.left) / box.width - 0.5);
    my.set((event.clientY - box.top) / box.height - 0.5);
  };

  // "Every mode. One journey." → the second sentence carries the colour.
  const [first, ...rest] = headline.split('. ');
  const second = rest.join('. ');

  return (
    <section
      ref={heroRef}
      onPointerMove={onPointerMove}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
      className="relative isolate min-h-[100svh] overflow-hidden"
      style={{
        justifyContent: 'center',
        background:
          'radial-gradient(ellipse 55% 60% at 74% 46%, rgba(29,95,209,.45), transparent 62%), radial-gradient(ellipse 40% 35% at 12% 100%, rgba(254,192,1,.10), transparent 70%), linear-gradient(180deg, #040b15 0%, #081628 55%, #050d18 100%)',
      }}
    >
      <TransitLines />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1.2px)', backgroundSize: '26px 26px', maskImage: 'radial-gradient(ellipse 70% 70% at 60% 50%, #000, transparent 75%)', WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 60% 50%, #000, transparent 75%)' }}
      />

      <div className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center px-4 pt-3 sm:h-[78px] sm:px-6 sm:pt-5 lg:px-8">
          <Link to="/#services" aria-label="All solutions" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#fffdf3] px-3.5 text-sm font-bold text-[#17140b] sm:px-5">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">All solutions</span>
          </Link>
        </div>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-14 pt-24 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:gap-4 lg:px-8 lg:pb-10 lg:pt-24">
        <div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="flex items-center gap-3">
            <SiteImage src="/assets/rideguide/rideguide-mark.png" alt="" sizes="48px" loading="eager" className="h-11 w-11 sm:h-12 sm:w-12" />
            <span className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-[1.7rem]">RideGuide</span>
            <span className="ml-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white/60">by SCOOTY</span>
          </motion.div>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.08, ease: EASE }} className="mt-8 text-sm font-bold" style={{ color: SKY }}>
            {tagline}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12, ease: EASE }}
            className="mt-3 font-display font-bold tracking-tight text-white text-[clamp(2.6rem,min(6.2vw,9vh),5.2rem)]"
            style={{ textShadow: 'none' }}
          >
            {second ? <>{first}.<br /><span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #7cc0ff 0%, #5aa9ff 40%, #7fd6a6 100%)' }}>{second}</span></> : headline}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease: EASE }} className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
            {description}
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.28, ease: EASE }} className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={onTalk} className="group inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-bold text-white transition-[filter] hover:brightness-110" style={{ background: CTA }}>
              Talk to our team
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <ScrollCue label="See it in action" onClick={onDemo} />
          </motion.div>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: 0.4 }} className="mt-8 flex max-w-xl items-start gap-2 border-t border-white/10 pt-5 text-[13px] leading-snug text-white/55">
            <MapPin className="mt-px h-4 w-4 flex-shrink-0" style={{ color: SKY }} />
            {trust}
          </motion.p>
        </div>

        <div>
          <div
            className="relative mx-auto w-full [--spread:0.52] [--w:min(43vw,200px)] lg:[--spread:0.64] lg:[--w:clamp(190px,min(19vw,33svh),290px)]"
            style={{ ['--h' as string]: 'calc(var(--w) * 2.168)', height: 'calc(var(--w) * 2.168 * 1.08)' }}
          >
            {/* A pool of light under the trio. */}
            <div aria-hidden className="pointer-events-none absolute left-1/2 top-[55%] h-[60%] w-[110%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-3xl" style={{ background: 'radial-gradient(closest-side, rgba(59,130,246,.55), transparent)' }} />
            {SCREENS.map((screen) => (
              <Phone key={screen.src} screen={screen} px={px} py={py} still={still} />
            ))}
          </div>
          <p className="mt-8 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-white/35">RideGuide app prototype · sample data</p>
        </div>
      </div>
    </section>
  );
};
