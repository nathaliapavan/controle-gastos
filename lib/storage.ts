const KEY = "budget-data";

export function loadBudget() {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem(KEY);
  if (!raw) {
    return {
      currentMonth: "",
      months: {},
    };
  }

  return JSON.parse(raw);
}

export function saveBudget(data: any) {
  localStorage.setItem(KEY, JSON.stringify(data));
}
