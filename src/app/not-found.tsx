import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-950 px-6 text-slate-100">
      <section className="text-center">
        <p className="text-sm font-semibold text-indigo-300">404</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">Page not found</h1>
        <p className="mt-3 text-slate-400">That page doesn’t exist or may have moved.</p>
        <Link href="/" className="mt-7 inline-block rounded-lg bg-indigo-500 px-4 py-3 font-semibold text-white">Return home</Link>
      </section>
    </main>
  );
}