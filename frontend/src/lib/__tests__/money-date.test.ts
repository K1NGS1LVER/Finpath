import { describe, expect, it } from 'vitest';
import type { Contribution, Goal } from '../types';
import {
  currentMoneyDateWeekKey,
  getCurrentMonthContributionTotal,
  getMoneyDateActions,
} from '../money-date';

describe('weekly Money Date', () => {
  it('preserves health-score order when actions exist', () => {
    expect(
      getMoneyDateActions({
        healthScoreActions: ['Review emergency fund', 'Review debt'],
        goals: [],
        recommendedAllocations: {},
      }),
    ).toEqual([
      { id: 'health-score-0', text: 'Review emergency fund', source: 'health-score' },
      { id: 'health-score-1', text: 'Review debt', source: 'health-score' },
    ]);
  });

  it('uses the first active goal allocation only when health-score actions are absent', () => {
    const goals: Goal[] = [
      {
        id: 'goal-1',
        name: 'Emergency Fund',
        icon: 'Shield',
        category: 'savings',
        targetAmount: 50000,
        currentAmount: 10000,
        timelineMonths: 16,
        priority: 1,
        status: 'in-progress',
        monthlyAllocation: 2500,
        color: 'var(--accent)',
      },
    ];

    expect(
      getMoneyDateActions({
        healthScoreActions: [],
        goals,
        recommendedAllocations: { 'goal-1': 2500 },
      }),
    ).toEqual([
      {
        id: 'goal-allocation-goal-1',
        text: 'Continue Emergency Fund contribution',
        source: 'goal-allocation',
        amount: 2500,
      },
    ]);

    expect(
      getMoneyDateActions({
        healthScoreActions: [],
        goals: [],
        recommendedAllocations: {},
      }),
    ).toEqual([]);
  });

  it('uses ISO week keys across year boundaries', () => {
    expect(currentMoneyDateWeekKey(new Date(2026, 11, 31, 12))).toBe('2026-W53');
    expect(currentMoneyDateWeekKey(new Date(2027, 0, 4, 12))).toBe('2027-W01');
  });

  it('sums only contributions in the current local month', () => {
    const contributions: Contribution[] = [
      {
        id: 'old',
        goalId: 'goal-1',
        amount: 100,
        at: new Date(2026, 10, 30, 12).getTime(),
        source: 'month',
      },
      {
        id: 'current',
        goalId: 'goal-1',
        amount: 250,
        at: new Date(2026, 11, 1, 12).getTime(),
        source: 'dashboard',
      },
    ];
    expect(getCurrentMonthContributionTotal(contributions, new Date(2026, 11, 19, 12))).toBe(250);
  });
});
