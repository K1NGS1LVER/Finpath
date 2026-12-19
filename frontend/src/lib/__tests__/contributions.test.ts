// Contribution ledger: check-off actions must be recorded and exactly
// reversible so balances can't drift from what the app claims happened.
import { beforeEach, describe, expect, it } from 'vitest';
import { useFinPathStore } from '../store';
import type { Goal } from '../types';

const baseGoal: Goal = {
  id: 'g1',
  name: 'Emergency Fund',
  icon: 'Shield',
  category: 'savings',
  targetAmount: 10000,
  currentAmount: 2000,
  timelineMonths: 8,
  priority: 1,
  status: 'in-progress',
  monthlyAllocation: 1000,
  color: 'var(--accent)',
};

beforeEach(() => {
  useFinPathStore.setState({ goals: [{ ...baseGoal }], contributions: [] });
});

describe('recordMonthlyCheck', () => {
  it('applies the amount, stamps the month check, and records a ledger entry', () => {
    const justCompleted = useFinPathStore.getState().recordMonthlyCheck('g1', 1000, 'month');
    const s = useFinPathStore.getState();

    expect(justCompleted).toBe(false);
    expect(s.goals[0].currentAmount).toBe(3000);
    expect(s.goals[0].checkedThisMonth).toBe(true);
    expect(s.contributions).toHaveLength(1);
    expect(s.contributions[0]).toMatchObject({ goalId: 'g1', amount: 1000, source: 'month' });
  });

  it('records the applied (clamped) amount and reports completion', () => {
    const done = useFinPathStore.getState().recordMonthlyCheck('g1', 99999, 'dashboard');
    const s = useFinPathStore.getState();

    expect(done).toBe(true);
    expect(s.goals[0].currentAmount).toBe(10000);
    expect(s.goals[0].status).toBe('complete');
    expect(s.contributions[0].amount).toBe(8000);
  });

  it('returns false for an unknown goal without touching state', () => {
    const done = useFinPathStore.getState().recordMonthlyCheck('missing', 500, 'journey');
    const s = useFinPathStore.getState();

    expect(done).toBe(false);
    expect(s.contributions).toHaveLength(0);
    expect(s.goals[0].currentAmount).toBe(2000);
  });
});

describe('undoMonthlyCheck', () => {
  it('reverses exactly what was recorded and clears the month check', () => {
    useFinPathStore.getState().recordMonthlyCheck('g1', 1000, 'month');
    useFinPathStore.getState().undoMonthlyCheck('g1');
    const s = useFinPathStore.getState();

    expect(s.goals[0].currentAmount).toBe(2000);
    expect(s.contributions).toHaveLength(0);
    expect(s.goals[0].checkedThisMonth).toBe(false);
    expect(s.goals[0].checkedMonthKey).toBeUndefined();
  });

  it('uses the fallback amount for pre-ledger legacy checks', () => {
    useFinPathStore.setState({
      goals: [
        { ...baseGoal, currentAmount: 3000, checkedThisMonth: true, checkedMonthKey: '2000-01' },
      ],
    });

    useFinPathStore.getState().undoMonthlyCheck('g1', 1000);
    const s = useFinPathStore.getState();

    expect(s.goals[0].currentAmount).toBe(2000);
    expect(s.goals[0].checkedThisMonth).toBe(false);
  });

  it('reverses the most recent entry when several checks were recorded', () => {
    useFinPathStore.getState().recordMonthlyCheck('g1', 1000, 'month');
    useFinPathStore.getState().recordMonthlyCheck('g1', 500, 'dashboard');
    useFinPathStore.getState().undoMonthlyCheck('g1');
    const s = useFinPathStore.getState();

    expect(s.goals[0].currentAmount).toBe(3000);
    expect(s.contributions).toHaveLength(1);
    expect(s.contributions[0].amount).toBe(1000);
  });
});
