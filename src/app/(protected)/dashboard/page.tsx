"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ApiError, apiRequest, redirectToLogin } from "@/lib/auth-client";
import { Cv, CVResourceResponse, Profile, ProfileResponse, RecordItem, ResourceResponse } from "@/types/client.types";


const sections = [
  ["Profile", "/settings/profile", "Add your career headline and summary."],
  ["CV", "/profile/cv", "Upload and manage your CV."],
  ["Skills", "/profile/skills", "Add skills used in job matching."],
  ["Work experience", "/profile/experience", "Record your work history."],
  ["Education", "/profile/education", "Add your education."],
  ["Certifications", "/profile/certification", "Keep your certifications together."],
] as const;

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [cv, setCv] = useState<Cv | null>(null);
  const [counts, setCounts] = useState([0, 0, 0, 0]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const results = await Promise.allSettled([
        apiRequest<ProfileResponse<Profile>>("/users/profile"),
        apiRequest<CVResourceResponse<Cv>>("/users/cv"),
        apiRequest<ResourceResponse<RecordItem>>("/users/skills"),
        apiRequest<ResourceResponse<RecordItem>>("/users/experience"),
        apiRequest<ResourceResponse<RecordItem>>("/users/education"),
        apiRequest<ResourceResponse<RecordItem>>("/users/certifications"),
      ]);
      if (!active) return;

      if (results.some((r) => r.status === "rejected" && r.reason instanceof ApiError && r.reason.status === 401)) {
        redirectToLogin();
        return;
      }

      const value = (index: number) => results[index]?.status === "fulfilled" ? results[index].value.data : null;
      setProfile(value(0) as Profile | null);
      setCv(value(1) as Cv | null);
      setCounts([2, 3, 4, 5].map((i) => (value(i) as RecordItem[] | null)?.length ?? 0));

      if (results.some((r) => r.status === "rejected" && !(r.reason instanceof ApiError && r.reason.status === 404))) {
        setNotice("Some dashboard information could not be loaded.");
      }
      setLoading(false);
    }

    void load();
    return () => { active = false; };
  }, []);

  const labels = ["Skills", "Experience entries", "Education entries", "Certifications"];

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-indigo-300">Your workspace</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">Dashboard</h1>
          <p className="mt-2 text-slate-400">
            {profile?.title || profile?.position || "Complete your profile and explore job opportunities."}
          </p>
        </div>
        <Link href="/jobs" className="rounded-lg bg-indigo-500 px-4 py-3 font-semibold text-white">Search jobs</Link>
      </header>

      {notice && <p role="status" className="mt-6 text-sm text-amber-200">{notice}</p>}

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Profile summary">
        {labels.map((label, index) => (
          <div key={label} className="rounded-xl border border-white/10 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-white">{loading ? "…" : counts[index]}</p>
          </div>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-white">Build your profile</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map(([title, href, description]) => (
            <Link key={href} href={href} className="rounded-xl border border-white/10 bg-slate-900 p-5 hover:border-indigo-400/50">
              <h3 className="font-medium text-white">{title}</h3>
              <p className="mt-2 text-sm text-slate-400">{description}</p>
              {title === "CV" && cv?.fileName && <p className="mt-3 text-xs text-indigo-300">{cv.fileName}</p>}
              <span className="mt-4 inline-block text-sm text-indigo-300">Open section →</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}