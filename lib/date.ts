// lib/date.ts
export function getMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}`;
}

export function getMonthLabel(date = new Date()) {
  return date.toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
}

export function getCurrentWeekRange(date = new Date()) {
  const day = date.getDate();
  const week = Math.ceil(day / 7);

  const start = (week - 1) * 7 + 1;
  const end = Math.min(start + 6, 31);

  return { week, start, end };
}
