import type { Contribution, Goal } from './types';

export interface MoneyDateAction {
  id: string;
  text: string;
  source: 'health-score' | 'goal-allocation';
  amount?: number;
}

export function currentMoneyDateWeekKey(now: Date = new Date()): string {
  const utc = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function getMoneyDateActions(input: {
  healthScoreActions: string[];
  goals: Goal[];
  recommendedAllocations: Record<string, number>;
}): MoneyDateAction[] {
  if (input.healthScoreActions.length > 0) {
    return input.healthScoreActions.map((text, index) => ({
      id: `health-score-${index}`,
      text,
      source: 'health-score' as const,
    }));
  }

  const goal = input.goals.find(
    (item) =>
      item.status !== 'complete' &&
      item.currentAmount < item.targetAmount &&
      Number(input.recommendedAllocations[item.id] || 0) > 0,
  );
  if (!goal) return [];
  const amount = Number(input.recommendedAllocations[goal.id]);
  return [
    {
      id: `goal-allocation-${goal.id}`,
      text: `Continue ${goal.name} contribution`,
      source: 'goal-allocation' as const,
      amount,
    },
  ];
}

export function getCurrentMonthContributionTotal(
  contributions: Contribution[],
  now: Date = new Date(),
): number {
  const year = now.getFullYear();
  const month = now.getMonth();
  return contributions
    .filter((contribution) => {
      const date = new Date(contribution.at);
      return date.getFullYear() === year && date.getMonth() === month;
    })
    .reduce((sum, contribution) => sum + contribution.amount, 0);
}
