import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function CalendarPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] p-6 md:p-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/" className="text-gray-500 hover:text-white transition">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-xl font-bold text-white">🗓️ 共同行事曆</h1>
        </div>
        <p className="text-gray-500">即將推出...</p>
      </div>
    </div>
  );
}
