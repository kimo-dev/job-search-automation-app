import { NotFoundException } from "@/exceptions/notFoundException";
import { Role } from "@/generated/prisma/enums";
import { IsAuthenticated } from "@/middlewares/isAuthenticated";
import { UserService } from "@/services/user-service";
import logger from "@/utils/logger";
import { NextRequest, NextResponse } from "next/server";

export const DELETE = IsAuthenticated<RouteContext<"/api/users/cv/[cvId]">>(async (req: NextRequest, user, context) => {
    try {
        const { cvId } = await context.params;
        if (!cvId) {
            return NextResponse.json({ success: false, error: "CV ID is required" }, { status: 400 });
        }
        await UserService.deleteUserMetadata(user.userId, cvId);
        return NextResponse.json({ success: true,  message: "CV Metada deleted successfully" }, { status: 200 });
    } catch (error) {
        if (error instanceof NotFoundException) {
            logger.warn("Attempted to delete a non-existing CV metadata:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 404 })
        }
        logger.error("Error occurred while deleting user CV metadata:", error);
        return NextResponse.json({ success: false, error: "Something went wrong while Deleting CV Metadata." }, { status: 500 });
    }

}, [Role.USER])