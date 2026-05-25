"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="flex items-center gap-2 text-sm text-gray-500 hover:text-white transition"
    >
      <LogOut size={16} />
      登出
    </button>
  );
}
