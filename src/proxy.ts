import { NextRequest, NextResponse } from "next/server";
import { refreshToken, setTokenIntoCookie, verifiyToken } from "./lib/auth";
import ms from "ms";
import appconfig from "@/config";


export async function proxy(request: NextRequest) {
    const accessToken = request.cookies.get("access_token")?.value;
    const refreshTokenCookie = request.cookies.get("refresh_token")?.value;

    if (accessToken) {
        try {
            verifiyToken(accessToken);
            return NextResponse.next();
        } catch {
            // Access token expired or invalid.
        }
    }

    // No refresh token available
    if (!refreshTokenCookie) {
        return redirectToLogin(request);
    }

    try {
        // Verify refresh token and generate a new access token
        const newAccessToken = refreshToken(refreshTokenCookie);

        const response = NextResponse.next();

        response.cookies.set("access_token", newAccessToken,
            {
                httpOnly: true,
                secure: appconfig.isProduction,
                maxAge: ms(appconfig.auth.tokenExpiration) / 1000,
                path: '/'
            });
        return response;
    } catch {
        return redirectToLogin(request);
    }
}

function redirectToLogin(request: NextRequest) {
    const loginUrl = new URL("/login", request.url);

    loginUrl.searchParams.set(
        "next",
        request.nextUrl.pathname + request.nextUrl.search
    );

    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete("access_token");
    response.cookies.delete("refresh_token");

    return response;
}

export const config = {
    matcher: ["/profile/:path*",
        "/settings/:path*",
        "/dashboard",
        "/jobs"
    ],
};