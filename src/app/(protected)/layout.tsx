  import { Suspense, type ReactNode } from "react";
  import { ProtectedNav } from "@/components/Nav";

  export const instant = false;

  export async function ProtectedContent({
      children,
  }: {
      children: ReactNode;
  }) {
    console.log("Protected Layout");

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






