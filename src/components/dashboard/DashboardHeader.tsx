import LogoutButton from "./LogoutButton";

interface DashboardHeaderProps {
    email: string;
}

export default function DashboardHeader({ email }: DashboardHeaderProps) {
    return (
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
            <div>
                <h1 className="text-lg font-semibold text-slate-900">
                    Job Search Workspace
                </h1>
                <p className="hidden text-sm text-slate-500 sm:block">
                    Manage your job search in one place.
                </p>
            </div>

            <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                    <p className="text-sm font-medium text-slate-800">
                        {email}
                    </p>
                    <p className="text-xs text-slate-500">
                        Your account
                    </p>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                    {email.charAt(0).toUpperCase()}
                </div>

                <LogoutButton />
            </div>
        </header>
    );
}