"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/auth-client";

export function ProtectedNav() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function signOut() {
    setError("");
    try {
      await apiRequest("/auth/logout", { method: "POST" });
      router.replace("/");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not sign out.");
    }
  }

  return (
    <header className="border-b border-white/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/dashboard" className="font-semibold text-white">Job Search</Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm">
          <Link href="/jobs" className="text-slate-300 hover:text-white">Jobs</Link>
          <Link href="/dashboard" className="text-slate-300 hover:text-white">Dashboard</Link>
          <Link href="/settings/profile" className="text-slate-300 hover:text-white">Profile</Link>
          <Link href="/profile/cv" className="text-slate-300 hover:text-white">CV</Link>
          <button onClick={signOut} className="text-indigo-300 hover:text-indigo-200">Sign out</button>
        </nav>
      </div>
      {error && <p role="alert" className="mx-auto max-w-6xl px-6 pb-3 text-sm text-red-300">{error}</p>}
    </header>
  );
}