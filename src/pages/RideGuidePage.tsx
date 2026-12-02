import { useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { ArrowRight, Check, Footprints, LifeBuoy, MessageCircle, Radio, Route, Train } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { products } from '../data/products';
import { ScooterIcon } from '../components/tech/RideGuideDemo';
import { PROMPTS } from '../components/tech/rideGuidePrompts';
import { RideGuideContactForm } from '../components/rideguide/RideGuideContactForm';
import { RideGuideHero } from '../components/rideguide/RideGuideHero';
import { RideGuideStory } from '../components/rideguide/RideGuideStory';
import { SiteImage } from '../components/ui/SiteImage';
import { glideToElement } from '../hooks/usePageGlide';

/*
 * SCOOTY AI RideGuide's own page, built to turn interest into a conversation: the app playing one trip on its
 * own screens, what it guides you through, a trip planned and taken step by step, what it does, the team's
 * real cities, and the enquiry form.
 * Every claim comes from the site's existing RideGuide copy (data/products.ts, the Technology page) and
 * the demo's own sample prompts; the app screens are the RideGuide 2.0 prototype's, on sample data.
 */

const rideGuide = products.find((p) => p.slug === 'ai-rideguide')!;
const micromobility = products.find((p) => p.slug === 'micromobility')!;
const prompt = (id: string) => PROMPTS.find((p) => p.id === id)!;

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const BLUE = '#3b82f6'; // the RideGuide logo's blue
const SKY = '#5aa9ff';
const CTA = '#1d5fd1'; // RideGuide blue dark enough for white text
const INK = '#0a2540'; // the logo's navy

const Reveal = ({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) => {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.15 });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 18 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay, ease: EASE }} className={className}>
      {children}
    </motion.div>
  );
};

/* ── 2. Guidance for the whole journey: what it helps with, at a glance ───────────────────────── */

const GUIDANCE: { icon: LucideIcon; title: string }[] = [
  { icon: MessageCircle, title: 'Ask naturally' },
  { icon: Route, title: 'Connect the journey' },
  { icon: Radio, title: 'Stay informed' },
].map((g) => ({ ...g, title: rideGuide.features.find((f) => f.title === g.title)!.title }));

