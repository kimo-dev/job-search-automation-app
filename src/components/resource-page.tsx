"use client";
import { ApiError, apiRequest, redirectToLogin } from "@/lib/auth-client";
import { Field, ResourcePageProps, ResourceResponse } from "@/types/client.types";
import { SubmitEvent, useCallback, useEffect, useState } from "react";

type Resource = Record<string, unknown> & { id: string };
function blankValues(fields: Field[]) {
    return Object.fromEntries(
        fields.map((field) => [field.name, field.type === "checkbox" ? false : ""]),
    );
}

export function ResourcePage({ title, endpoint, fields }: ResourcePageProps) {
    const [items, setItems] = useState<Resource[]>([]);
    const [values, setValues] = useState<Record<string, string | boolean>>(
        blankValues(fields),
    );
    const [editingId, setEditingId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");


    const loadItems = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const data = await apiRequest<ResourceResponse<Resource>>(endpoint);
            setItems(Array.isArray(data.data) ? data.data : []);
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
                redirectToLogin();
                return;
            }
            setError(error instanceof Error ? error.message : "Could not load records.");
        } finally {
            setLoading(false);
        }
    }, [endpoint]);

    useEffect(() => {
        loadItems();
    }, [loadItems]);

    function beginEdit(item: Resource) {
        setEditingId(item.id);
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
                                : String(value),
                    ];
                }),
            ),
        );
        setError("");
    }

    function cancelEdit() {
        setEditingId(null);
        setValues(blankValues(fields));
        setError("");
    }

    async function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setSaving(true);
        setError("");

        const payload: Record<string, string | number | boolean> = {};
        for (const field of fields) {
            const value = values[field.name];
            if (field.type === "checkbox") {
                payload[field.name] = Boolean(value);
            } else if (typeof value === "string" && value.trim() !== "") {
                payload[field.name] =
                    field.type === "number" ? Number(value) : value.trim();
            }
        }

        try {
            const path =
                editingId === null ? endpoint : `${endpoint}/${editingId}`;
            await apiRequest(path, {
                method: editingId === null ? "POST" : "PUT",
                body: JSON.stringify(payload),
            });
            cancelEdit();
            await loadItems();
        } catch (caught) {
            if (caught instanceof ApiError && caught.status === 401) {
                redirectToLogin();
                return;
            }
            setError(caught instanceof Error ? caught.message : "Could not save this record.");
        } finally {
            setSaving(false);
        }
    }

    async function deleteItem(item: Resource) {
        if (!window.confirm(`Delete this ${title.toLowerCase()} record?`)) return;

        setError("");
        try {
            await apiRequest(`${endpoint}/${item.id}`, { method: "DELETE" });
            setItems((current) => current.filter((entry) => entry.id !== item.id));
            if (editingId === item.id) cancelEdit();
        } catch (caught) {
            if (caught instanceof ApiError && caught.status === 401) {
                redirectToLogin();
                return;
            }
            setError(caught instanceof Error ? caught.message : "Could not delete this record.");
        }
    }



    return (
        <main className="mx-auto max-w-5xl px-6 py-10">
            <h1 className="text-3xl font-semibold text-white">{title}</h1>

            {error && (
                <p role="alert" className="mt-5 rounded-lg border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                    {error}
                </p>
            )}

            <form onSubmit={submit} className="mt-7 space-y-4 rounded-xl border border-white/10 bg-slate-900 p-5">
                <h2 className="font-medium text-white">
                    {editingId === null ? `Add ${title.toLowerCase()}` : `Edit ${title.toLowerCase()}`}
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                    {fields.map((field) => (
                        <label
                            key={field.name}
                            className={`text-sm text-slate-300 ${field.type === "textarea" ? "sm:col-span-2" : ""
                                }`}
                        >
                            {field.type === "checkbox" ? (
                                <span className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={Boolean(values[field.name])}
                                        onChange={(event) =>
                                            setValues((current) => ({
                                                ...current,
                                                [field.name]: event.target.checked,
                                            }))
                                        }
                                        className="size-4 accent-indigo-500"
                                    />
                                    {field.label}
                                </span>
                            ) : field.type === "textarea" ? (
                                <>
                                    {field.label}
                                    <textarea
                                        required={field.required}
                                        value={String(values[field.name] ?? "")}
                                        onChange={(event) =>
                                            setValues((current) => ({
                                                ...current,
                                                [field.name]: event.target.value,
                                            }))
                                        }
                                        rows={4}
                                        className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2.5 text-white outline-none focus:border-indigo-400"
                                    />
                                </>
                            ) : field.type === "select" ? (
                                <>
                                    {field.label}
                                    <select
                                        required={field.required}
                                        value={String(values[field.name] ?? "")}
                                        onChange={(event) =>
                                            setValues((current) => ({
                                                ...current,
                                                [field.name]: event.target.value,
                                            }))
                                        }
                                        className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2.5 text-white outline-none focus:border-indigo-400"
                                    >
                                        <option value="">Select</option>
                                        {field.options?.map((option) => (
                                            <option key={option} value={option}>{option}</option>
                                        ))}
                                    </select>
                                </>
                            ) : (
                                <>
                                    {field.label}
                                    <input
                                        type={field.type ?? "text"}
                                        required={field.required}
                                        value={String(values[field.name] ?? "")}
                                        onChange={(event) =>
                                            setValues((current) => ({
                                                ...current,
                                                [field.name]: event.target.value,
                                            }))
                                        }
                                        className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2.5 text-white outline-none focus:border-indigo-400"
                                    />
                                </>
                            )}
                        </label>
                    ))}
                </div>

                <div className="flex gap-3">
                    <button
                        disabled={saving}
                        className="rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400 disabled:opacity-60"
                    >
                        {saving ? "Saving..." : editingId === null ? "Add record" : "Save changes"}
                    </button>
                    {editingId !== null && (
                        <button type="button" onClick={cancelEdit} className="px-4 py-2.5 text-sm text-slate-300 hover:text-white">
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <section className="mt-9 space-y-3">
                <h2 className="text-xl font-semibold text-white">Your {title.toLowerCase()}</h2>

                {loading ? (
                    <p className="text-sm text-slate-400">Loading...</p>
                ) : items.length === 0 ? (
                    <p className="rounded-xl border border-white/10 bg-slate-900 p-5 text-sm text-slate-400">
                        No {title.toLowerCase()} records yet.
                    </p>
                ) : (
                    items.map((item) => (
                        <article key={item.id} className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-white/10 bg-slate-900 p-5">
                            <div>
                                {fields.map((field) => {
                                    const value = item[field.name];
                                    if (value == null || value === "") return null;
                                    if (field.type === "checkbox") {
                                        return value ? (
                                            <p key={field.name} className="text-sm text-slate-300">{field.label}</p>
                                        ) : null;
                                    }
                                    return (
                                        <p key={field.name} className="text-sm text-slate-300">
                                            <span className="font-medium text-white">{field.label}:</span>{" "}
                                            {String(value)}
                                        </p>
                                    );
                                })}
                            </div>
                            <div className="flex gap-3 text-sm">
                                <button onClick={() => beginEdit(item)} className="text-indigo-300 hover:text-indigo-200">
                                    Edit
                                </button>
                                <button onClick={() => void deleteItem(item)} className="text-red-300 hover:text-red-200">
                                    Delete
                                </button>
                            </div>
                        </article>
                    ))
                )}
            </section>
        </main>
    );
}