"use client";

import { apiRequest, ApiError, redirectToLogin } from "@/lib/auth-client";
import { Cv, CVResourceResponse } from "@/types/client.types";
import { useEffect, useState, SubmitEvent } from "react";


type UploadResult = { parsed_data?: { title?: string; position?: string; skills?: string[] } };

export default function CvPage() {
  const [cv, setCv] = useState<Cv | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [parsed, setParsed] = useState<UploadResult["parsed_data"]>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    try {
       const result = await apiRequest<CVResourceResponse<Cv>>("/users/cv");
       console.log("result", result);
      setCv(result.data ?? null);
    } catch (error) {
      console.error("Error loading CV:", error);
      if (error instanceof ApiError && error.status === 404) setCv(null);
      else if (error instanceof ApiError && error.status === 401) redirectToLogin();
      else setError(error instanceof Error ? error.message : "Could not load CV.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function upload(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!file) return setError("Choose a PDF or DOCX file.");
    if (file.size > 10 * 1024 * 1024) return setError("File must be 10 MB or smaller.");

    setBusy(true);
    const form = new FormData();
    form.append("cv_file", file);
    try {
      const result = await apiRequest<UploadResult>("/users/cv", { method: "POST", body: form });
      console.log("result", result);
      setParsed(result.parsed_data);
      setFile(null);
      setNotice("CV uploaded and parsed. Parsed data is a suggestion and was not saved to your profile.");
      await load();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) return redirectToLogin();
      setError(caught instanceof Error ? caught.message : "Could not upload CV.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm("Delete your uploaded CV?")) return;
    setBusy(true);
    try {
      await apiRequest(`/users/cv/${cv?.id}`, { method: "DELETE" });
      setCv(null);
      setParsed(undefined);
      setNotice("CV deleted.");
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) return redirectToLogin();
      setError(caught instanceof Error ? caught.message : "Could not delete CV.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-semibold text-white">Your CV</h1>
      <p className="mt-2 text-slate-400">Upload a PDF or DOCX file up to 10 MB.</p>
      {error && <p role="alert" className="mt-5 text-sm text-red-300">{error}</p>}
      {notice && <p role="status" className="mt-5 text-sm text-emerald-300">{notice}</p>}
      {loading ? <p className="mt-7 text-slate-400">Loading…</p> : cv ? (
        <section className="mt-7 rounded-xl border border-white/10 bg-slate-900 p-5">
          <h2 className="font-medium text-white">{cv.fileName ?? "Uploaded CV"}</h2>
          {cv.fileSize != null && <p className="mt-2 text-sm text-slate-400">{(cv.fileSize / 1048576).toFixed(2)} MB</p>}
          {cv.parsedAt && <p className="mt-1 text-sm text-slate-400">Parsed {new Date(cv.parsedAt).toLocaleDateString()}</p>}
          <button disabled={busy} onClick={() => void remove()} className="mt-5 rounded-lg border border-red-400/30 px-4 py-2 text-red-300 disabled:opacity-60">Delete CV</button>
        </section>
      ) : (
        <form onSubmit={upload} className="mt-7 rounded-xl border border-white/10 bg-slate-900 p-5">
          <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block w-full text-sm text-slate-300" />
          <button disabled={busy || !file} className="mt-5 rounded-lg bg-indigo-500 px-5 py-3 font-semibold text-white disabled:opacity-60">{busy ? "Uploading…" : "Upload CV"}</button>
        </form>
      )}
      {parsed && <section className="mt-6 rounded-xl border border-white/10 bg-slate-900 p-5"><h2 className="font-medium text-white">Parsed suggestions</h2><p className="mt-3 text-sm text-slate-300">{parsed.title ?? parsed.position ?? ""}</p>{parsed.skills?.length ? <p className="mt-2 text-sm text-slate-300">Skills: {parsed.skills.join(", ")}</p> : null}</section>}
    </main>
  );
}