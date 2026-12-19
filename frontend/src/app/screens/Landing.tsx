import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  Target,
  Zap,
  Sparkles,
  TrendingUp,
  Sun,
  Moon,
  LogIn,
  Check,
  Send,
  FileText,
  CalendarCheck,
  Coins,
  Star,
  MessageCircle,
} from 'lucide-react';
import FinPathLogo from '@/app/components/FinPathLogo';
import { useCountUp, useInView } from './landing/hooks';
import { FeatGoals, FeatDebt, FeatPenny, FeatScenarios } from './landing/feature-demos';

interface LandingProps {
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
}

type PennyMsg = { role: 'user' | 'penny'; text: string };

const ALLOCATION = [
  { label: 'House down payment', amount: '₹51,391', pct: 37.2, color: 'var(--teal)' },
  { label: 'Vacation — Japan', amount: '₹23,789', pct: 17.2, color: 'var(--terracotta)' },
  { label: 'Debt payoff', amount: '₹14,500', pct: 10.5, color: 'var(--rose)' },
  { label: 'Emergency fund', amount: '₹3,000', pct: 2.2, color: 'var(--tertiary-accent)' },
  { label: 'Monthly surplus', amount: '₹45,500', pct: 32.9, color: 'var(--accent)' },
];

export default function Landing({ isDark, setIsDark }: LandingProps) {
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement>(null);

  const [scrolled, setScrolled] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  const [pennyMsgs, setPennyMsgs] = useState<PennyMsg[]>([]);
  const [pennyTyping, setPennyTyping] = useState(false);

  const [statsRef, statsInView] = useInView(0.3);
  const [pennyRef, pennyInView] = useInView(0.15);

  const n1 = useCountUp(450, statsInView);
  const n2 = useCountUp(12000, statsInView);

  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    const h = () => setScrolled(el.scrollTop > 40);
    el.addEventListener('scroll', h, { passive: true });
    return () => el.removeEventListener('scroll', h);
  }, []);

  // Penny chat loop
  useEffect(() => {
    if (!pennyInView) return;
    let cancelled = false;
    const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const run = async (): Promise<void> => {
      await delay(600);
      if (cancelled) return;
      setPennyMsgs([{ role: 'user', text: 'When can I afford the Royal Enfield?' }]);
      await delay(700);
      if (cancelled) return;
      setPennyTyping(true);
      await delay(1400);
      if (cancelled) return;
      setPennyTyping(false);
      setPennyMsgs((m) => [
        ...m,
        {
          role: 'penny',
          text: "At ₹8,500/month you'll hit your ₹2L target by July 2027 — 13 months away. A ₹2K top-up gets you there by May 2027. Want me to update the plan?",
        },
      ]);
      await delay(2200);
      if (cancelled) return;
      setPennyMsgs((m) => [...m, { role: 'user', text: 'Yes please — update it!' }]);
      await delay(600);
      if (cancelled) return;
      setPennyTyping(true);
      await delay(1600);
      if (cancelled) return;
      setPennyTyping(false);
      setPennyMsgs((m) => [
        ...m,
        {
          role: 'penny',
          text: "Done! I've bumped your allocation to ₹10,500/month. You'll save ₹4,200 in total. New goal date: May 2027.",
        },
      ]);
      await delay(4000);
      if (cancelled) return;
      setPennyMsgs([]);
      setPennyTyping(false);
      if (!cancelled) run();
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [pennyInView]);

  const FEATURES = [
    {
      Icon: Target,
      title: 'Goal-first planning',
      desc: 'Set any goal with a target amount and timeline. FinPath auto-allocates your surplus across goals every month — adjusting as your finances change.',
      Visual: FeatGoals,
    },
    {
      Icon: Zap,
      title: 'Debt payoff intelligence',
      desc: 'Compare Avalanche vs Snowball strategies side-by-side. See your debt-free date, interest saved, and the exact rupee impact of switching.',
      Visual: FeatDebt,
    },
    {
      Icon: Sparkles,
      title: 'Penny AI companion',
      desc: 'Your personal financial AI reads your full plan. Ask Penny anything — from "what should I pay this month" to "can I afford a vacation next year."',
      Visual: FeatPenny,
    },
    {
      Icon: TrendingUp,
      title: 'What-if scenarios',
      desc: 'Model any life change — 30% raise, buying a home, starting a family — and see the impact on every goal and your emergency buffer before you commit.',
      Visual: FeatScenarios,
    },
  ];

  const TESTIMONIALS = [
    {
      initials: 'AK',
      quote:
        "I've run P&Ls at Fortune 500 companies for 20 years. FinPath is the first tool that brings that rigour to personal finances. The scenario engine alone is worth it.",
      name: 'Ananya Krishnan',
      role: 'CFO, Bangalore-based SaaS',
    },
    {
      initials: 'RV',
      quote:
        'My CA told me I was saving too little. I set a target in FinPath and within 3 months went from 12% to 26% savings rate. The auto-allocation removed all mental load.',
      name: 'Rahul Venkatesh',
      role: 'VP Product, Mumbai',
    },
    {
      initials: 'PS',
      quote:
        'Debt payoff felt like guesswork until FinPath showed Avalanche vs Snowball side by side. I chose Avalanche and will save ₹1.8L in interest.',
      name: 'Priya Sharma',
      role: 'Engineering Lead, Delhi',
    },
  ];

  const FeatVisual = FEATURES[activeFeature].Visual;

  const scrollTo = (id: string) => {
    pageRef.current?.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const sectionHead =
    'font-display text-[clamp(30px,3.6vw,46px)] font-medium tracking-[-0.015em] leading-[1.08] text-foreground';
  const muted = 'text-secondary';

  return (
    <div
      ref={pageRef}
      className="h-screen w-full overflow-x-hidden overflow-y-auto scroll-smooth bg-background text-foreground"
      style={{ fontFamily: 'var(--font-body)' }}
    >
      {/* Navigation */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 h-[68px] transition-colors"
        style={{
          background: scrolled ? 'var(--card)' : 'transparent',
          borderBottom: `1px solid ${scrolled ? 'var(--border)' : 'transparent'}`,
        }}
      >
        <FinPathLogo size={28} showWordmark wordmarkSize="19px" wordmarkGap={9} />

        <div className="hidden md:flex items-center gap-8">
          {[
            ['Features', '#features'],
            ['How it works', '#how'],
            ['Testimonials', '#testimonials'],
          ].map(([label, href]) => (
            <a
              key={label}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(href);
              }}
              className="text-sm font-medium text-secondary hover:text-foreground transition-colors"
              style={{ textDecoration: 'none' }}
            >
              {label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/auth')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 text-sm font-medium text-secondary hover:text-foreground transition-colors"
            style={{ borderRadius: 8 }}
          >
            <LogIn size={15} strokeWidth={1.7} /> Sign in
          </button>
          <button onClick={() => navigate('/auth')} className="btn-primary h-9 px-4 text-[13px]">
            Get started
          </button>
          <button
            onClick={() => setIsDark(!isDark)}
            aria-label="Toggle theme"
            className="w-9 h-9 flex items-center justify-center border border-border text-secondary hover:text-foreground"
            style={{ borderRadius: 8, background: 'transparent' }}
          >
            {isDark ? <Sun size={15} strokeWidth={1.6} /> : <Moon size={15} strokeWidth={1.6} />}
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex items-center px-6 md:px-12 pt-[120px] pb-16 md:min-h-[100vh]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-16 items-center w-full max-w-[1240px] mx-auto">
          <div className="text-center lg:text-left">
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-foreground"
              style={{
                fontSize: 'clamp(46px, 6vw, 82px)',
                fontWeight: 500,
                letterSpacing: '-0.022em',
                lineHeight: 0.98,
                marginBottom: 26,
              }}
            >
              Every rupee has a destination.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
              className="text-secondary mx-auto lg:mx-0"
              style={{ fontSize: 18, lineHeight: 1.65, marginBottom: 34, maxWidth: 460 }}
            >
              FinPath maps your income to every goal, debt, and reserve automatically. No
              spreadsheets. No guesswork.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.22 }}
              className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 mb-9"
            >
              <button onClick={() => navigate('/auth')} className="btn-primary h-12 px-7 text-base">
                Start My Journey
              </button>
              <button
                onClick={() => navigate('/?demo=1')}
                className="inline-flex items-center justify-center h-12 px-7 text-base font-medium text-foreground border border-border hover:border-[var(--accent-border-subtle)] transition-colors"
                style={{ borderRadius: 10, background: 'transparent' }}
              >
                View demo
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="flex items-center justify-center lg:justify-start gap-3"
            >
              <div className="flex">
                {['AK', 'RV', 'PS', 'MG', 'SN'].map((i, idx) => (
                  <div
                    key={i}
                    className="flex items-center justify-center bg-card border border-border text-[9px] font-semibold text-secondary"
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      marginLeft: idx ? -7 : 0,
                    }}
                  >
                    {i}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={11} fill="var(--amber)" color="var(--amber)" />
                  ))}
                </div>
                <p className="text-xs text-secondary">
                  Trusted by <strong className="text-foreground font-semibold">12,000+</strong>{' '}
                  Indian professionals
                </p>
              </div>
            </motion.div>
          </div>

          {/* Allocation statement */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
            className="w-full justify-self-center lg:justify-self-end"
            style={{ maxWidth: 520 }}
          >
            <div
              className="bg-card border border-border overflow-hidden"
              style={{ borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)' }}
            >
              <div className="flex items-baseline justify-between px-6 pt-5 pb-3">
                <span className="text-sm font-medium text-secondary">December allocation</span>
                <span className="text-xs text-tertiary">Auto-balanced</span>
              </div>
              <div className="px-6 pb-5">
                <p className="text-xs text-tertiary mb-1">Monthly income</p>
                <p
                  className="font-display text-foreground slashed-zero"
                  style={{ fontSize: 46, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1 }}
                >
                  ₹1,38,180
                </p>
              </div>

              <div className="px-6 pb-5">
                <div
                  className="flex w-full overflow-hidden"
                  style={{ height: 10, borderRadius: 4, gap: 2 }}
                >
                  {ALLOCATION.map((a) => (
                    <div
                      key={a.label}
                      style={{ width: `${a.pct}%`, background: a.color, borderRadius: 2 }}
                    />
                  ))}
                </div>
              </div>

              <div className="border-t border-border">
                {ALLOCATION.map((a) => (
                  <div
                    key={a.label}
                    className="flex items-center justify-between px-6 py-3 border-b border-border last:border-b-0"
                  >
                    <span className="flex items-center gap-2.5 text-sm text-secondary">
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: a.color }} />
                      {a.label}
                    </span>
                    <span
                      className="text-sm text-foreground slashed-zero"
                      style={{ fontWeight: 600 }}
                    >
                      {a.amount}
                      <span className="text-tertiary font-normal" style={{ fontWeight: 400 }}>
                        {' '}
                        /mo
                      </span>
                    </span>
                  </div>
                ))}
              </div>

              <div
                className="px-6 py-4 text-xs text-tertiary"
                style={{ background: 'var(--surface-tint)' }}
              >
                Every goal is on track. Emergency reserve covers 4.2 months.
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <div
        ref={statsRef}
        className="border-y border-border px-6 md:px-12 py-8"
        style={{ background: 'var(--surface-tint)' }}
      >
        <div className="max-w-[1240px] mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8">
          {[
            { Icon: Coins, val: `₹${n1}Cr`, label: 'tracked across goals' },
            { Icon: Target, val: `${n2.toLocaleString('en-IN')}+`, label: 'active users' },
            { Icon: Star, val: '4.9', label: 'average rating' },
          ].map((s) => (
            <div key={s.label} className="flex items-baseline gap-3">
              <s.Icon
                size={18}
                strokeWidth={1.6}
                className="text-secondary shrink-0 translate-y-0.5"
              />
              <p
                className="font-display text-foreground slashed-zero"
                style={{ fontSize: 34, fontWeight: 500, letterSpacing: '-0.02em' }}
              >
                {s.val}
              </p>
              <p className="text-sm text-tertiary">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section id="features" className="px-6 md:px-12 py-20 md:py-28">
        <div className="max-w-[1240px] mx-auto">
          <div className="max-w-[620px] mb-12">
            <h2 className={sectionHead}>Your CFO, in your pocket</h2>
            <p className={`mt-4 text-[17px] leading-relaxed ${muted}`}>
              The financial clarity of a corporate treasury desk, built for Indian professionals.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-6 items-start">
            <div className="flex flex-col gap-2">
              {FEATURES.map((f, i) => {
                const active = activeFeature === i;
                return (
                  <button
                    key={f.title}
                    onClick={() => setActiveFeature(i)}
                    className="text-left px-4 py-4 transition-colors"
                    style={{
                      borderRadius: 'var(--radius-md)',
                      background: active ? 'var(--accent-subtle)' : 'transparent',
                      border: `1px solid ${active ? 'var(--accent-border-subtle)' : 'var(--border)'}`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex items-center justify-center shrink-0"
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          color: active ? 'var(--accent)' : 'var(--tertiary)',
                          background: 'var(--surface-tint)',
                        }}
                      >
                        <f.Icon size={15} strokeWidth={1.6} />
                      </span>
                      <span
                        className="text-sm"
                        style={{
                          fontWeight: 600,
                          color: active ? 'var(--foreground)' : 'var(--secondary)',
                        }}
                      >
                        {f.title}
                      </span>
                    </div>
                    {active && (
                      <p className="text-[13px] leading-relaxed text-secondary pl-[42px] pt-2">
                        {f.desc}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            <div
              className="bg-card border border-border overflow-hidden"
              style={{ borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-sm)' }}
            >
              <div className="flex items-center justify-between px-5 py-3 border-b border-border">
                <span className="text-xs font-medium text-secondary">
                  {FEATURES[activeFeature].title}
                </span>
                <span className="text-[11px] text-tertiary">Live preview</span>
              </div>
              <FeatVisual />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="px-6 md:px-12 py-20 md:py-28 border-y border-border">
        <div className="max-w-[1240px] mx-auto">
          <div className="max-w-[620px] mb-12">
            <h2 className={sectionHead}>Up and running in 5 minutes</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                Icon: FileText,
                n: '01',
                title: 'Fill in your numbers',
                desc: 'Income, expenses, debts, and savings in under 2 minutes. No bank connections required.',
              },
              {
                Icon: Sparkles,
                n: '02',
                title: 'Penny builds your plan',
                desc: 'Your AI companion allocates your monthly surplus across every goal and debt automatically.',
              },
              {
                Icon: CalendarCheck,
                n: '03',
                title: 'Check in monthly',
                desc: "A simple checklist every month. Mark what you've done, celebrate wins, watch your net worth grow.",
              },
            ].map((s) => (
              <div key={s.n} className="pt-5 border-t border-border">
                <div className="flex items-center justify-between mb-6">
                  <span
                    className="font-display text-tertiary"
                    style={{ fontSize: 30, fontWeight: 400, letterSpacing: '-0.02em' }}
                  >
                    {s.n}
                  </span>
                  <s.Icon size={18} strokeWidth={1.5} className="text-secondary" />
                </div>
                <h3
                  className="font-display text-foreground mb-2"
                  style={{ fontSize: 24, fontWeight: 500, letterSpacing: '-0.01em' }}
                >
                  {s.title}
                </h3>
                <p className="text-sm leading-relaxed text-secondary">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Penny demo */}
      <section className="px-6 md:px-12 py-20 md:py-28">
        <div
          ref={pennyRef}
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center max-w-[1080px] mx-auto"
        >
          <div className="text-center lg:text-left">
            <h2 className={sectionHead}>Your AI financial companion</h2>
            <p className={`mt-4 mb-7 text-base leading-relaxed ${muted}`}>
              Penny knows your full financial picture — income, goals, debts, timeline. Ask her
              anything, any time.
            </p>
            <div className="flex flex-col gap-3">
              {[
                'Reads your full anonymized financial plan',
                'Answers questions in plain language',
                'Proactively flags risks and opportunities',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5">
                  <span
                    className="flex items-center justify-center shrink-0"
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: 'var(--green-subtle)',
                      color: 'var(--green-text)',
                    }}
                  >
                    <Check size={11} strokeWidth={2.5} />
                  </span>
                  <span className="text-sm text-secondary">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="bg-card border border-border overflow-hidden"
            style={{ borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-sm)' }}
          >
            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border">
              <div
                className="flex items-center justify-center text-sm font-semibold"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  color: 'var(--on-accent)',
                }}
              >
                P
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Penny</p>
                <p className="text-[11px] text-tertiary">Online · reading your plan</p>
              </div>
            </div>

            <div className="p-4 flex flex-col gap-2.5 justify-end" style={{ minHeight: 256 }}>
              {pennyMsgs.length === 0 && (
                <p className="text-center text-[13px] text-tertiary py-6">
                  Penny is ready to help...
                </p>
              )}
              {pennyMsgs.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex items-end gap-2 ${
                    m.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {m.role === 'penny' && (
                    <div
                      className="flex items-center justify-center text-[11px] font-semibold shrink-0"
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: 'var(--accent)',
                        color: 'var(--on-accent)',
                      }}
                    >
                      P
                    </div>
                  )}
                  <div
                    className="text-[13px] leading-relaxed"
                    style={{
                      maxWidth: '80%',
                      padding: '10px 14px',
                      borderRadius: m.role === 'user' ? '14px 14px 4px 14px' : '4px 14px 14px 14px',
                      background: m.role === 'user' ? 'var(--accent)' : 'var(--surface-tint)',
                      border: m.role === 'penny' ? '1px solid var(--border)' : 'none',
                      color: m.role === 'user' ? 'var(--on-accent)' : 'var(--secondary)',
                    }}
                  >
                    {m.text}
                  </div>
                </motion.div>
              ))}
              {pennyTyping && (
                <div className="flex gap-2 items-end">
                  <div
                    className="flex items-center justify-center text-[11px] font-semibold shrink-0"
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      background: 'var(--accent)',
                      color: 'var(--on-accent)',
                    }}
                  >
                    P
                  </div>
                  <div
                    className="flex gap-1 items-center px-4 py-3 border border-border"
                    style={{
                      borderRadius: '4px 14px 14px 14px',
                      background: 'var(--surface-tint)',
                    }}
                  >
                    {[0, 1, 2].map((d) => (
                      <motion.div
                        key={d}
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          background: 'var(--secondary)',
                        }}
                        animate={{ y: [0, -4, 0], opacity: [0.35, 1, 0.35] }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          delay: d * 0.18,
                          ease: 'easeInOut',
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div
              className="flex gap-2 p-3 border-t border-border"
              style={{ background: 'var(--surface-tint)' }}
            >
              <div
                className="flex-1 px-3.5 py-2.5 text-[13px] text-tertiary bg-card border border-border"
                style={{ borderRadius: 8 }}
              >
                Ask Penny anything...
              </div>
              <div
                className="flex items-center justify-center shrink-0"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 8,
                  background: 'var(--accent)',
                  color: 'var(--on-accent)',
                }}
              >
                <Send size={15} strokeWidth={1.8} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="px-6 md:px-12 py-20 md:py-28 border-y border-border">
        <div className="max-w-[1240px] mx-auto">
          <div className="max-w-[620px] mb-12">
            <h2 className={sectionHead}>Real results, real people</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((c) => (
              <figure key={c.name} className="flex flex-col pt-6 border-t border-border">
                <MessageCircle size={18} strokeWidth={1.5} className="text-tertiary mb-4" />
                <blockquote
                  className="font-display text-foreground flex-1"
                  style={{
                    fontSize: 19,
                    lineHeight: 1.5,
                    fontWeight: 400,
                    letterSpacing: '-0.005em',
                  }}
                >
                  {c.quote}
                </blockquote>
                <figcaption className="flex items-center gap-3 mt-6">
                  <div
                    className="flex items-center justify-center text-xs font-semibold text-secondary border border-border"
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      background: 'var(--surface-tint)',
                    }}
                  >
                    {c.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{c.name}</p>
                    <p className="text-xs text-tertiary">{c.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 md:px-12 py-24 md:py-32 text-center">
        <div className="max-w-[680px] mx-auto">
          <h2
            className="font-display text-foreground"
            style={{
              fontSize: 'clamp(34px, 4.4vw, 60px)',
              fontWeight: 500,
              letterSpacing: '-0.022em',
              lineHeight: 1.02,
              marginBottom: 18,
            }}
          >
            Where does your next rupee go?
          </h2>
          <p className="text-[17px] leading-relaxed text-secondary mb-9">
            Join thousands of Indian professionals who&apos;ve stopped guessing and started knowing.
          </p>
          <button onClick={() => navigate('/auth')} className="btn-primary h-12 px-8 text-base">
            Start My Free Journey
          </button>
          <p className="text-xs text-tertiary mt-4">
            Free forever · No bank connections required · 2-min setup
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="flex items-center justify-between flex-wrap gap-3 px-6 md:px-12 py-7 border-t border-border">
        <div className="flex items-center gap-2">
          <FinPathLogo size={22} showWordmark wordmarkSize="14px" wordmarkGap={8} />
        </div>
        <p className="text-xs text-tertiary">
          © {new Date().getFullYear()} FinPath. Built for Indian professionals.
        </p>
      </footer>
    </div>
  );
}
