import { useEffect, useState } from 'react';
import { isBalanceStale } from '@/lib/account-freshness';
import { formatInr } from '@/lib/format';
import type { AssetAccount, DebtItem, FinancialProfile } from '@/lib/types';
import type { MoneyDateAction } from '@/lib/money-date';

interface MoneyDateCardProps {
  actions: MoneyDateAction[];
  plan: FinancialProfile['plan'];
  contributionTotal: number;
  accounts: AssetAccount[];
  debts: DebtItem[];
  onOutcome: (outcome: 'accepted' | 'dismissed' | 'deferred', actionId?: string) => void;
  onCashflow: () => void;
  onDebt: () => void;
  onSettings: () => void;
}

export default function MoneyDateCard({
  actions,
  plan,
  contributionTotal,
  accounts,
  debts,
  onOutcome,
  onCashflow,
  onDebt,
  onSettings,
}: MoneyDateCardProps) {
  const [selectedId, setSelectedId] = useState(actions[0]?.id ?? '');

  useEffect(() => {
    if (!actions.some((action) => action.id === selectedId)) {
      setSelectedId(actions[0]?.id ?? '');
    }
  }, [actions, selectedId]);

  const selected = actions.find((action) => action.id === selectedId) ?? actions[0];
  const staleAccountCount = accounts.filter((account) => isBalanceStale(account.asOfDate)).length;
  const staleDebtCount = debts.filter((debt) => isBalanceStale(debt.balanceAsOf)).length;

  return (
    <div className="bento-card col-span-12" style={{ padding: 'var(--space-4)' }}>
      <p className="text-label">Weekly Money Date</p>
      <h3 className="text-heading" style={{ marginTop: 4 }}>
        What should you do next with this month&apos;s money?
      </h3>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 12 }}>
        <span style={{ color: 'var(--secondary)', fontSize: 'var(--text-sm)' }}>
          Completed contributions this month: <strong>{formatInr(contributionTotal)}</strong>
        </span>
        {plan?.recommendedAllocations && (
          <span style={{ color: 'var(--secondary)', fontSize: 'var(--text-sm)' }}>
            Plan has{' '}
            {Object.values(plan.recommendedAllocations).filter((amount) => amount > 0).length}{' '}
            active allocations
          </span>
        )}
      </div>

      {selected ? (
        <>
          {actions.length > 1 && (
            <select
              aria-label="Choose next action"
              value={selected.id}
              onChange={(event) => setSelectedId(event.target.value)}
              style={{ marginTop: 12, padding: '8px 10px', borderRadius: 8 }}
            >
              {actions.map((action) => (
                <option key={action.id} value={action.id}>
                  {action.text}
                </option>
              ))}
            </select>
          )}
          <p style={{ marginTop: 12, fontSize: 'var(--text-base)' }}>{selected.text}</p>
          {selected.amount !== undefined && (
            <p style={{ color: 'var(--secondary)', marginTop: 4 }}>
              Existing plan allocation: {formatInr(selected.amount)} / month
            </p>
          )}
          <p style={{ color: 'var(--secondary)', fontSize: 'var(--text-xs)', marginTop: 6 }}>
            Source:{' '}
            {selected.source === 'health-score' ? 'health-score output' : 'current goal plan'}
          </p>
        </>
      ) : (
        <p style={{ marginTop: 12 }}>Your plan is up to date.</p>
      )}

      {(staleAccountCount > 0 || staleDebtCount > 0) && (
        <div style={{ marginTop: 12, color: 'var(--amber)', fontSize: 'var(--text-sm)' }}>
          {staleAccountCount > 0 && (
            <button className="pill" onClick={onSettings} style={{ marginRight: 8 }}>
              Review {staleAccountCount} account balance{staleAccountCount === 1 ? '' : 's'}
            </button>
          )}
          {staleDebtCount > 0 && (
            <button className="pill" onClick={onDebt}>
              Review {staleDebtCount} debt balance{staleDebtCount === 1 ? '' : 's'}
            </button>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
        <button className="pill" onClick={onCashflow}>
          Review cashflow
        </button>
        {selected && (
          <button className="pill active" onClick={() => onOutcome('accepted', selected.id)}>
            Reviewed for this week
          </button>
        )}
        <button className="pill" onClick={() => onOutcome('deferred', selected?.id)}>
          Later
        </button>
        <button className="pill" onClick={() => onOutcome('dismissed', selected?.id)}>
          Dismiss this week
        </button>
      </div>
    </div>
  );
}
