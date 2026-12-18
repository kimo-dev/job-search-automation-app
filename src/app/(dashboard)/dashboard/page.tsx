export default function DashboardPage() {
    return (
        <div className="mx-auto max-w-7xl space-y-8">
            <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    Welcome to your dashboard
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    Your job search journey starts here.
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        title: "Jobs discovered",
                        description: "Jobs you've found through your searches.",
                    },
                    {
                        title: "Matching jobs",
                        description: "Jobs matching your professional skills.",
                    },
                    {
                        title: "Uploaded CVs",
                        description: "Manage your uploaded resumes.",
                    },
                    {
                        title: "Profile",
                        description: "Complete your professional profile.",
                    },
                ].map((item) => (
                    <div
                        key={item.title}
                        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                        <h3 className="font-semibold text-slate-800">
                            {item.title}
                        </h3>

                        <p className="mt-3 text-sm leading-6 text-slate-500">
                            {item.description}
                        </p>
                    </div>
                ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900">
                    Get started
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                    Start by uploading your CV and completing your professional profile.
                </p>
            </div>
        </div>
    );
}