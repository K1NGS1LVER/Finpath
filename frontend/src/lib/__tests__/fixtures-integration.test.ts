import { describe, it, expect } from 'vitest';
import { generatePlan, type PlanInput } from '@/domain/planEngine/generatePlan';
import { pmt, fv, monthlyCompound } from '../math/finance';
import type { DebtItem, Goal } from '@/lib/types';

/**
 * Integration tests: run the real on-disk fixtures (tests/fixtures/) through the
 * frontend's plan engine and finance math. These guard against regressions in
 * the numeric core using real-world-shaped data, not hand-picked magic numbers.
 */

const planModules = import.meta.glob('../../../../tests/fixtures/plan/*.json', {
  eager: true,
});
const debtModules = import.meta.glob('../../../../tests/fixtures/debt/*.json', {
  eager: true,
});
const healthModules = import.meta.glob('../../../../tests/fixtures/health/*.json', {
  eager: true,
});

function adaptIncome(raw: unknown): PlanInput['income'] {
  const r = raw as Record<string, unknown>;
  return {
    primary: Number(r.primary ?? 0),
    secondary: Number(r.secondary ?? 0),
    passive: Number(r.passive ?? 0),
    variablePercent: Number(r.variablePercent ?? 0),
    variable: Number(r.variable ?? 0),
    total: Number(r.total ?? 0),
    primaryIncrement: Number(r.primaryIncrement ?? 0),
    secondaryIncrement: Number(r.secondaryIncrement ?? 0),
    passiveIncrement: Number(r.passiveIncrement ?? 0),
    netRate: Number(r.netRate ?? 1),
    netMonthly: Number(r.netMonthly ?? 0),
  };
}

function adaptExpenses(raw: unknown): PlanInput['expenses'] {
  const r = raw as Record<string, unknown>;
  return {
    rent: Number(r.rent ?? 0),
    food: Number(r.food ?? 0),
    transport: Number(r.transport ?? 0),
    utilities: Number(r.utilities ?? 0),
    entertainment: Number(r.entertainment ?? 0),
    other: Number(r.other ?? 0),
    total: Number(r.total ?? 0),
  };
}

function adaptDebts(raw: unknown): PlanInput['debts'] {
  const r = raw as Record<string, unknown>;
  const items: DebtItem[] = ((r.items ?? []) as Record<string, unknown>[]).map((d) => ({
    id: String(d.id ?? 'd'),
    name: String(d.name ?? 'debt'),
    category: String(d.category ?? 'creditCard') as DebtItem['category'],
    principal: Number(d.principal ?? 0),
    interestRate: Number(d.interestRate ?? 0),
    monthlyPayment: Number(d.monthlyPayment ?? 0),
    remainingMonths: Number(d.remainingMonths ?? 0),
  }));
  return { items, totalMonthly: Number(r.totalMonthly ?? 0) };
}

function adaptPlan(raw: Record<string, unknown>): PlanInput {
  return {
    income: adaptIncome(raw.income ?? {}),
    expenses: adaptExpenses(raw.expenses ?? {}),
    debts: adaptDebts(raw.debts ?? {}),
    goals: ((raw.goals ?? []) as Record<string, unknown>[]).map((g) => ({
      id: String(g.id ?? 'g'),
      name: String(g.name ?? 'Goal'),
      icon: String(g.icon ?? 'Target'),
      category: String(g.category ?? 'savings') as Goal['category'],
      targetAmount: Number(g.targetAmount ?? 0),
      currentAmount: Number(g.currentAmount ?? 0),
      timelineMonths: Number(g.timelineMonths ?? 12),
      priority: Number(g.priority ?? 1),
      status: String(g.status ?? 'in-progress') as Goal['status'],
      monthlyAllocation: Number(g.monthlyAllocation ?? 0),
      color: String(g.color ?? '#3b82f6'),
    })),
    savings: Number(raw.savings ?? 0),
    investments: Number(raw.investments ?? 0),
  };
}

describe('integration: plan fixtures through generatePlan', () => {
  it('runs every plan fixture deterministically with sane invariants', () => {
    const files = Object.keys(planModules);
    expect(files.length).toBeGreaterThan(0);

    for (const path of files) {
      const mod = planModules[path];
      const raw = (mod as { default: { input: Record<string, unknown> } }).default.input;
      const input = adaptPlan(raw);

      // Determinism: same input → same output
      const planA = generatePlan(input);
      const planB = generatePlan(input);
      expect(planA).toEqual(planB);

      // Structural invariants
      expect(Array.isArray(planA.months)).toBe(true);
      expect(planA.months.length).toBeGreaterThan(0);
      expect(planA.totalMonths).toBe(planA.months.length);
      expect(typeof planA.totalMonths).toBe('number');
      expect(Number.isFinite(planA.totalMonths)).toBe(true);

      for (const month of planA.months) {
        expect(Number.isFinite(month.income)).toBe(true);
        expect(Number.isFinite(month.expenses)).toBe(true);
        expect(Number.isFinite(month.surplus)).toBe(true);
        expect(Number.isFinite(month.netWorth)).toBe(true);
        // net worth should be non-decreasing month over month
      }
      for (let i = 1; i < planA.months.length; i++) {
        expect(planA.months[i].netWorth).toBeGreaterThanOrEqual(planA.months[i - 1].netWorth);
      }
    }
  });
});

describe('integration: debt fixtures through pmt/fv', () => {
  it('computes finite, positive payments for every debt in every fixture', () => {
    const files = Object.keys(debtModules);
    expect(files.length).toBeGreaterThan(0);

    for (const path of files) {
      const mod = debtModules[path];
      const raw = (
        mod as {
          default: { input: { debts: DebtItem[]; extra?: number } };
        }
      ).default.input;
      for (const debt of raw.debts) {
        const rate = debt.interestRate / 12 / 100;
        const payment = pmt(rate, debt.remainingMonths, debt.principal);
        expect(Number.isFinite(payment)).toBe(true);
        expect(payment).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe('integration: health fixtures are self-consistent', () => {
  it('every health fixture has non-negative income, expenses and savings', () => {
    const files = Object.keys(healthModules);
    expect(files.length).toBeGreaterThan(0);

    for (const path of files) {
      const mod = healthModules[path];
      const raw = (mod as { default: { input: Record<string, unknown> } }).default.input;
      const income = Number((raw.income as Record<string, unknown>)?.total ?? 0);
      const expenses = Number((raw.expenses as Record<string, unknown>)?.total ?? 0);
      const savings = Number(raw.savings ?? 0);
      const investments = Number(raw.investments ?? 0);
      expect(Number.isFinite(income) && income >= 0).toBe(true);
      expect(Number.isFinite(expenses) && expenses >= 0).toBe(true);
      expect(Number.isFinite(savings) && savings >= 0).toBe(true);
      expect(Number.isFinite(investments) && investments >= 0).toBe(true);
    }
  });

  it('finance math is monotonic across realistic spans (metamorphic)', () => {
    for (let i = 0; i < 25; i++) {
      const principal = 50_000 + i * 2_000;
      const rate = 6 + i;
      const months = 12 + i * 2;

      // monthlyCompound: more months → strictly more value (rate > 0)
      expect(monthlyCompound(principal, rate, months + 12)).toBeGreaterThan(
        monthlyCompound(principal, rate, months),
      );
      // fv: higher contribution → higher future value
      expect(fv(rate / 12 / 100, months, 2000 + i * 100, 0)).toBeGreaterThan(
        fv(rate / 12 / 100, months, 1000 + i * 100, 0),
      );
    }
  });
});
