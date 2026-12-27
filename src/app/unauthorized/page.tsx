import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-950 px-6 text-slate-100">
      <section className="max-w-lg text-center">
        <p className="text-sm font-semibold text-indigo-300">Access restricted</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">You can’t access this page</h1>
        <p className="mt-3 text-slate-400">Sign in with an account that has permission, or return to the start.</p>
        <div className="mt-7 flex justify-center gap-3">
          <Link href="/login" className="rounded-lg bg-indigo-500 px-4 py-3 font-semibold text-white">Sign in</Link>
          <Link href="/" className="rounded-lg border border-white/10 px-4 py-3">Home</Link>
        </div>
      </section>
    </main>
  );
}