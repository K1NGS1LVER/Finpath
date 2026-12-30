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
  FileText,
  CalendarCheck,
  Coins,
} from 'lucide-react';
import FinPathLogo from '@/app/components/FinPathLogo';
import { FeatGoals, FeatDebt, FeatPenny, FeatScenarios } from './landing/feature-demos';

interface LandingProps {
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
}

export default function Landing({ isDark, setIsDark }: LandingProps) {
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement>(null);

  const [scrolled, setScrolled] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    const h = () => setScrolled(el.scrollTop > 40);
    el.addEventListener('scroll', h, { passive: true });
    return () => el.removeEventListener('scroll', h);
  }, []);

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
            ['Capabilities', '#features'],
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
                <p className="text-xs text-secondary">
                  Built for Indian professionals — no spreadsheet, no guesswork.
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
              <div className="px-6 pt-6 pb-5">
                <h3 className="text-sm font-medium text-secondary mb-3">What FinPath does</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  Maps your income to every goal, debt, and reserve automatically — then rebalances
                  each month as your numbers change. Everything stays on your device; nothing is
                  sold or shared.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <div
        className="border-y border-border px-6 md:px-12 py-8"
        style={{ background: 'var(--surface-tint)' }}
      >
        <div className="max-w-[1240px] mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8">
          {[
            { Icon: Coins, val: '100%', label: 'your plan data stays yours' },
            { Icon: Target, val: '3', label: 'goal payoff strategies' },
            { Icon: Check, val: '24/7', label: 'plan visibility, no advisor appointment' },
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center max-w-[1080px] mx-auto">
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

            <div className="p-8 flex flex-col items-center justify-center text-center">
              <p className="text-center text-[13px] text-secondary leading-relaxed max-w-md">
                Penny is your in-app AI companion. Once you&apos;ve built your plan, ask her
                anything &mdash; from &quot;what should I pay this month&quot; to &quot;can I afford
                a vacation next year.&quot; She reads your full plan and answers in plain language.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials removed - use only real, consented beta feedback. */}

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
            Start with your numbers. FinPath works on the plan you build, without claiming to
            predict outcomes you cannot verify.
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
