"use client";
import { AuthCard } from "@/components/auth-card";
import { AuthApiError, postAuth, safeRedirectPath } from "@/lib/auth-client";
import { LoginResponse } from "@/types/client.types";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, SubmitEvent  } from "react";



function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);


    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsLoading(true);
        setError("");
        try {
            const result = await postAuth<LoginResponse>("/auth/login", { email, password });
            if (!result?.success || !result.user) {
                throw new Error("The server returned an unexpected login response.");
            }
            // router.replace(safeRedirectPath(searchParams.get("next")) ?? "/jobs");
            router.replace("/dashboard");
            router.refresh();
        } catch (error) {
            if (error instanceof AuthApiError && error.status === 401) {
                setPassword("");
                setError("Email or password is incorrect.");
            } else if (error instanceof Error) {
                setError(error.message);
            } else {
                setError("Could not connect. Check your connection and try again.");
            }
        } finally {
            setIsLoading(false);
        }
    }
    return (
        <AuthCard
            title="Welcome back"
            description="Sign in to continue your job search"
            footer={
                <>
                    Don&apos;t have an account?{" "}
                    <a className="font-medium text-indigo-300 hover:text-indigo-200" href="/register">
                        Create an account
                    </a>
                </>
            }
        >
            <form className="space-y-5" onSubmit={handleSubmit}>
                {error && (
                    <p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                        {error}
                    </p>
                )}

                <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-200">
                        Email
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-slate-950/70 px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                        placeholder="you@example.com"
                    />
                </div>

                <div>
                    <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-200">
                        Password
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-slate-950/70 px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                        placeholder="Enter your password"
                    />
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full rounded-lg bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isLoading ? "Signing in..." : "Sign in"}
                </button>
            </form>
        </AuthCard>
    );
}

function LoginFallback() {
  return (
    <AuthCard title="Welcome back" description="Loading sign-in form..." footer={null}>
      <div className="h-48 animate-pulse rounded-lg bg-white/5" />
    </AuthCard>
  );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<LoginFallback />}>
            <LoginForm />
        </Suspense>
    )
}