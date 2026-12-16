import { AuthCardProps } from "@/types/client.types";

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
    return (
        <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-slate-950 px-4 py-12 text-slate-100">
            {/* <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" /> */}
            {/* <div className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" /> */}
            <section className="relative w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/80 p-7 shadow-2xl shadow-black/30 backdrop-blur sm:p-9">
                <a
                    href="/"
                    className="mb-8 inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-white"
                >
                    <span className="grid size-8 place-items-center rounded-lg bg-indigo-500 text-white">
                        J
                    </span>
                    Job Search
                </a>

                <h1 className="text-2xl font-semibold tracking-tight text-white">
                    {title}
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>

                <div className="mt-7">{children}</div>

                <div className="mt-7 border-t border-white/10 pt-5 text-center text-sm text-slate-400">
                    {footer}
                </div>
            </section>

        </main>
    );
}