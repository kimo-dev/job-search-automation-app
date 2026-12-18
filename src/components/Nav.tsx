"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/auth-client";

export function Nav() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function signOut() {
    setError("");

    try {
      await apiRequest("/auth/logout", { method: "POST" });
      router.replace("/");
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not sign out.");
    }
  }

  return (
    <header className="border-b border-white/10 bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/dashboard" className="font-semibold text-white">
          Job Search
        </Link>

        <nav className="flex flex-wrap items-center gap-4 text-sm">
          <Link className="text-slate-300 hover:text-white" href="/jobs">Jobs</Link>
          <Link className="text-slate-300 hover:text-white" href="/dashboard">Dashboard</Link>
          <Link className="text-slate-300 hover:text-white" href="/settings/profile">Profile</Link>
          <button
            type="button"
            onClick={signOut}
            className="font-medium text-indigo-300 hover:text-indigo-200"
          >
            Sign out
          </button>
        </nav>
      </div>
      {error && (
        <p role="alert" className="mx-auto max-w-6xl px-6 pb-3 text-sm text-red-300">
          {error}
        </p>
      )}
    </header>
  );
}