import { useState } from 'react';
import { isBalanceStale } from '@/lib/account-freshness';
import { useFinPathStore } from '@/lib/store';
import type { AssetAccount, DebtItem } from '@/lib/types';

const fieldStyle = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'var(--surface-tint)',
  color: 'var(--foreground)',
  fontSize: 'var(--text-sm)',
};

export default function AccountBalances() {
  const accounts = useFinPathStore((state) => state.accounts ?? []);
  const debts = useFinPathStore((state) => state.debts);
  const savings = useFinPathStore((state) => state.savings);
  const investments = useFinPathStore((state) => state.investments);
  const emergencyFund = useFinPathStore((state) => state.emergencyFund);
  const addAccount = useFinPathStore((state) => state.addAccount);
  const updateAccount = useFinPathStore((state) => state.updateAccount);
  const removeAccount = useFinPathStore((state) => state.removeAccount);
  const setDebts = useFinPathStore((state) => state.setDebts);
  const setSavings = useFinPathStore((state) => state.setSavings);
  const setInvestments = useFinPathStore((state) => state.setInvestments);
  const setEmergencyFund = useFinPathStore((state) => state.setEmergencyFund);

  const [name, setName] = useState('');
  const [type, setType] = useState<AssetAccount['type']>('savings');
  const [balance, setBalance] = useState('');
  const [asOfDate, setAsOfDate] = useState('');
  const [isEstimate, setIsEstimate] = useState(false);
  const [editingDebtId, setEditingDebtId] = useState<string | null>(null);
  const [debtBalance, setDebtBalance] = useState('');
  const [debtDate, setDebtDate] = useState('');
  const [debtEstimate, setDebtEstimate] = useState(false);

  const subtotals = {
    savings: accounts
      .filter((account) => account.type === 'savings')
      .reduce((sum, account) => sum + account.balance, 0),
    investments: accounts
      .filter((account) => account.type === 'investment')
      .reduce((sum, account) => sum + account.balance, 0),
    emergencyFund: accounts
      .filter((account) => account.type === 'emergencyFund')
      .reduce((sum, account) => sum + account.balance, 0),
  };

  const add = () => {
    const numericBalance = Number(balance);
    if (!name.trim() || !Number.isFinite(numericBalance) || numericBalance < 0) return;
    addAccount({
      id: crypto.randomUUID(),
      name: name.trim(),
      type,
      balance: numericBalance,
      asOfDate: asOfDate || null,
      isEstimate,
    });
    setName('');
    setType('savings');
    setBalance('');
    setAsOfDate('');
    setIsEstimate(false);
  };

  const reconcile = (field: 'savings' | 'investments' | 'emergencyFund') => {
    const summary =
      field === 'investments' ? investments : field === 'emergencyFund' ? emergencyFund : savings;
    const total = subtotals[field];
    if (
      !window.confirm(
        `Replace the existing ${field} summary of ${summary} with account total ${total}?`,
      )
    )
      return;
    if (field === 'savings') setSavings(total);
    if (field === 'investments') setInvestments(total);
    if (field === 'emergencyFund') setEmergencyFund(total);
  };

  const editDebt = (debt: DebtItem) => {
    setEditingDebtId(debt.id);
    setDebtBalance(String(debt.principal));
    setDebtDate(debt.balanceAsOf ?? '');
    setDebtEstimate(debt.balanceIsEstimate ?? false);
  };

  const saveDebt = (id: string) => {
    const numericBalance = Number(debtBalance);
    if (!Number.isFinite(numericBalance) || numericBalance < 0) return;
    setDebts({
      ...debts,
      items: debts.items.map((debt) =>
        debt.id === id
          ? {
              ...debt,
              principal: numericBalance,
              balanceAsOf: debtDate || null,
              balanceIsEstimate: debtEstimate,
            }
          : debt,
      ),
    });
    setEditingDebtId(null);
  };

  return (
    <div>
      <p style={{ color: 'var(--secondary)', fontSize: 'var(--text-sm)', marginBottom: 12 }}>
        These balances are manually maintained and may not be a complete inventory.
      </p>

      <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
        {accounts.map((account) => (
          <div
            key={account.id}
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(120px, 1.4fr) 1fr 1fr 1fr auto',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <input
              aria-label={`${account.name} name`}
              value={account.name}
              onChange={(event) => {
                if (event.target.value.trim()) {
                  updateAccount(account.id, { name: event.target.value });
                }
              }}
              style={fieldStyle}
            />
            <input
              aria-label={`${account.name} balance`}
              type="number"
              min="0"
              value={account.balance}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (Number.isFinite(value) && value >= 0)
                  updateAccount(account.id, { balance: value });
              }}
              style={fieldStyle}
            />
            <input
              aria-label={`${account.name} as of date`}
              type="date"
              value={account.asOfDate ?? ''}
              onChange={(event) =>
                updateAccount(account.id, { asOfDate: event.target.value || null })
              }
              style={fieldStyle}
            />
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--secondary)' }}>
              {isBalanceStale(account.asOfDate)
                ? 'Needs review'
                : account.isEstimate
                  ? 'Estimate'
                  : 'Manually entered'}
            </span>
            <button className="pill" onClick={() => removeAccount(account.id)}>
              Remove
            </button>
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(120px, 1.4fr) 1fr 1fr 1fr auto',
          gap: 8,
          alignItems: 'end',
        }}
      >
        <input
          aria-label="Account name"
          placeholder="Account name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          style={fieldStyle}
        />
        <select
          aria-label="Account type"
          value={type}
          onChange={(event) => setType(event.target.value as AssetAccount['type'])}
          style={fieldStyle}
        >
          <option value="cash">Cash</option>
          <option value="savings">Savings</option>
          <option value="investment">Investment</option>
          <option value="emergencyFund">Emergency fund</option>
          <option value="other">Other</option>
        </select>
        <input
          aria-label="Account balance"
          type="number"
          min="0"
          placeholder="Balance"
          value={balance}
          onChange={(event) => setBalance(event.target.value)}
          style={fieldStyle}
        />
        <input
          aria-label="Account as of date"
          type="date"
          value={asOfDate}
          onChange={(event) => setAsOfDate(event.target.value)}
          style={fieldStyle}
        />
        <button className="pill active" onClick={add}>
          Add
        </button>
      </div>
      <label
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          marginTop: 8,
          fontSize: 'var(--text-sm)',
        }}
      >
        <input
          type="checkbox"
          checked={isEstimate}
          onChange={(event) => setIsEstimate(event.target.checked)}
        />
        This balance is an estimate
      </label>

      {(['savings', 'investments', 'emergencyFund'] as const).map((field) => (
        <div
          key={field}
          style={{
            display: 'flex',
            gap: 8,
            alignItems: 'center',
            marginTop: 10,
            fontSize: 'var(--text-sm)',
          }}
        >
          <span>
            {field}: account total {subtotals[field]} / summary{' '}
            {field === 'investments'
              ? investments
              : field === 'emergencyFund'
                ? emergencyFund
                : savings}
          </span>
          {subtotals[field] !==
            (field === 'investments'
              ? investments
              : field === 'emergencyFund'
                ? emergencyFund
                : savings) && (
            <button className="pill" onClick={() => reconcile(field)}>
              Use account total
            </button>
          )}
        </div>
      ))}

      {debts.items.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <h3 className="text-heading" style={{ color: 'var(--card-foreground)', marginBottom: 8 }}>
            Debt balances
          </h3>
          {debts.items.map((debt) => (
            <div
              key={debt.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr auto',
                gap: 8,
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              {editingDebtId === debt.id ? (
                <>
                  <strong>{debt.name}</strong>
                  <input
                    aria-label={`${debt.name} debt balance`}
                    type="number"
                    min="0"
                    value={debtBalance}
                    onChange={(event) => setDebtBalance(event.target.value)}
                    style={fieldStyle}
                  />
                  <input
                    aria-label={`${debt.name} debt as of date`}
                    type="date"
                    value={debtDate}
                    onChange={(event) => setDebtDate(event.target.value)}
                    style={fieldStyle}
                  />
                  <div>
                    <label
                      style={{
                        display: 'flex',
                        gap: 6,
                        alignItems: 'center',
                        fontSize: 'var(--text-xs)',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={debtEstimate}
                        onChange={(event) => setDebtEstimate(event.target.checked)}
                      />
                      Estimate
                    </label>
                    <button className="pill active" onClick={() => saveDebt(debt.id)}>
                      Save
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <strong>{debt.name}</strong>
                  <span>{debt.principal}</span>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--secondary)' }}>
                    {isBalanceStale(debt.balanceAsOf)
                      ? 'Needs review'
                      : debt.balanceIsEstimate
                        ? 'Estimate'
                        : 'Manually entered'}
                  </span>
                  <button className="pill" onClick={() => editDebt(debt)}>
                    Edit
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
