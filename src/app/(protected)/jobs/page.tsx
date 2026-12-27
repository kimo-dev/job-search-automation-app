"use client";

import { Suspense, useEffect, useState, SubmitEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError, apiRequest, redirectToLogin } from "@/lib/auth-client";
import { SearchJobsResponse, SearchResponse } from "@/types/client.types";


function JobSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const [query, setQuery] = useState(searchParams.get("query") ?? "");
  const [location, setLocation] = useState(searchParams.get("location") ?? "");
  // const [jobType, setJobType] = useState(searchParams.get("job_type") ?? "");
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(searchKey);
    setQuery(params.get("query") ?? "");
    setLocation(params.get("location") ?? "");
    // setJobType(params.get("job_type") ?? "");

    if (!params.get("query")) {
      setData(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    async function search() {
      setLoading(true);
      setError("");
      try {
        const response = await apiRequest<SearchJobsResponse<SearchResponse>>(`/jobs/search?${params}`, { signal: controller.signal });
        if (!controller.signal.aborted) setData(response.data ?? null);
      } catch (caught) {
        if (controller.signal.aborted) return;
        if (caught instanceof ApiError && caught.status === 401) return redirectToLogin();
        setError(caught instanceof Error ? caught.message : "Could not load jobs.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void search();
    return () => controller.abort();
  }, [searchKey]);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams({ query: query.trim(), page: "1", limit: "20" });
    if (location.trim()) params.set("location", location.trim());
    // if (jobType) params.set("job_type", jobType);
    router.push(`/jobs?${params}`);
  }

  function pageTo(page: number) {
    const params = new URLSearchParams(searchKey);
    params.set("page", String(page));
    router.push(`/jobs?${params}`);
  }

  const pages = data && data.limit > 0 ? Math.ceil(data.total / data.limit) : 0;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Link href="/dashboard" className="text-sm text-indigo-300">← Dashboard</Link>
      <h1 className="mt-4 text-3xl font-semibold text-white">Find your next role</h1>
      <p className="mt-2 text-slate-400">Search opportunities by title, keywords.</p>

      <form onSubmit={submit} className="mt-7 grid gap-4 rounded-xl border border-white/10 bg-slate-900 p-5 md:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm text-slate-200 lg:col-span-2">Job title or keywords
          <input required value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Python Developer" className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-3 text-white" />
        </label>
        <label className="text-sm text-slate-200">Location
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Toronto" className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-3 text-white" />
        </label>
        {/* <label className="text-sm text-slate-200">Job type
          <select value={jobType} onChange={(e) => setJobType(e.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-3 text-white">
            <option value="">Any type</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>
        </label> */}
        <button disabled={loading} className="rounded-lg bg-indigo-500 px-5 py-3 font-semibold text-white disabled:opacity-60 lg:col-span-4">
          {loading ? "Searching..." : "Search jobs"}
        </button>
      </form>

      {error && <p role="alert" className="mt-6 text-sm text-red-300">{error}</p>}
      {!searchParams.get("query") && <p className="mt-8 rounded-xl border border-white/10 p-8 text-center text-slate-400">Enter a role or keywords to begin.</p>}
      {loading && <p role="status" className="mt-8 text-slate-400">Loading jobs…</p>}

      {!loading && data && (
        <section className="mt-8">
          <p className="mb-4 text-sm text-slate-400">{data.total} jobs found</p>
          {!data.jobs.length ? (
            <p className="rounded-xl border border-white/10 bg-slate-900 p-8 text-center text-slate-300">No jobs found. Try broadening your search.</p>
          ) : (
            <div className="space-y-4">
              {data.jobs.map((job) => {
                const params = new URLSearchParams(searchKey);
                return (
                  <article key={job.id} className="rounded-xl border border-white/10 bg-slate-900 p-5">
                    {/* <Link href={`/jobs/${encodeURIComponent(job.id)}?${params}`} className="text-lg font-semibold text-white hover:text-indigo-300">
                      {job.job_title}
                    </Link> */}
                    <h3 className="text-lg font-semibold text-white hover:text-indigo-300">{job.job_title}</h3>
                    <p className="mt-1 text-slate-300">{job.company_name}</p>
                    <p className="mt-3 text-sm text-slate-400">
                      {[job.location, job.job_type, job.source].filter(Boolean).join(" · ")}
                    </p>
                    {typeof job.matchPercentage === "number" && (
                      <div className="mt-5">
                        <p className="text-sm font-semibold text-emerald-300">
                          {job.matchPercentage}% match
                        </p>

                        {job.matchedSkills && job.matchedSkills.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              Matching skills
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {job.matchedSkills.map((skill) => (
                                <span
                                  key={skill}
                                  className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-200"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {job.missingSkills && job.missingSkills.length > 0 && (
                          <p className="mt-3 text-sm text-slate-400">
                            Other requested skills: {job.missingSkills.join(", ")}
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Job result pages" className="mt-6 flex justify-between">
              <button disabled={data.page <= 1} onClick={() => pageTo(data.page - 1)} className="rounded border border-white/10 px-4 py-2 disabled:opacity-40">Previous</button>
              <span className="text-sm text-slate-400">Page {data.page} of {pages}</span>
              <button disabled={data.page >= pages} onClick={() => pageTo(data.page + 1)} className="rounded border border-white/10 px-4 py-2 disabled:opacity-40">Next</button>
            </nav>
          )}
        </section>
      )}
    </main>
  );
}

export default function JobsPage() {
  return <Suspense fallback={<main className="min-h-dvh bg-slate-950 p-10 text-slate-400">Loading search…</main>}><JobSearch /></Suspense>;
}