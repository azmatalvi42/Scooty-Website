import { useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { ArrowRight, Check, Footprints, LifeBuoy, MessageCircle, Radio, Route, Train } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { products } from '../data/products';
import { RideGuideDemo, ScooterIcon } from '../components/tech/RideGuideDemo';
import { PROMPTS } from '../components/tech/rideGuidePrompts';
import { RideGuideContactForm } from '../components/rideguide/RideGuideContactForm';
import { RideGuideHero } from '../components/rideguide/RideGuideHero';
import { SiteImage } from '../components/ui/SiteImage';
import { glideToElement } from '../hooks/usePageGlide';

/*
 * SCOOTY AI RideGuide's own page, built to turn interest into a conversation: the app's own screens,
 * then the product working on a phone, how a trip goes, what it does, the team's real cities, and the enquiry form.
 * Every claim comes from the site's existing RideGuide copy (data/products.ts, the Technology page) and
 * the demo's own sample prompts; nothing here is new fact.
 */

const rideGuide = products.find((p) => p.slug === 'ai-rideguide')!;
const micromobility = products.find((p) => p.slug === 'micromobility')!;
const prompt = (id: string) => PROMPTS.find((p) => p.id === id)!;

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const BLUE = '#3b82f6'; // the RideGuide logo's blue
const SKY = '#5aa9ff';
const CTA = '#1d5fd1'; // RideGuide blue dark enough for white text
const INK = '#0a2540'; // the logo's navy
const NIGHT = '#0b1016'; // the demo phone's screen

const FEATURE_ICONS: Record<string, LucideIcon> = { 'Ask naturally': MessageCircle, 'Stay informed': Radio, 'Connect the journey': Route };

/** The questions a rider might ask at each step: the demo's own prompts. */
const STEP_PROMPTS = ['fastest', 'updates', 'leave'];

const Reveal = ({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) => {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.15 });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 18 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay, ease: EASE }} className={className}>
      {children}
    </motion.div>
  );
};

const PrimaryCta = ({ onClick, children, className = '' }: { onClick: () => void; children: ReactNode; className?: string }) => (
  <button
    type="button"
    onClick={onClick}
    className={`group inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-bold text-white transition-[filter] hover:brightness-110 sm:text-[15px] ${className}`}
    style={{ background: CTA }}
  >
    {children}
    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
  </button>
);

/** A rider's question, drawn as in the demo's chat. */
const AskBubble = ({ children }: { children: ReactNode }) => (
  <span className="inline-block rounded-[18px] rounded-br-md bg-[#FEC001] px-3.5 py-2 text-[13px] font-semibold leading-snug text-black">{children}</span>
);

/* ── 2. The demo: RideGuide working on a rider's phone ──────────────────────────────────────── */

const Demo = ({ demoRef, onTalk }: { demoRef: (el: HTMLElement | null) => void; onTalk: () => void }) => (
  <section ref={demoRef} id="demo" className="relative overflow-hidden pb-16 pt-28 sm:py-20" style={{ background: NIGHT }}>
    <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(ellipse 60% 50% at 80% 45%, ${BLUE}22, transparent 70%)` }} />
    <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
      <Reveal>
        <p className="mb-3 text-sm font-bold" style={{ color: SKY }}>{rideGuide.tagline}</p>
        <h2 className="font-display font-bold tracking-tight text-white">{rideGuide.sectionTitle}</h2>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">{rideGuide.introduction}</p>
        <ul className="mt-8 max-w-xl">
          {rideGuide.features.map((feature) => {
            const Icon = FEATURE_ICONS[feature.title] ?? Route;
            return (
              <li key={feature.title} className="flex gap-4 border-t border-white/15 py-4">
                <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full" style={{ background: `${BLUE}26` }}>
                  <Icon className="h-5 w-5" style={{ color: SKY }} />
                </span>
                <div>
                  <p className="font-semibold text-white">{feature.title}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-white/65">{feature.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <PrimaryCta onClick={onTalk} className="mt-4">Bring RideGuide to your riders</PrimaryCta>
      </Reveal>
      <RideGuideDemo />
    </div>
  </section>
);

/* ── 3. How a trip goes: Plan. Connect. Go. ──────────────────────────────────────────────────── */

const Steps = () => {
  const [lineRef, lineInView] = useInView({ triggerOnce: true, threshold: 0.4 });
  return (
    <section className="pb-16 pt-28 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <p className="mb-3 text-sm font-bold" style={{ color: CTA }}>How it works</p>
          <h2 className="font-display font-bold tracking-tight text-gray-900 dark:text-white">{rideGuide.workflowTitle}</h2>
          <p className="mt-5 text-base leading-relaxed text-gray-500 sm:text-lg">{rideGuide.features.find((f) => f.title === 'Connect the journey')?.text}</p>
        </Reveal>

        <ol ref={lineRef} className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {/* The route runs on from step to step, as the trip does. */}
          <motion.span
            aria-hidden
            className="absolute left-6 top-[22px] hidden h-1 rounded-full md:block"
            style={{ right: 'calc(33.333% - 2.833rem)', background: `linear-gradient(90deg, ${BLUE}, ${SKY})`, transformOrigin: '0% 50%' }}
            initial={{ scaleX: 0 }}
            animate={lineInView ? { scaleX: 1 } : {}}
            transition={{ duration: 1.2, ease: EASE, delay: 0.2 }}
          />
          <span aria-hidden className="absolute bottom-6 left-[22px] top-6 w-1 rounded-full md:hidden" style={{ background: `${BLUE}40` }} />
          {rideGuide.steps.map((step, i) => (
            <li key={step} className="relative pl-16 pt-2.5 md:pl-0 md:pt-0">
              <Reveal delay={0.15 + i * 0.15}>
                <span className="absolute left-0 top-0 grid h-12 w-12 place-items-center rounded-full text-lg font-bold text-white md:relative" style={{ background: CTA }}>
                  {i + 1}
                </span>
                <p className="text-lg font-semibold leading-snug text-gray-900 dark:text-white md:mt-6 md:min-h-[3.25rem]">{step}</p>
                <div className="mt-4">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500">Try asking</p>
                  <AskBubble>{prompt(STEP_PROMPTS[i]).text}</AskBubble>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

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
  const demoEl = useRef<HTMLElement | null>(null);
  const contactEl = useRef<HTMLElement | null>(null);
  const [heroInViewRef, heroInView] = useInView({ initialInView: true, threshold: 0.2 });
  const [contactInViewRef, contactInView] = useInView({ threshold: 0.1 });

  const demoRef = useCallback((el: HTMLElement | null) => { demoEl.current = el; }, []);
  const contactRef = useCallback((el: HTMLElement | null) => {
    contactEl.current = el;
    contactInViewRef(el);
  }, [contactInViewRef]);

  const toContact = () => glideToElement(contactEl.current);
  const toDemo = () => glideToElement(demoEl.current);

  return (
    <div>
      <RideGuideHero
        heroRef={heroInViewRef}
        headline={rideGuide.headline}
        description={rideGuide.description}
        tagline={rideGuide.tagline}
        trust={<>From the team behind SCOOTY in {micromobility.cities.map((c) => c.city).join(', ').replace(/, ([^,]*)$/, ' and $1')}.</>}
        onTalk={toContact}
        onDemo={toDemo}
      />
      <Demo demoRef={demoRef} onTalk={toContact} />
      <Steps />
      <Capabilities />
      <FirstKilometre />
      <Contact contactRef={contactRef} />
      <Dock show={!heroInView && !contactInView} onTalk={toContact} />
    </div>
  );
}
