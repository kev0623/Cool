"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

type Transaction = {
  id: number;
  amount: number;
  type: "income" | "expense";
  category: string;
  note: string | null;
  date: string;
  createdBy: string;
};

const EXPENSE_CATEGORIES = ["餐飲", "交通", "購物", "娛樂", "住房", "醫療", "其他"];
const INCOME_CATEGORIES = ["薪水", "獎金", "禮金", "其他"];

const now = new Date();

export default function AccountingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    type: "expense" as "income" | "expense",
    amount: "",
    category: "餐飲",
    note: "",
    date: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    fetchTransactions();
  }, [year, month]);

  async function fetchTransactions() {
    setLoading(true);
    const res = await fetch(`/api/transactions?year=${year}&month=${month}`);
    const data = await res.json();
    setTransactions(data);
    setLoading(false);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setShowForm(false);
    setForm({ type: "expense", amount: "", category: "餐飲", note: "", date: new Date().toISOString().slice(0, 10) });
    fetchTransactions();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    fetchTransactions();
  }

  const totalIncome = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const categories = form.type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  if (status === "loading") return null;

  return (
    <div className="min-h-screen bg-[#0f0f0f] p-6 md:p-10">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/" className="text-gray-500 hover:text-white transition">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-xl font-bold text-white">💰 記帳</h1>
        </div>

        {/* Month Selector */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => { if (month === 1) { setMonth(12); setYear(y => y - 1); } else setMonth(m => m - 1); }}
            className="text-gray-400 hover:text-white transition px-2"
          >‹</button>
          <span className="text-white font-medium w-24 text-center">
            {year} / {String(month).padStart(2, "0")}
          </span>
          <button
            onClick={() => { if (month === 12) { setMonth(1); setYear(y => y + 1); } else setMonth(m => m + 1); }}
            className="text-gray-400 hover:text-white transition px-2"
          >›</button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-[#1a1a1a] border border-white/10 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">收入</p>
            <p className="text-emerald-400 font-bold text-lg">+{totalIncome.toLocaleString()}</p>
          </div>
          <div className="bg-[#1a1a1a] border border-white/10 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">支出</p>
            <p className="text-red-400 font-bold text-lg">-{totalExpense.toLocaleString()}</p>
          </div>
          <div className="bg-[#1a1a1a] border border-white/10 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">結餘</p>
            <p className={`font-bold text-lg ${balance >= 0 ? "text-white" : "text-red-400"}`}>
              {balance >= 0 ? "+" : ""}{balance.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Add Button */}
        <button
          onClick={() => setShowForm(true)}
          className="w-full mb-4 flex items-center justify-center gap-2 bg-white text-black font-semibold rounded-xl py-3 hover:bg-gray-200 transition"
        >
          <Plus size={18} /> 新增記錄
        </button>

        {/* Add Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <form
              onSubmit={handleAdd}
              className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 w-full max-w-sm flex flex-col gap-4"
            >
              <h2 className="text-white font-semibold text-lg">新增記錄</h2>

              {/* Type Toggle */}
              <div className="flex rounded-lg overflow-hidden border border-white/10">
                {(["expense", "income"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setForm(f => ({ ...f, type: t, category: t === "expense" ? "餐飲" : "薪水" }));
                    }}
                    className={`flex-1 py-2 text-sm font-medium transition ${
                      form.type === t
                        ? t === "expense"
                          ? "bg-red-500/20 text-red-400"
                          : "bg-emerald-500/20 text-emerald-400"
                        : "text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    {t === "expense" ? "支出" : "收入"}
                  </button>
                ))}
              </div>

              <input
                type="number"
                placeholder="金額"
                value={form.amount}
                onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
                className="bg-[#2a2a2a] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-white/30"
                required
                min="0"
              />

              <select
                value={form.category}
                onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                className="bg-[#2a2a2a] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none"
              >
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>

              <input
                type="text"
                placeholder="備註（選填）"
                value={form.note}
                onChange={(e) => setForm(f => ({ ...f, note: e.target.value }))}
                className="bg-[#2a2a2a] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-white/30"
              />

              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
                className="bg-[#2a2a2a] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none"
              />

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white transition text-sm"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-lg bg-white text-black font-semibold text-sm hover:bg-gray-200 transition"
                >
                  新增
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Transaction List */}
        <div className="flex flex-col gap-2">
          {loading ? (
            <p className="text-gray-500 text-center py-8">載入中...</p>
          ) : transactions.length === 0 ? (
            <p className="text-gray-500 text-center py-8">這個月還沒有記錄</p>
          ) : (
            transactions.map((tx) => (
              <div
                key={tx.id}
                className="bg-[#1a1a1a] border border-white/10 rounded-xl px-4 py-3 flex items-center justify-between"
              >
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-white/10 text-gray-300 rounded px-1.5 py-0.5">
                      {tx.category}
                    </span>
                    {tx.note && <span className="text-sm text-gray-400">{tx.note}</span>}
                  </div>
                  <span className="text-xs text-gray-600 mt-1">
                    {new Date(tx.date).toLocaleDateString("zh-TW")} · {tx.createdBy}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`font-semibold ${tx.type === "income" ? "text-emerald-400" : "text-red-400"}`}>
                    {tx.type === "income" ? "+" : "-"}{tx.amount.toLocaleString()}
                  </span>
                  <button
                    onClick={() => handleDelete(tx.id)}
                    className="text-gray-600 hover:text-red-400 transition"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