const Guidance = () => (
  // A band, not a full-screen scene: it bridges the hero and the story.
  <section data-scene-band className="relative overflow-hidden py-16 sm:py-20" style={{ background: '#050d18' }}>
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <Reveal className="text-center">
        <h2 className="font-display font-bold tracking-tight text-white">{rideGuide.sectionTitle}</h2>
      </Reveal>
      <ul className="mx-auto mt-10 grid max-w-4xl grid-cols-3 gap-3 sm:mt-12 sm:gap-8">
        {GUIDANCE.map(({ icon: Icon, title }, i) => (
          <li key={title}>
            <Reveal delay={0.1 + i * 0.12} className="flex flex-col items-center text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl sm:h-16 sm:w-16" style={{ background: `linear-gradient(160deg, ${BLUE}, ${CTA})`, boxShadow: `0 12px 30px -10px ${BLUE}99` }}>
                <Icon className="h-6 w-6 text-white sm:h-7 sm:w-7" />
              </span>
              <span className="mt-4 text-[15px] font-bold leading-snug text-white sm:text-lg">{title}</span>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ── 3. How it works: Plan. Connect. Go., played out on a trip ──────────────────────────────── */

const Story = ({ storyRef }: { storyRef: (el: HTMLElement | null) => void }) => (
  <section ref={storyRef} id="how-it-works" className="pb-16 pt-28 sm:py-20 lg:py-12">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <RideGuideStory eyebrow="How it works" title={rideGuide.workflowTitle} steps={rideGuide.steps} />
    </div>
  </section>
);

/* ── 4. What it does: a bento of the four capabilities, and every mode ───────────────────────── */

const Card = ({ icon: Icon, title, text, className = '', children }: { icon: LucideIcon; title: string; text: string; className?: string; children: ReactNode }) => (
  <Reveal className={className}>
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-7">
      <div className="mb-6 flex-1">{children}</div>
      <div className="flex items-center gap-2.5">
        <Icon className="h-5 w-5" style={{ color: SKY }} />
        <h3 className="font-display text-xl font-bold tracking-tight text-white">{title}</h3>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed text-white/65">{text}</p>
    </article>
  </Reveal>
);

const Bubble = ({ from, children }: { from: 'user' | 'ai'; children: ReactNode }) => (
  <div className={`flex ${from === 'user' ? 'justify-end' : 'justify-start'}`}>
    <span
      className={`max-w-[85%] rounded-[18px] px-3.5 py-2 text-[13px] leading-snug ${
        from === 'user' ? 'rounded-br-md bg-[#FEC001] font-semibold text-black' : 'rounded-bl-md bg-white/[0.09] text-white/90'
      }`}
    >
      {children}
    </span>
  </div>
);

const Leg = ({ icon, label, tone }: { icon: ReactNode; label: string; tone: string }) => (
  <div className="flex flex-col items-center gap-2 text-center">
    <span className={`grid h-11 w-11 place-items-center rounded-full ${tone}`}>{icon}</span>
    <span className="text-xs font-bold text-white/85">{label}</span>
  </div>
);

const Capabilities = () => {
  const fastest = prompt('fastest');
  const parking = prompt('parking');
  return (
    <section className="relative overflow-hidden pb-16 pt-28 sm:py-24" style={{ background: `linear-gradient(180deg, ${INK} 0%, #07182b 100%)` }}>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <p className="mb-3 text-sm font-bold" style={{ color: SKY }}>What it does</p>
          <h2 className="font-display font-bold tracking-tight text-white">Made for the daily commute.</h2>
          <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
            Conversational AI, real-time service updates, dynamic routing and customer support, working together to enhance the daily transit commuting experience.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-6">
          <Card icon={MessageCircle} title="Conversational AI" text="Ask naturally. Use conversational trip planning to find a way from where you are to where you need to be." className="lg:col-span-4">
            <div className="space-y-2.5">
              <Bubble from="user">{fastest.text}</Bubble>
              <Bubble from="ai">{fastest.reply}</Bubble>
              <div className="ml-0 flex max-w-sm items-start justify-around rounded-2xl border border-white/10 bg-[#121a22] px-2 py-3">
                <Leg icon={<Footprints className="h-5 w-5 text-white" />} label="Walk" tone="bg-[#2f80ed]" />
                <span className="mt-3 text-white/30">›</span>
                <Leg icon={<ScooterIcon />} label="SCOOTY" tone="bg-[#FEC001]" />
                <span className="mt-3 text-white/30">›</span>
                <Leg icon={<Train className="h-5 w-5 text-white" />} label="GO Train" tone="bg-[#1b6b3a]" />
              </div>
            </div>
          </Card>

          <Card icon={Radio} title="Real-time service updates" text="Stay informed. Use service updates to understand changes that affect your journey." className="lg:col-span-2">
            <div className="flex h-full flex-col justify-center gap-3">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#121a22] px-4 py-3.5">
                <span className="relative grid h-9 w-9 flex-shrink-0 place-items-center rounded-full bg-emerald-500/15">
                  <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-emerald-400/20" />
                  <Check className="h-4 w-4 text-emerald-400" strokeWidth={3} />
                </span>
                <div>
                  <div className="text-[13px] font-bold text-white">No disruptions on your route</div>
                  <div className="text-[11px] text-white/50">Checked just now · I’ll let you know if that changes</div>
                </div>
              </div>
            </div>
          </Card>

          <Card icon={Route} title="Dynamic routing" text="Get guidance as your travel plans change." className="lg:col-span-2">
            <svg viewBox="0 0 240 120" className="h-auto w-full" aria-hidden>
              <g stroke="#ffffff" strokeOpacity=".07" strokeWidth="8" strokeLinecap="round">
                <path d="M10 30H230M10 90H230M60 10V110M130 10V110M190 10V110" />
              </g>
              <path d="M24 90H130V30H214" fill="none" stroke="#ffffff" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 7" />
              <circle cx="130" cy="60" r="9" fill="#2a1a12" stroke="#f97316" strokeWidth="2" />
              <path d="M130 55v6M130 64.5v.5" stroke="#f97316" strokeWidth="2.2" strokeLinecap="round" />
              <motion.path
                d="M24 90H190V30H214"
                fill="none"
                stroke={SKY}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 1.4, ease: EASE, delay: 0.3 }}
              />
              <circle cx="24" cy="90" r="6" fill={BLUE} stroke="#fff" strokeWidth="2" />
              <circle cx="214" cy="30" r="7" fill="#1b6b3a" stroke="#fff" strokeWidth="2" />
            </svg>
          </Card>

          <Card icon={LifeBuoy} title="Customer support" text="Get support along the way, from your first question to where you park." className="lg:col-span-2">
            <div className="flex h-full flex-col justify-center space-y-2.5">
              <Bubble from="user">{parking.text}</Bubble>
              <Bubble from="ai">{parking.reply}</Bubble>
            </div>
          </Card>

          <Card icon={Footprints} title="Every mode, one trip" text="Bring walking, shared mobility and regional transit into your trip planning." className="lg:col-span-2">
            <div className="relative flex h-full items-center justify-between px-2">
              <span aria-hidden className="absolute left-8 right-8 top-[38%] h-0.5 bg-white/15" />
              <span aria-hidden className="absolute left-8 right-8 top-[38%]">
                <motion.span
                  className="relative block w-full"
                  animate={{ x: ['0%', '100%'] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', repeatType: 'reverse' }}
                >
                  <span className="absolute left-0 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: SKY }} />
                </motion.span>
              </span>
              <div className="relative"><Leg icon={<Footprints className="h-5 w-5 text-white" />} label="Walking" tone="bg-[#2f80ed]" /></div>
              <div className="relative"><Leg icon={<ScooterIcon />} label="Shared mobility" tone="bg-[#FEC001]" /></div>
              <div className="relative"><Leg icon={<Train className="h-5 w-5 text-white" />} label="Regional transit" tone="bg-[#1b6b3a]" /></div>
            </div>
          </Card>
        </div>
        <p className="mt-6 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-white/35">Illustrative examples · sample data</p>
      </div>
    </section>
  );
};

/* ── 5. The first kilometre: the team's micromobility cities ─────────────────────────────────── */

const FirstKilometre = () => (
  <section className="pb-16 pt-28 sm:py-24">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <Reveal className="max-w-3xl">
          <p className="mb-3 text-sm font-bold text-[#8a6500] dark:text-[#FEC001]">Pairs with {micromobility.title}</p>
          <h2 className="font-display font-bold tracking-tight text-gray-900 dark:text-white">A short ride can open up a much bigger journey.</h2>
          <p className="mt-5 text-base leading-relaxed text-gray-500 sm:text-lg">{micromobility.description}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <Link to={`/products/${micromobility.slug}`} className="inline-flex h-12 flex-shrink-0 items-center gap-2 rounded-full bg-[#FEC001] px-6 text-sm font-bold text-black">
            Explore {micromobility.tag}<ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </div>
      <ul className="mt-10 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {micromobility.cities.map((c, i) => (
          <li key={c.slug}>
            <Reveal delay={i * 0.08}>
              <Link to={`/partners/${c.slug}`} className="group block rounded-2xl">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl">
                  <SiteImage src={c.image} alt="" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <p className="mt-3 flex items-center justify-between gap-3 text-lg font-bold text-gray-900 dark:text-white">
                  {c.city}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </p>
                <p className="text-sm text-gray-500">{c.meta}</p>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ── 6. The enquiry: what happens next, and the form ─────────────────────────────────────────── */

const NEXT_STEPS = [
  'Tell us about your community, your riders and your transit network.',
  'Our team gets back to you to learn about your goals.',
  'Together, we explore how RideGuide fits your riders’ journeys.',
];

const Contact = ({ contactRef }: { contactRef: (el: HTMLElement | null) => void }) => (
  <section
    ref={contactRef}
    id="contact"
    className="relative overflow-hidden pb-16 pt-28 sm:py-24"
    style={{ background: `radial-gradient(ellipse 70% 60% at 90% 0%, ${BLUE}40, transparent 60%), linear-gradient(160deg, ${INK} 0%, #07182b 55%, #050f1c 100%)` }}
  >
    <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:px-8">
      <Reveal>
        <p className="mb-3 text-sm font-bold" style={{ color: SKY }}>Partner with SCOOTY</p>
        <h2 className="font-display font-bold tracking-tight text-white">Bring RideGuide to your riders.</h2>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-white/70 sm:text-lg">
          For transit agencies, cities, campuses and businesses ready to connect walking, shared mobility and regional transit into one journey.
        </p>
        <ol className="mt-8 max-w-lg space-y-4">
          {NEXT_STEPS.map((step, i) => (
            <li key={step} className="flex gap-4">
              <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full border text-sm font-bold" style={{ borderColor: `${SKY}66`, color: SKY }}>{i + 1}</span>
              <p className="pt-1 text-[15px] leading-relaxed text-white/80">{step}</p>
            </li>
          ))}
        </ol>
      </Reveal>
      <Reveal delay={0.1}>
        <RideGuideContactForm />
      </Reveal>
    </div>
  </section>
);

/* ── The page ───────────────────────────────────────────────────────────────────────────────── */

/** "Talk to our team", kept in reach once the hero has gone, and out of the way at the form itself. */
const Dock = ({ show, onTalk }: { show: boolean; onTalk: () => void }) => (
  <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center sm:bottom-6 sm:left-auto sm:right-6">
  <AnimatePresence>
    {show && (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.3, ease: EASE }}
        className="pointer-events-auto"
      >
        <button
          type="button"
          onClick={onTalk}
          className="group inline-flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full border border-white/20 pl-2 pr-5 text-sm font-bold text-white"
          style={{ background: CTA }}
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15"><MessageCircle className="h-4 w-4" /></span>
          Talk to our team
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </motion.div>
    )}
  </AnimatePresence>
  </div>
);

export function RideGuidePage() {
  const storyEl = useRef<HTMLElement | null>(null);
  const contactEl = useRef<HTMLElement | null>(null);
  const [heroInViewRef, heroInView] = useInView({ initialInView: true, threshold: 0.2 });
  const [contactInViewRef, contactInView] = useInView({ threshold: 0.1 });
  const [storyInViewRef, storyInView] = useInView({ threshold: 0.25 });

  const storyRef = useCallback((el: HTMLElement | null) => {
    storyEl.current = el;
    storyInViewRef(el);
  }, [storyInViewRef]);
  const contactRef = useCallback((el: HTMLElement | null) => {
    contactEl.current = el;
    contactInViewRef(el);
  }, [contactInViewRef]);

  const toContact = () => glideToElement(contactEl.current);
  const toStory = () => glideToElement(storyEl.current);

  return (
    <div>
      <RideGuideHero
        heroRef={heroInViewRef}
        headline={rideGuide.headline}
        description={rideGuide.description}
        tagline={rideGuide.tagline}
        trust={<>From the team behind SCOOTY in {micromobility.cities.map((c) => c.city).join(', ').replace(/, ([^,]*)$/, ' and $1')}.</>}
        onTalk={toContact}
        onDemo={toStory}
      />
      <Guidance />
      <Story storyRef={storyRef} />
      <Capabilities />
      <FirstKilometre />
      <Contact contactRef={contactRef} />
      {/* Out of the way where it would cover the story on a phone, and at the form, which has its own button. */}
      <Dock show={!heroInView && !storyInView && !contactInView} onTalk={toContact} />
    </div>
  );
}
