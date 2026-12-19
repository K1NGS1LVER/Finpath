export function isBalanceStale(
  asOfDate: string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!asOfDate) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOfDate)) return true;

  const [year, month, day] = asOfDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return true;
  }

  const nowDate = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  if (date.getTime() > nowDate.getTime()) return false;
  return nowDate.getTime() - date.getTime() > 30 * 24 * 60 * 60 * 1000;
}
