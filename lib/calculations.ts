/* eslint-disable @typescript-eslint/no-explicit-any */
export function calculate(data: any) {
  const totalSpent = data.expenses
    .filter((e: any) => e.amount !== null)
    .reduce((sum: number, e: any) => sum + e.amount, 0);

  const remaining = data.weeklyBudget - totalSpent;

  const remainingDays = data.expenses.filter(
    (e: any) => e.amount === null
  ).length;

  const maxPerDay = remainingDays > 0 ? remaining / remainingDays : 0;

  return { totalSpent, remaining, remainingDays, maxPerDay };
}
