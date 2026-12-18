import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Search for opportunities",
    description:
      "Find job listings with a search built around the roles and locations you care about.",
  },
  {
    number: "02",
    title: "Build your career profile",
    description:
      "Keep your skills and work experience together in one place.",
  },
  {
    number: "03",
    title: "Make your next move",
    description:
      "Spend less time organizing your search and more time finding your next role.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-dvh bg-slate-950 text-slate-100">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold text-white">
          <span className="grid size-9 place-items-center rounded-lg bg-indigo-500">
            J
          </span>
          Job Search
        </Link>

        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400"
          >
            Create account
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
        <div>
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
            Your next opportunity starts here
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Make your job search work for you.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">
            Search for opportunities and keep your skills and experience
            organized as you plan your next career move.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="rounded-lg bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:bg-indigo-400"
            >
              Get started
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/5"
            >
              I already have an account
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl shadow-black/20 sm:p-8">
          <p className="text-sm font-medium text-slate-400">A clearer path forward</p>
          <div className="mt-6 space-y-4">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="flex gap-4 rounded-xl border border-white/5 bg-slate-950/60 p-4"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-sm font-semibold text-indigo-300">
                  {feature.number}
                </span>
                <div>
                  <h2 className="font-medium text-white">{feature.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-400">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-7xl border-t border-white/10 px-6 py-6 text-sm text-slate-500 lg:px-8">
        Find your next opportunity.
      </footer>
    </main>
  );
}