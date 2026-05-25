import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { SignOutButton } from "@/components/SignOutButton";

const tools = [
  {
    href: "/tools/accounting",
    emoji: "💰",
    title: "記帳",
    description: "記錄收入與支出，追蹤每月花費",
    color: "from-emerald-500/20 to-emerald-600/5",
    border: "border-emerald-500/20",
    accent: "text-emerald-400",
  },
  {
    href: "/tools/todo",
    emoji: "✅",
    title: "待辦清單",
    description: "管理兩人的待辦事項",
    color: "from-blue-500/20 to-blue-600/5",
    border: "border-blue-500/20",
    accent: "text-blue-400",
  },
  {
    href: "/tools/calendar",
    emoji: "🗓️",
    title: "共同行事曆",
    description: "約會、行程、重要日子一目了然",
    color: "from-violet-500/20 to-violet-600/5",
    border: "border-violet-500/20",
    accent: "text-violet-400",
  },
  {
    href: "/tools/wishlist",
    emoji: "🛍️",
    title: "願望清單",
    description: "想買的東西、想去的地方",
    color: "from-pink-500/20 to-pink-600/5",
    border: "border-pink-500/20",
    accent: "text-pink-400",
  },
];

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen bg-[#0f0f0f] p-6 md:p-10">
      <header className="max-w-4xl mx-auto flex items-center justify-between mb-10">
        <div>
          <h1 className="text-2xl font-bold text-white">Cool</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            嗨，{session.user?.name} 👋
          </p>
        </div>
        <SignOutButton />
      </header>

      <main className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className={`group relative rounded-2xl border ${tool.border} bg-gradient-to-br ${tool.color} p-6 hover:scale-[1.02] transition-all duration-200 hover:border-white/20`}
          >
            <span className="text-4xl">{tool.emoji}</span>
            <h2 className={`mt-4 text-xl font-semibold ${tool.accent}`}>
              {tool.title}
            </h2>
            <p className="mt-1 text-sm text-gray-400">{tool.description}</p>
          </Link>
        ))}
      </main>
    </div>
  );
}
