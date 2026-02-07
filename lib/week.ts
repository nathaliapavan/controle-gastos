type Expense = {
  day: number;
  amount: number | null;
};

type WeekInfo = {
  week: number;
  start: number;
  end: number;
};

/**
 * Retorna os gastos apenas da semana atual
 */
export function getWeekExpenses(expenses: Expense[], week: WeekInfo) {
  return expenses.filter((e) => e.day >= week.start && e.day <= week.end);
}

/**
 * Soma quanto já foi gasto na semana
 */
export function getSpentThisWeek(expenses: Expense[]) {
  return expenses.reduce((sum, e) => sum + (e.amount ?? 0), 0);
}

/**
 * Calcula o saldo restante da semana
 */
export function getRemainingWeek(weeklyBudget: number, spentThisWeek: number) {
  return weeklyBudget - spentThisWeek;
}

/**
 * Calcula o máximo permitido por dia,
 * considerando apenas os dias restantes da semana
 */
export function getMaxPerDay(remainingWeek: number, weekExpenses: Expense[]) {
  const daysRemaining =
    weekExpenses.filter((e) => e.amount == null).length || 1;

  return remainingWeek / daysRemaining;
}

/**
 * Retorna informações da semana atual do mês
 * Semana começa na SEGUNDA e termina no DOMINGO
 */
export function getWeekInfo(date: Date, month: number, year: number): WeekInfo {
  const firstDayOfMonth = new Date(year, month, 1);

  // JS: domingo = 0 | segunda = 1 | ...
  const firstWeekDay =
    firstDayOfMonth.getDay() === 0 ? 7 : firstDayOfMonth.getDay();

  const dayOfMonth = date.getDate();

  const adjustedDay = dayOfMonth + firstWeekDay - 1;

  const week = Math.ceil(adjustedDay / 7);

  const start = Math.max(1, (week - 1) * 7 - (firstWeekDay - 2));

  const end = Math.min(new Date(year, month + 1, 0).getDate(), start + 6);

  return {
    week,
    start,
    end,
  };
}
