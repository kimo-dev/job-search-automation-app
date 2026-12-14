import { MaxJobResultsReachedException } from "@/exceptions/MaxJobResultsReachedException";
import { MissingDataSetIdentifierException } from "@/exceptions/MissingDataSetIdentifierException";
import { MissingTokenException } from "@/exceptions/MissingTokenException";
import { Role } from "@/generated/prisma/enums";
import { IsAuthenticated } from "@/middlewares/isAuthenticated";
import { JobsService } from "@/services/jobs-service";
import { jobSearchQuerySchema } from "@/types/job";
import logger from "@/utils/logger";
import { NextRequest, NextResponse } from "next/server";

export const GET = IsAuthenticated(async (req: NextRequest, user) => {
    try {
        const searchParams = req.nextUrl.searchParams;
        const parsedData = jobSearchQuerySchema.safeParse(Object.fromEntries(searchParams));

        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                error: parsedData.error.issues.flat()
            }, { status: 400 });
        }
        const jobs = await JobsService.search(parsedData.data, user.userId);
        return NextResponse.json({ success: true, jobs,  message:"Jobs retrieved successfully"}, { status: 200});
    } catch (error) {
        if(error instanceof MaxJobResultsReachedException) {
            logger.warn("Max job results reached:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 422 });
        }
        if(error instanceof MissingDataSetIdentifierException) {
            logger.warn("Missing dataset identifier:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 502 });
        }
        if(error instanceof MissingTokenException) {
            logger.warn("Missing token:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }
        logger.error("Error occurred while fetching jobs from external API:", error);
        return NextResponse.json({ success: false, error: "Something went wrong. Error fetching jobs from external API" }, { status: 500 });
    }
}, [Role.USER]);