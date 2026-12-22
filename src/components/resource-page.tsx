"use client";

import { apiRequest, ApiError, redirectToLogin } from "@/lib/auth-client";
import { Field, ResourceResponse } from "@/types/client.types";
import { formatDate, toDateInputValue } from "@/utils/data";
import { useCallback, useEffect, useState, SubmitEvent } from "react";


type RecordItem = Record<string, unknown> & { id: string | number };

export function ResourcePage({ title, endpoint, fields }: { title: string; endpoint: string; fields: Field[] }) {
  const empty = () => Object.fromEntries(fields.map((f) => [f.name, f.type === "checkbox" ? false : ""]));
  const [items, setItems] = useState<RecordItem[]>([]);
  const [values, setValues] = useState<Record<string, string | boolean>>(empty);
  const [editing, setEditing] = useState<string | number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await apiRequest<ResourceResponse<RecordItem>>(endpoint);
      console.log("Fetched items:", result.data);
      setItems(result.data ?? []);
      setError("");
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) return redirectToLogin();
      setError(caught instanceof Error ? caught.message : "Could not load records.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => { void load(); }, [load]);

  function edit(item: RecordItem) {
    setEditing(item.id);
    setValues(
      Object.fromEntries(
        fields.map((field) => {
          const value = item[field.name];
          return [
            field.name,
            field.type === "checkbox"
              ? Boolean(value)
              : value == null
                ? ""
                : field.type === "date"
                  ? toDateInputValue(String(value))
                  : String(value),
          ];
        }),
      ),
    );
  }

  function cancel() {
    setEditing(null);
    setValues(empty());
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload: Record<string, string | number | boolean> = {};
    for (const field of fields) {
      const value = values[field.name];
      if (field.type === "checkbox") payload[field.name] = Boolean(value);
      else if (typeof value === "string" && value.trim()) {
        payload[field.name] = field.type === "number" ? Number(value) : value.trim();
      }
    }

    try {
      await apiRequest(editing === null ? endpoint : `${endpoint}/${editing}`, {
        method: editing === null ? "POST" : "PUT",
        body: JSON.stringify(payload),
      });
      cancel();
      await load();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) return redirectToLogin();
      setError(caught instanceof Error ? caught.message : "Could not save this record.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: RecordItem) {
    if (!window.confirm(`Delete this ${title.toLowerCase()} record?`)) return;
    try {
      await apiRequest(`${endpoint}/${item.id}`, { method: "DELETE" });
      setItems((current) => current.filter((record) => record.id !== item.id));
      if (editing === item.id) cancel();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) return redirectToLogin();
      setError(caught instanceof Error ? caught.message : "Could not delete this record.");
    }
  }

  const inputClass = "mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-3 text-white";

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-semibold text-white">{title}</h1>
      {error && <p role="alert" className="mt-5 text-sm text-red-300">{error}</p>}

      <form onSubmit={submit} className="mt-7 space-y-4 rounded-xl border border-white/10 bg-slate-900 p-5">
        <h2 className="font-medium text-white">{editing === null ? `Add ${title.toLowerCase()}` : "Edit record"}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <label key={field.name} className={`block text-sm text-slate-300 ${field.type === "textarea" ? "sm:col-span-2" : ""}`}>
              {field.type === "checkbox" ? (
                <span className="flex items-center gap-2">
                  <input type="checkbox" checked={Boolean(values[field.name])} onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.checked }))} />
                  {field.label}
                </span>
              ) : field.type === "textarea" ? (
                <>{field.label}<textarea required={field.required} rows={4} value={String(values[field.name] ?? "")} onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))} className={inputClass} /></>
              ) : field.type === "select" ? (
                <>{field.label}<select required={field.required} value={String(values[field.name] ?? "")} onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))} className={inputClass}><option value="">Select</option>{field.options?.map((option) => <option key={option}>{option}</option>)}</select></>
              ) : (
                <>{field.label}<input required={field.required} type={field.type ?? "text"} value={String(values[field.name] ?? "")} onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))} className={inputClass} /></>
              )}
            </label>
          ))}
        </div>
        <div className="flex gap-3">
          <button disabled={saving} className="rounded-lg bg-indigo-500 px-4 py-3 font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : editing === null ? "Add record" : "Save changes"}</button>
          {editing !== null && <button type="button" onClick={cancel} className="px-4 text-slate-300">Cancel</button>}
        </div>
      </form>

      <section className="mt-9 space-y-3">
        <h2 className="text-xl font-semibold text-white">Your {title.toLowerCase()}</h2>
        {loading ? <p className="text-slate-400">Loading…</p> : items.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-slate-900 p-5 text-slate-400">No records yet.</p>
        ) : items.map((item) => (
          <article key={item.id} className="flex flex-wrap justify-between gap-4 rounded-xl border border-white/10 bg-slate-900 p-5">
            <div>{fields.map((field) => {
              const value = item[field.name];
              if (value == null || value === "" || (field.type === "checkbox" && !value)) return null;
              return <p key={field.name} className="text-sm text-slate-300"><strong className="text-white">{field.label}:</strong> {field.type === "checkbox"
                ? "Yes"
                : field.type === "date"
                  ? formatDate(String(value))
                  : String(value)}</p>;
            })}</div>
            <div className="flex gap-4 text-sm">
              <button onClick={() => edit(item)} className="text-indigo-300">Edit</button>
              <button onClick={() => void remove(item)} className="text-red-300">Delete</button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}