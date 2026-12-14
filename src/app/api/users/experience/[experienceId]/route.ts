import { NotFoundException } from "@/exceptions/notFoundException";
import { Role } from "@/generated/prisma/enums";
import { IsAuthenticated } from "@/middlewares/isAuthenticated";
import { UserService } from "@/services/user-service";
import {  updateUserExperienceValidationSchema } from "@/types/user";
import logger from "@/utils/logger";
import { NextRequest, NextResponse } from "next/server";
export const PUT = IsAuthenticated<RouteContext<"/api/users/experience/[experienceId]">>(async (req: NextRequest, user, context) => {
    try {
        const { experienceId } = await context.params;
        if (!experienceId) {
            return NextResponse.json({ success: false, error: "Experience ID is required" }, { status: 400 });
        }
        const body = await req.json();
        const parsedData = updateUserExperienceValidationSchema.safeParse(body);
        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                error: parsedData.error.issues.flat()
            }, { status: 400 });
        }

        const experience = await UserService.updateUserExperience(user.userId, experienceId, parsedData.data);
        return NextResponse.json({ success: true, experience, message: "Experience updated successfully" }, { status: 200 });

    } catch (error) {
        if (error instanceof NotFoundException) {
            logger.warn("Attempted to update a non-existing experience:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 404 })
        }
        logger.error("Error occurred while updating user experience:", error);
        return NextResponse.json({ success: false, error: "Something went wrong while updating the experience." }, { status: 500 });
    }
}, [Role.USER])

export const DELETE = IsAuthenticated<RouteContext<"/api/users/experience/[experienceId]">>(async (req: NextRequest, user, context) => {
    try {
        const { experienceId } = await context.params;
        if (!experienceId) {
            return NextResponse.json({ success: false, error: "Experience ID is required" }, { status: 400 });
        }
        await UserService.deleteUserExperience(user.userId, experienceId);
        return NextResponse.json({ success: true,  message: "Experience deleted successfully" }, { status: 200 });
    } catch (error) {
        if (error instanceof NotFoundException) {
            logger.warn("Attempted to delete a non-existing experience:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 404 })
        }
        logger.error("Error occurred while deleting user experience:", error);
        return NextResponse.json({ success: false, error: "Something went wrong while deleting the experience." }, { status: 500 });
    }

}, [Role.USER])