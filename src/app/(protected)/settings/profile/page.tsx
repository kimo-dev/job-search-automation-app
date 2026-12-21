"use client";

import { apiRequest, ApiError, redirectToLogin } from "@/lib/auth-client";
import { useEffect, useState, SubmitEvent, FormEvent } from "react";


type Profile = {
  title?: string;
  position?: string;
  years_exp?: number;
  bio?: string;
  github_url?: string;
  linkedin_url?: string;
};

const emptyProfile: Profile = {
  title: "",
  position: "",
  years_exp: undefined,
  bio: "",
  github_url: "",
  linkedin_url: "",
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const result = await apiRequest<Profile>("/users/profile");
        if (active) setProfile({ ...emptyProfile, ...result });
      } catch (caught) {
        if (caught instanceof ApiError && caught.status === 404) {
          if (active) setProfile(emptyProfile);
        } else if (caught instanceof ApiError && caught.status === 401) {
          redirectToLogin();
        } else if (active) {
          setError(caught instanceof Error ? caught.message : "Could not load profile.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await apiRequest<Profile>("/users/profile", {
        method: "PUT",
        body: JSON.stringify(profile),
      });
      setProfile({ ...emptyProfile, ...result });
      setNotice("Profile saved.");
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) return redirectToLogin();
      setError(caught instanceof Error ? caught.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="mx-auto max-w-3xl px-6 py-10 text-slate-400">Loading profile…</main>;

  const input = "mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-3 text-white";

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-semibold text-white">Profile</h1>
      <p className="mt-2 text-slate-400">Add details for your career profile.</p>
      {error && <p role="alert" className="mt-5 text-sm text-red-300">{error}</p>}
      {notice && <p role="status" className="mt-5 text-sm text-emerald-300">{notice}</p>}
      <form onSubmit={save} className="mt-7 space-y-5 rounded-xl border border-white/10 bg-slate-900 p-6">
        {([
          ["title", "Professional title", "text"],
          ["position", "Current position", "text"],
          ["years_exp", "Years of experience", "number"],
          ["github_url", "GitHub URL", "url"],
          ["linkedin_url", "LinkedIn URL", "url"],
        ] as const).map(([key, label, type]) => (
          <label key={key} className="block text-sm text-slate-300">{label}
            <input type={type} min={type === "number" ? 0 : undefined} value={profile[key] ?? ""} onChange={(e) => setProfile((p) => ({ ...p, [key]: type === "number" && e.target.value ? Number(e.target.value) : e.target.value }))} className={input} />
          </label>
        ))}
        <label className="block text-sm text-slate-300">Bio
          <textarea rows={5} value={profile.bio ?? ""} onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))} className={input} />
        </label>
        <button disabled={saving} className="rounded-lg bg-indigo-500 px-5 py-3 font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : "Save profile"}</button>
      </form>
    </main>
  );
}