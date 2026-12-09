import { IsAuthenticated } from "@/middlewares/isAuthenticated";
import { JobsService } from "@/services/jobs-service";
import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";


// schedule a cron job on the server to run this endpoint once a day for cleanup
export async function GET(request: NextRequest) {
    const secret = process.env.CRON_SECRET;
    const authorization = request.headers.get("authorization");

    if (!secret || !authorization?.startsWith("Bearer ")) {
        return NextResponse.json(
            { success: false, error: "Unauthorized" },
            { status: 401 },
        );
    }

    const providedSecret = authorization.slice("Bearer ".length);
    const expected = Buffer.from(secret);
    const provided = Buffer.from(providedSecret);

    if (
        expected.length !== provided.length ||
        !timingSafeEqual(expected, provided)
    ) {
        return NextResponse.json(
            { success: false, error: "Unauthorized" },
            { status: 401 },
        );
    }
    try {
        const deletedCount = await JobsService.cleanupExpiredJobSearchCache();

        return NextResponse.json({
            success: true,
            deletedCount,
            message:"Cached jobs clean up completed successfully"
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: "Cache cleanup failed" },
            { status: 500 },
        );
    }
};