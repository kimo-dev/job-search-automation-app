import { getAuthenticatedUser } from "@/lib/auth";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileNavigation from "@/components/dashboard/MobileNavigation";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    // const user = await getAuthenticatedUser().catch(() => null);
    // console.log("Authenticated user:", user);

    // if (!user) {
    //     redirect("/login");
    // }

    return (
        <div className="flex min-h-screen border-white/10 bg-slate-950">
            <DashboardSidebar />

            <div className="flex min-w-0 flex-1 flex-col">
                <DashboardHeader email={"test@test.com"} />

                <MobileNavigation />

                <main className="flex-1 p-5 sm:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}