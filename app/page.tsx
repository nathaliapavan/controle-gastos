/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { loadBudget, saveBudget } from "@/lib/storage";
import { calculate } from "@/lib/calculations";
import { getMonthKey, getMonthLabel } from "@/lib/date";

import {
  getWeekExpenses,
  getSpentThisWeek,
  getRemainingWeek,
  getMaxPerDay,
  getWeekInfo,
} from "@/lib/week";

export default function Home() {
  const [store, setStore] = useState<any>(null);

  useEffect(() => {
    const stored = loadBudget() ?? { currentMonth: "", months: {} };

    const now = new Date();
    const key = getMonthKey(now);

    if (!stored.months[key]) {
      stored.months[key] = {
        monthKey: key,
        monthLabel: getMonthLabel(now),
        weeklyBudget: 500,
        expenses: Array.from({ length: 31 }, (_, i) => ({
          day: i + 1,
          amount: null,
        })),
      };
    }

    stored.currentMonth = key;
    saveBudget(stored);
    setStore(stored);
  }, []);

  if (!store) return null;

  const current = store.months[store.currentMonth];
  const stats = calculate(current);
  const now = new Date();

  const [year, month] = store.currentMonth.split("-").map(Number);

  const weekInfo = getWeekInfo(now, month - 1, year);

  const weekExpenses = getWeekExpenses(current.expenses, weekInfo);

  const spentThisWeek = getSpentThisWeek(weekExpenses);

  const remainingWeek = getRemainingWeek(current.weeklyBudget, spentThisWeek);

  const maxPerDay = getMaxPerDay(remainingWeek, weekExpenses);

  function updateExpense(day: number, value: number) {
    const updated = {
      ...store,
      months: {
        ...store.months,
        [store.currentMonth]: {
          ...current,
          expenses: current.expenses.map((e: any) =>
            e.day === day ? { ...e, amount: value } : e
          ),
        },
      },
    };

    setStore(updated);
    saveBudget(updated);
  }

  function updateWeeklyBudget(value: number) {
    const updated = {
      ...store,
      months: {
        ...store.months,
        [store.currentMonth]: {
          ...current,
          weeklyBudget: value,
        },
      },
    };

    setStore(updated);
    saveBudget(updated);
  }

  function changeMonth(offset: number) {
    setStore((prev) => {
      const [year, month] = prev.currentMonth.split("-").map(Number);

      // cria data segura (sem UTC bug)
      const date = new Date(year, month - 1 + offset, 1);

      const key = getMonthKey(date);

      const months = { ...prev.months };

      if (!months[key]) {
        months[key] = {
          monthKey: key,
          monthLabel: getMonthLabel(date),
          weeklyBudget: 500,
          expenses: Array.from({ length: 31 }, (_, i) => ({
            day: i + 1,
            amount: null,
          })),
        };
      }

      const updated = {
        ...prev,
        currentMonth: key,
        months,
      };

      saveBudget(updated);
      return updated;
    });
  }

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm p-6 space-y-6">
        {/* Header */}
        <header className="text-center space-y-1">
          <div className="flex items-center justify-between">
            <button
              onClick={() => changeMonth(-1)}
              className="text-gray-400 hover:text-gray-700"
            >
              ⬅
            </button>

            <h1 className="text-xl font-semibold capitalize text-gray-800">
              {current.monthLabel}
            </h1>

            <button
              onClick={() => changeMonth(1)}
              className="text-gray-400 hover:text-gray-700"
            >
              ➡
            </button>
          </div>

          <p className="text-sm text-gray-500">
            Semana {weekInfo.week} • Dias {weekInfo.start}–{weekInfo.end}
          </p>
        </header>

        {/* Gasto mensal */}
        <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 text-center">
          <p className="text-xs text-blue-600 uppercase tracking-wide">
            Gasto total do mês
          </p>

          <p className="mt-1 text-2xl font-semibold text-blue-700">
            R$ {stats.totalSpent.toFixed(2)}
          </p>
        </div>

        {/* Orçamento */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Orçamento semanal
          </label>
          <input
            type="number"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={current.weeklyBudget}
            onChange={(e) => updateWeeklyBudget(+e.target.value)}
          />
        </div>

        {/* Resumo */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg bg-gray-50 p-3">
            <p className="text-xs text-gray-500">Gasto</p>
            <p className="font-semibold text-gray-800">
              R$ {stats.totalSpent.toFixed(2)}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-3">
            <p className="text-xs text-gray-500">Saldo</p>
            <p
              className={`font-semibold ${
                stats.remaining < 0 ? "text-red-500" : "text-green-600"
              }`}
            >
              R$ {stats.remaining.toFixed(2)}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-3">
            <p className="text-xs text-gray-500">Máx / dia</p>
            <p className="font-semibold text-gray-800">
              R$ {maxPerDay.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Gastos da semana */}
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-gray-700">
            Gastos da semana
          </h2>

          {current.expenses
            .filter(
              (e: any) => e.day >= weekInfo.start && e.day <= weekInfo.end
            )
            .map((e: any) => (
              <div
                key={e.day}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-sm text-gray-600">Dia {e.day}</span>

                <input
                  type="number"
                  placeholder="0,00"
                  className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={e.amount ?? ""}
                  onChange={(ev) => updateExpense(e.day, +ev.target.value)}
                />
              </div>
            ))}
        </div>
      </div>
    </main>
  );
}
