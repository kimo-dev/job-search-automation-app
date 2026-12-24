import "server-only";
import { cookies } from "next/headers";
import { refreshToken, setTokenIntoCookie, verifiyToken } from "./auth";
import { cache } from "react";
import { redirect } from "next/navigation";

export const getSession = cache(async () =>  {
    const cookieStore = await cookies();
    let accessToken = cookieStore.get("access_token")?.value;
    const token_refresh = cookieStore.get("refresh_token")?.value;
    if (accessToken) {
        try {
            const payload = verifiyToken(accessToken);

            return {
                userId: payload.userId,
                email: payload.email,
                role: payload.role
            };
        } catch {
            
        }
    }

    if (!token_refresh) {
        return null;
    }

    try {

        const newToken = refreshToken(token_refresh!);
        await setTokenIntoCookie(newToken);
        accessToken = newToken;
        const  payload  = verifiyToken(accessToken);
        if (
            typeof payload.userId !== "string" ||
            typeof payload.email !== "string" ||
            typeof payload.role !== "string"
        ) {
            return null;
        }
        return {
            userId: payload.userId,
            email: payload.email,
            role: payload.role
        }
    } catch {
        cookieStore.delete("access_token");
        cookieStore.delete("refresh_token");

        return null;
    }
});

export const verifySession = async () => {
    const session = await getSession();
    console.log("session",session);
    if (!session) {
        redirect("/login");
    }

    return session;
};