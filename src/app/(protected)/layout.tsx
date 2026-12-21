import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifiyToken } from "@/lib/auth";
import {
  InvalidTokenException,
  TokenExpiredException,
} from "@/exceptions/http/AuthenticationException";
import { ProtectedNav } from "@/components/Nav";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/login");

  let user;
  try {
    user = verifiyToken(token);
  } catch (error) {
    if (error instanceof InvalidTokenException || error instanceof TokenExpiredException) {
      redirect("/login");
    }
    throw error;
  }

  if (user.role.toLowerCase() !== "user") redirect("/unauthorized");

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100">
      <ProtectedNav />
      {children}
    </div>
  );
}