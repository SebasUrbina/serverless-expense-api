import type { MonthlySummary } from '../types/api';

export function yearReview(rows: MonthlySummary[], endMonth: string) {
  const year = endMonth.slice(0, 4);
  const months = rows.filter(
    (r) => r.month.startsWith(year + '-') && r.month <= endMonth,
  );
  const expenses = months.reduce((sum, r) => sum + r.total_expense, 0);
  const income = months.reduce((sum, r) => sum + r.total_income, 0);
  const peak = months
    .filter((r) => r.total_expense > 0)
    .sort((a, b) => b.total_expense - a.total_expense)[0];
  return { months, expenses, net: income - expenses, peak };
}
