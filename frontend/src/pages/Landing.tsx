import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Menu,
  Mic,
  Shield,
  Stethoscope,
  MessageCircle,
  ChevronDown,
  Plus,
} from 'lucide-react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useScroll,
  type MotionValue,
} from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { LanguageToggle } from '../components/ui/LanguageToggle';
import { useTranslation } from '../hooks/useTranslation';

/* ------------------------------------------------------------------ */
/*  Brand logo (inline SVG, exact path from the reference design)      */
/* ------------------------------------------------------------------ */
function Logo({ size = 18, fill = 'rgb(84, 84, 84)' }: { size?: number; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" aria-hidden="true">
      <path
        fill={fill}
        d="M 160 88 L 194 34 L 216 0 L 256 0 L 256 40 L 221.5 93.5 L 200 128 L 256 128 L 256 256 L 96 256 L 96 168 L 64.246 220 L 40 256 L 0 256 L 0 216 L 34 162 L 56 128 L 0 128 L 0 0 L 160 0 Z"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Image with graceful gradient fallback (no broken-image icons)      */
/* ------------------------------------------------------------------ */
function Img({
  src,
  alt,
  className = '',
  fallback = 'bg-gradient-to-br from-blue-100 via-[#EDEDED] to-blue-200',
}: {
  src: string;
  alt: string;
  className?: string;
  fallback?: string;
}) {
  const [errored, setErrored] = useState(false);
  if (errored) return <div className={`${className} ${fallback}`} role="img" aria-label={alt} />;
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  3D tilt-on-hover card                                              */
/* ------------------------------------------------------------------ */
function TiltCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-0.5, 0.5], ['8deg', '-8deg']);
  const rotateY = useTransform(x, [-0.5, 0.5], ['-8deg', '8deg']);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div style={{ perspective: 1000 }}>
      <motion.div
        onMouseMove={handleMove}
        onMouseLeave={reset}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        whileHover={{ y: -6 }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Floating 3D product mockup (the ASHA AI app on a phone)            */
/* ------------------------------------------------------------------ */
function PhoneMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateY: -24 }}
      animate={{ opacity: 1, y: 0, rotateY: -14 }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      style={{ perspective: 1200 }}
      className="relative"
    >
      <motion.div
        animate={{ y: [0, -16, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transform: 'rotateY(-14deg) rotateX(6deg)', transformStyle: 'preserve-3d' }}
        className="relative w-[270px] h-[560px] rounded-[2.75rem] bg-white shadow-[0_40px_90px_-20px_rgba(0,0,0,0.35)] border border-black/5 p-3"
      >
        {/* Screen */}
        <div className="relative w-full h-full rounded-[2.25rem] bg-[#f0f0ee] overflow-hidden flex flex-col">
          {/* Status / brand bar */}
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <div className="flex items-center gap-2">
              <div
                className="flex items-center justify-center rounded-full w-7 h-7"
                style={{ backgroundColor: '#EDEDED' }}
              >
                <Logo size={13} />
              </div>
              <span className="text-[12px] font-semibold text-gray-800">ASHA AI</span>
            </div>
            <span className="text-[10px] font-bold text-blue-500 bg-blue-500/10 rounded-full px-2 py-0.5">
              LIVE
            </span>
          </div>

          {/* Digital health card */}
          <div className="mx-4 rounded-3xl bg-white border border-black/5 p-4 shadow-sm">
            <p className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase">
              Digital Health Card
            </p>
            <p className="text-[15px] font-semibold text-gray-900 mt-1">Radha Devi</p>
            <p className="text-[11px] text-gray-400">Week 24 · Low Risk</p>
            <div className="mt-3 h-1.5 w-full rounded-full bg-[#EDEDED] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-blue-500"
                initial={{ width: '0%' }}
                animate={{ width: '66%' }}
                transition={{ duration: 1.4, delay: 1, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Voice prompt */}
          <div className="mx-4 mt-3 rounded-3xl bg-white border border-black/5 p-4 shadow-sm">
            <p className="text-[11px] text-gray-400">Asha didi says</p>
            <p className="text-[12px] text-gray-700 leading-snug mt-1">
              “Aaj kaisa mehsoos ho raha hai? Bas boliye.”
            </p>
          </div>

          {/* Mic + animated waveform */}
          <div className="mt-auto pb-8 flex flex-col items-center gap-4">
            <div className="flex items-end gap-1 h-8">
              {[10, 18, 28, 16, 24, 12, 20].map((h, i) => (
                <motion.span
                  key={i}
                  className="w-1.5 rounded-full bg-blue-400"
                  animate={{ height: [h, h * 0.4, h] }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: i * 0.1,
                  }}
                  style={{ height: h }}
                />
              ))}
            </div>
            <div className="relative">
              <motion.span
                className="absolute inset-0 rounded-full bg-blue-500/30"
                animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              />
              <div className="relative w-14 h-14 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Mic size={22} />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared scroll-reveal helpers                                       */
/* ------------------------------------------------------------------ */
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0 },
};

