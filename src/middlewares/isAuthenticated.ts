import { AuthenticationFailedException } from "@/exceptions/http/AuthenticationException";
import { Role } from "@/generated/prisma/client";
import { getAuthenticatedUser } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";


export function IsAuthenticated<T>(fn: (req: NextRequest, user: NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>, context: T
) => Promise<NextResponse>, allowedRoles?: readonly Role[]) {
    return async (req: NextRequest, context: T) => {
        try {
            const user = await getAuthenticatedUser();
            if (!user) {
                return NextResponse.json({
                    success: false,
                    error: "Unauthorized",
                    message: "Authentication is required"
                }, { status: 401 });

            }
            if (allowedRoles && !allowedRoles.includes(user.role)) {
                return NextResponse.json(
                    { success: false, error: "Forbidden", message: "You do not have permission to access this resource" },
                    { status: 403 }
                );
            }
            return await fn(req, user, context);
        } catch (error) {
            if (error instanceof AuthenticationFailedException) {
                return NextResponse.json(
                    {
                        success: false,
                        error: "Unauthorized",
                        message: "Authentication failed"
                    },
                    { status: 401 }
                );
            }

            return NextResponse.json(
                {
                    success: false,
                    error: "Internal server error"
                },
                { status: 500 }
            );
        }
    }
}