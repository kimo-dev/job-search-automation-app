import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-dvh bg-slate-950 text-slate-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="font-semibold text-white">Job Search</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/login" className="text-slate-300 hover:text-white">Sign in</Link>
          <Link href="/register" className="rounded-lg bg-indigo-500 px-4 py-2 font-semibold text-white">Create account</Link>
        </nav>
      </header>
      <section className="mx-auto max-w-6xl px-6 py-24">
        <p className="font-semibold uppercase tracking-widest text-indigo-300">Your next opportunity starts here</p>
        <h1 className="mt-5 max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
          Make your job search work for you.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400">
          Search opportunities and keep your skills and experience organized as you plan your next career move.
        </p>
        <Link href="/register" className="mt-8 inline-block rounded-lg bg-indigo-500 px-5 py-3 font-semibold text-white">
          Get started
        </Link>
      </section>
    </main>
  );
}