const reveal = {
  initial: 'hidden',
  whileInView: 'show',
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
  variants: fadeUp,
};

/* ================================================================== */
/*  Landing page                                                       */
/* ================================================================== */
export default function Landing() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { scrollYProgress } = useScroll();
  const blobY: MotionValue<number> = useTransform(scrollYProgress, [0, 1], [0, -160]);

  const handleGetStarted = () => navigate('/role-select');

  const navLinks = [
    { label: 'Modules', href: '#modules' },
    { label: 'Stories', href: '#voices' },
    { label: 'FAQ', href: '#faq' },
  ];

  const modules = [
    {
      tag: t('landing.strategy'),
      accent: 'text-emerald-500',
      dot: 'bg-emerald-400',
      title: 'Community Health Momentum',
      desc: 'Voice-first maternal care designed for low-literacy, low-connectivity environments.',
      stat: '100% Offline',
      statLabel: 'Reach',
    },
    {
      tag: t('landing.platform'),
      accent: 'text-sky-500',
      dot: 'bg-sky-400',
      title: 'Long-Term Care Continuum',
      desc: 'End-to-end pregnancy to post-natal health tracking with portable digital records.',
      stat: '9 Months+',
      statLabel: 'Impact',
    },
    {
      tag: t('landing.intelligence'),
      accent: 'text-violet-500',
      dot: 'bg-violet-400',
      title: 'Focused Risk Intelligence',
      desc: 'AI-powered voice analysis to flag high-risk pregnancies early.',
      stat: 'Real-time',
      statLabel: 'Accuracy',
    },
    {
      tag: t('landing.emergency'),
      accent: 'text-amber-500',
      dot: 'bg-amber-400',
      title: 'Red Zone Network',
      desc: 'One-tap SOS alerts ASHA workers, NGOs, and emergency services instantly.',
      stat: 'Instant',
      statLabel: 'Response',
    },
  ];

  const pillars = [
    {
      icon: <Mic size={24} />,
      title: 'Voice-First Technology',
      desc: 'If Radha can speak, she can use ASHA AI. No typing, no reading—just conversation in her local dialect.',
    },
    {
      icon: <Shield size={24} />,
      title: 'Privacy at the Core',
      desc: "With 'Whisper Mode', Radha can ask sensitive questions without fear, knowing her data stays on her device.",
    },
    {
      icon: <Stethoscope size={24} />,
      title: 'Supercharging ASHA Workers',
      desc: "We don't replace ASHA workers; we give them a digital assistant to prioritize high-risk patients like Radha.",
    },
  ];

  const voices = [
    {
      quote:
        '"ASHA told me my dizziness was due to Anemia. I started eating spinach and jaggery as suggested."',
      name: 'Sunita Devi',
      place: 'Bihar',
      initial: 'S',
    },
    {
      quote:
        '"I was scared about my pregnancy dates. ASHA helped me track everything without a calendar."',
      name: 'Priya Singh',
      place: 'Uttar Pradesh',
      initial: 'P',
    },
  ];

  const faqs = [
    {
      question: 'How do you handle different dialects?',
      answer:
        'ASHA AI uses advanced multilingual models trained specifically on rural Indian dialects (Bhojpuri, Maithili, etc.) to ensure accurate voice recognition regardless of accent.',
    },
    {
      question: 'Is this replacing doctors?',
      answer:
        'No. ASHA AI is a triage and support tool. It empowers ASHA workers to identify risks early and refer patients to doctors when medical intervention is needed.',
    },
    {
      question: 'What is the funding used for?',
      answer:
        'Funding goes directly towards server costs for AI processing, expanding our dialect database, and providing low-cost hardware to ASHA workers in remote villages.',
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f0f0ee] text-gray-900 selection:bg-blue-500 selection:text-white">
      {/* ============================================================ */}
      {/*  HERO — fullscreen video background + bottom-left content     */}
      {/* ============================================================ */}
      <section className="relative min-h-screen overflow-hidden">
        {/* Background video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_215831_c6a8989c-d716-4d8d-8745-e972a2eec711.mp4"
            type="video/mp4"
          />
        </video>
        {/* Legibility scrim — keeps the reference's dark text readable */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#f0f0ee] via-[#f0f0ee]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#f0f0ee]/80 via-transparent to-transparent" />

        {/* Navbar — pill style */}
        <nav className="absolute top-0 inset-x-0 z-20 flex items-center justify-between pt-4 sm:pt-6 px-4 sm:px-8 gap-2 sm:gap-3">
          {/* Left: logo + brand */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="flex items-center justify-center rounded-full w-10 h-10 sm:w-11 sm:h-11 shrink-0"
              style={{ backgroundColor: '#EDEDED' }}
            >
              <Logo />
            </div>
            <div
              className="hidden sm:flex items-center gap-2 rounded-xl px-4 py-2.5 sm:py-3"
              style={{ backgroundColor: '#EDEDED' }}
            >
              <span className="text-[13px] sm:text-[14px] font-semibold text-gray-800 tracking-tight">
                ASHA AI
              </span>
              <span className="text-[10px] font-bold text-blue-500 bg-blue-500/10 rounded-full px-2 py-0.5">
                BETA
              </span>
            </div>
          </div>

          {/* Center: nav links */}
          <div
            className="hidden md:flex items-center gap-4 sm:gap-10 rounded-xl px-4 sm:px-8 py-2.5 sm:py-3"
            style={{ backgroundColor: '#EDEDED' }}
          >
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-[12px] sm:text-[14px] font-medium text-gray-700 hover:text-gray-900 transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right: actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="hidden sm:flex items-center gap-2 rounded-xl px-3 py-1.5"
              style={{ backgroundColor: '#EDEDED' }}
            >
              <LanguageToggle />
              <button
                onClick={() => navigate('/login')}
                className="text-[12px] sm:text-[14px] font-medium text-gray-700 hover:text-gray-900 transition-colors duration-200 px-1"
              >
                {t('landing.login')}
              </button>
            </div>
            <button
              onClick={handleGetStarted}
              className="text-[12px] sm:text-[14px] font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-xl px-4 sm:px-5 py-2.5 sm:py-3 transition-colors duration-200"
            >
              {t('landing.get_started')}
            </button>
            <button className="md:hidden flex items-center justify-center rounded-full w-10 h-10 shrink-0" style={{ backgroundColor: '#EDEDED' }}>
              <Menu size={18} className="text-gray-700" />
            </button>
          </div>
        </nav>

        {/* Floating product mockup */}
        <div className="hidden lg:block absolute right-16 xl:right-28 top-1/2 -translate-y-1/2 z-10">
          <PhoneMockup />
        </div>

        {/* Hero content — bottom-left aligned */}
        <div className="relative z-10 flex flex-col min-h-screen">
          <div className="flex-1 flex items-end pb-10 sm:pb-16 lg:pb-20 px-6 sm:px-12 md:px-20 lg:px-28">
            <motion.div
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.12 } } }}
              className="max-w-md"
            >
              {/* Badge */}
              <motion.a
                variants={fadeUp}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                href="#about"
                className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-blue-500 hover:text-blue-600 transition-colors mb-3 group"
              >
                Enter ASHA AI
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                  →
                </span>
              </motion.a>

              {/* Headline */}
              <motion.h1
                variants={fadeUp}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="text-[1.75rem] sm:text-[2.25rem] lg:text-[2.75rem] leading-[1.12] font-semibold text-gray-900 tracking-tight mb-3"
              >
                {t('landing.hero_title')}{' '}
                <span className="text-blue-500">{t('landing.hero_subtitle')}</span>
              </motion.h1>

              {/* Subtext */}
              <motion.p
                variants={fadeUp}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="text-[13px] sm:text-[15px] text-gray-500 font-normal mb-5 max-w-sm"
              >
                {t('landing.hero_desc')}
              </motion.p>

              {/* CTAs */}
              <motion.div
                variants={fadeUp}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-3"
              >
                <button className="inline-flex items-center gap-2 text-[13px] font-medium text-white bg-blue-500 border border-blue-500 rounded-full px-5 py-2.5 hover:bg-blue-600 hover:border-blue-600 transition-all duration-200 group">
                  {t('landing.partner_btn')}
                  <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                    →
                  </span>
                </button>
                <button
                  onClick={handleGetStarted}
                  className="inline-flex items-center gap-2 text-[13px] font-medium text-blue-500 border border-blue-400 rounded-full px-5 py-2.5 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all duration-200 group"
                >
                  <Mic size={14} />
                  {t('landing.ai_btn')}
                  <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                    →
                  </span>
                </button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  Decorative parallax blobs                                    */}
      {/* ============================================================ */}
      <motion.div
        style={{ y: blobY }}
        className="pointer-events-none absolute top-[120vh] -left-24 w-72 h-72 rounded-full bg-blue-300/20 blur-3xl"
      />
      <motion.div
        style={{ y: blobY }}
        className="pointer-events-none absolute top-[180vh] -right-24 w-80 h-80 rounded-full bg-violet-300/20 blur-3xl"
      />

      {/* ============================================================ */}
      {/*  Body sections                                                */}
      {/* ============================================================ */}
      <main className="relative z-10 max-w-[1280px] mx-auto px-6 sm:px-12 lg:px-20 py-24 sm:py-32 space-y-28 sm:space-y-36">
        {/* ---------------- Core Modules ---------------- */}
        <section id="modules">
          <motion.div {...reveal} className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[11.5px] font-medium text-blue-500 mb-2">Core Modules</p>
              <h2 className="text-[1.75rem] sm:text-[2.25rem] leading-tight font-semibold tracking-tight text-gray-900">
                {t('landing.modules')}
              </h2>
            </div>
            <button className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-medium text-blue-500 hover:text-blue-600 transition-colors group">
              {t('common.view_all')}
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                →
              </span>
            </button>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {modules.map((m, i) => (
              <motion.div
                key={m.title}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                variants={fadeUp}
              >
                <TiltCard className="bg-white rounded-3xl border border-black/5 p-7 h-[360px] flex flex-col justify-between shadow-sm hover:shadow-xl transition-shadow duration-300 group cursor-pointer">
                  <div style={{ transform: 'translateZ(40px)' }}>
                    <div className="flex items-center gap-2 mb-5">
                      <span className={`w-2 h-2 rounded-full ${m.dot}`} />
                      <p className={`text-[11px] font-semibold tracking-widest uppercase ${m.accent}`}>
                        {m.tag}
                      </p>
                    </div>
                    <h3 className="text-[1.25rem] font-semibold leading-snug tracking-tight text-gray-900 mb-3">
                      {m.title}
                    </h3>
                    <p className="text-[13px] text-gray-500 leading-relaxed">{m.desc}</p>
                  </div>
                  <div
                    className="flex items-end justify-between border-t border-black/5 pt-5"
                    style={{ transform: 'translateZ(30px)' }}
                  >
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                        {m.statLabel}
                      </p>
                      <p className="text-[1.1rem] font-semibold text-gray-900">{m.stat}</p>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-blue-500 text-white flex items-center justify-center group-hover:rotate-45 transition-transform duration-300">
                      <ArrowUpRight size={18} />
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ---------------- Humanize / Pillars ---------------- */}
        <section id="about">
          <motion.div {...reveal} className="max-w-3xl mb-12">
            <p className="text-[11.5px] font-medium text-blue-500 mb-3">Enter ASHA AI</p>
            <h2 className="text-[1.75rem] sm:text-[2.5rem] leading-[1.15] font-semibold tracking-tight text-gray-900">
              {t('landing.humanize')}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Image panel spanning two rows on large screens */}
            <motion.div {...reveal} className="lg:row-span-1 lg:col-span-1">
              <div className="relative h-full min-h-[260px] rounded-3xl overflow-hidden border border-black/5 shadow-sm group">
                <Img
                  src="https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=80"
                  alt="Mother and child in rural India"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <p className="text-white text-[15px] font-medium leading-snug">
                    Reaching the last mile, one voice at a time.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Pillar cards */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {pillars.map((p, i) => (
                <motion.div
                  key={p.title}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className={`bg-white rounded-3xl border border-black/5 p-7 shadow-sm hover:shadow-lg transition-shadow duration-300 ${
                    i === 2 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-500 mb-5">
                    {p.icon}
                  </div>
                  <h3 className="text-[1.15rem] font-semibold tracking-tight text-gray-900 mb-2">
                    {p.title}
                  </h3>
                  <p className="text-[13px] text-gray-500 leading-relaxed">{p.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Voices ---------------- */}
        <section id="voices">
          <motion.div {...reveal} className="max-w-2xl mb-12">
            <p className="text-[11.5px] font-medium text-blue-500 mb-3">Voices from the Field</p>
            <h2 className="text-[1.75rem] sm:text-[2.25rem] leading-tight font-semibold tracking-tight text-gray-900">
              Real stories from women who use ASHA AI.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {voices.map((v, i) => (
              <motion.div
                key={v.name}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className="bg-white rounded-3xl border border-black/5 p-9 shadow-sm hover:shadow-lg transition-shadow duration-300"
              >
                <MessageCircle size={32} className="text-blue-400 fill-current mb-6" />
                <p className="text-[1.05rem] text-gray-700 leading-relaxed mb-8">{v.quote}</p>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 font-semibold">
                    {v.initial}
                  </div>
                  <div>
                    <h4 className="text-[14px] font-semibold text-gray-900">{v.name}</h4>
                    <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400">
                      {v.place}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ---------------- FAQ ---------------- */}
        <section id="faq" className="max-w-3xl mx-auto w-full">
          <motion.div {...reveal} className="text-center mb-12">
            <p className="text-[11.5px] font-medium text-blue-500 mb-3">FAQ</p>
            <h2 className="text-[1.75rem] sm:text-[2.25rem] leading-tight font-semibold tracking-tight text-gray-900">
              Questions, answered.
            </h2>
          </motion.div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const open = openFaq === index;
              return (
                <motion.div
                  key={index}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: index * 0.06 }}
                  variants={fadeUp}
                  className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(open ? null : index)}
                    className="w-full flex items-center justify-between gap-4 p-6 text-left"
                  >
                    <span className="text-[15px] font-semibold text-gray-900">{faq.question}</span>
                    <span
                      className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                        open ? 'bg-blue-500 text-white rotate-45' : 'bg-[#EDEDED] text-gray-600'
                      }`}
                    >
                      {open ? <Plus size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-6 text-[13.5px] text-gray-500 leading-relaxed">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ---------------- CTA banner ---------------- */}
        <motion.section {...reveal} className="relative">
          <div className="relative overflow-hidden rounded-3xl bg-gray-900 px-8 sm:px-16 py-16 sm:py-20 text-center">
            <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-blue-500/30 blur-3xl" />
            <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-violet-500/20 blur-3xl" />
            <div className="relative">
              <div
                className="inline-flex items-center justify-center rounded-full w-12 h-12 mx-auto mb-6"
                style={{ backgroundColor: '#EDEDED' }}
              >
                <Logo size={20} />
              </div>
              <h2 className="text-[1.75rem] sm:text-[2.5rem] leading-[1.15] font-semibold tracking-tight text-white mb-4 max-w-2xl mx-auto">
                {t('landing.hero_title')}{' '}
                <span className="text-blue-400">{t('landing.hero_subtitle')}</span>
              </h2>
              <p className="text-[14px] text-gray-300 mb-8 max-w-md mx-auto">
                {t('landing.hero_desc')}
              </p>
              <button
                onClick={handleGetStarted}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-gray-900 bg-white rounded-full px-6 py-3 hover:bg-blue-500 hover:text-white transition-all duration-200 group"
              >
                {t('landing.get_started')}
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                  →
                </span>
              </button>
            </div>
          </div>
        </motion.section>
      </main>

      {/* ============================================================ */}
      {/*  Footer                                                       */}
      {/* ============================================================ */}
      <footer className="relative z-10 border-t border-black/10">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-12 lg:px-20 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center rounded-full w-10 h-10"
              style={{ backgroundColor: '#EDEDED' }}
            >
              <Logo />
            </div>
            <span className="text-[14px] font-semibold text-gray-800">ASHA AI</span>
          </div>
          <div className="flex items-center gap-5 text-[13px] font-medium text-gray-500">
            <a href="#" className="hover:text-gray-900 transition-colors duration-200">
              Terms Policy
            </a>
            <span className="w-1 h-1 rounded-full bg-gray-300" />
            <a href="#" className="hover:text-gray-900 transition-colors duration-200">
              Customer Story
            </a>
            <span className="w-1 h-1 rounded-full bg-gray-300" />
            <a href="#" className="hover:text-gray-900 transition-colors duration-200">
              Government Partners
            </a>
          </div>
          <button className="w-11 h-11 rounded-full border border-black/10 flex items-center justify-center text-gray-700 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all duration-200">
            <ArrowRight size={18} />
          </button>
        </div>
      </footer>
    </div>
  );
}
