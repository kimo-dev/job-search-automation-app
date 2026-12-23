"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-950 px-6 text-slate-100">
      <section className="max-w-lg text-center">
        <h1 className="text-3xl font-semibold text-white">Something went wrong</h1>
        <p className="mt-3 text-slate-400">The page couldn’t be loaded. Try again or return to the app.</p>
        <button onClick={reset} className="mt-7 rounded-lg bg-indigo-500 px-4 py-3 font-semibold text-white">Try again</button>
      </section>
    </main>
  );
}