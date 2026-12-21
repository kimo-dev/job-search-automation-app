"use client";

import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/auth-card";
import { RegisterResponse } from "@/types/client.types";
import { apiRequest } from "@/lib/auth-client";
import Link from "next/link";


export default function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await apiRequest<RegisterResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          password,
        }),
      });
      if (!result?.success || !result.user) {
        throw new Error("The server returned an unexpected registration response.");
      }

      setPassword("");
      setAccountCreated(true);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not connect. Check your connection and try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthCard
      title={accountCreated ? "Account created" : "Create your account"}
      description={
        accountCreated
          ? "Your account was created successfully. You can now sign in."
          : "Create an account to get started with your job search."
      }
      footer={
        accountCreated ? (
          <Link className="font-medium text-indigo-300 hover:text-indigo-200" href="/login">
            Continue to sign in
          </Link>
        ) : (
          <>
            Already have an account?{" "}
            <Link className="font-medium text-indigo-300 hover:text-indigo-200" href="/login">
              Sign in
            </Link>
          </>
        )
      }
    >
      {accountCreated ? (
        <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
          Your account was created. Sign in when you&apos;re ready.
        </div>
      ) : (
        <form className="space-y-5" onSubmit={handleSubmit}>
          {error && (
            <p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="first_name" className="mb-2 block text-sm font-medium text-slate-200">
                First name
              </label>
              <input
                id="first_name"
                name="first_name"
                autoComplete="given-name"
                required
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-slate-950/70 px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                placeholder="John"
              />
            </div>

            <div>
              <label htmlFor="last_name" className="mb-2 block text-sm font-medium text-slate-200">
                Last name
              </label>
              <input
                id="last_name"
                name="last_name"
                autoComplete="family-name"
                required
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-slate-950/70 px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                placeholder="Doe"
              />
            </div>
          </div>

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
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-slate-950/70 px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
              placeholder="At least 8 characters"
            />
            <p className="mt-2 text-xs text-slate-500">Use at least 8 characters with a mix of letters, numbers, and special characters.</p>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Creating account..." : "Create account"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}