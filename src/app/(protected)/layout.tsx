import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser, verifiyToken } from "@/lib/auth";
import { ProtectedNav } from "@/components/Nav";
import { connection } from "next/server";


export async function ProtectedContent({
    children,
}: {
    children: ReactNode;
}) {
  // await connection();
  //   const user = await getAuthenticatedUser();
  //   if (!user) {
  //       redirect("/login");
  //   }

    return (
        <div className="min-h-dvh bg-slate-950 text-slate-100">
            <ProtectedNav />
            {children}
        </div>
    );
}

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-slate-100">Loading...</div>}>
      <ProtectedContent>{children}</ProtectedContent>
    </Suspense>
  );
}






