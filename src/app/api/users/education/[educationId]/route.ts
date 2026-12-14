import { AlreadyExistsException } from "@/exceptions/AlreadyExistsException";
import { NotFoundException } from "@/exceptions/notFoundException";
import { Role } from "@/generated/prisma/enums";
import { IsAuthenticated } from "@/middlewares/isAuthenticated";
import { UserService } from "@/services/user-service";
import { updateUserEducationValidationSchema } from "@/types/user";
import logger from "@/utils/logger";
import { NextRequest, NextResponse } from "next/server";

export const PUT = IsAuthenticated<RouteContext<"/api/users/education/[educationId]">>(async (req: NextRequest, user, context) => {
    try {
        const { educationId } = await context.params;
        if (!educationId) {
            return NextResponse.json({ success: false, error: "Education ID is required" }, { status: 400 });
        }
        const body = await req.json();
        const parsedData = updateUserEducationValidationSchema.safeParse(body);
        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                error: parsedData.error.issues.flat()
            }, { status: 400 });
        }

        const education = await UserService.updateUserEducation(user.userId, educationId, parsedData.data);
        return NextResponse.json({ success: true, education, message: "Education updated successfully" }, { status: 200 });

    } catch (error) {

        if (error instanceof NotFoundException) {
            logger.warn("Attempted to update a non-existing education:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 404 })
        }
        if (error instanceof AlreadyExistsException) {
            logger.warn("Attempted to update an already existing education:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 409 })
        }
        logger.error("Error occurred while updating user education:", error);
        return NextResponse.json({ success: false, error: "Something went wrong while updating user education." }, { status: 500 });
    }
}, [Role.USER]);

export const DELETE = IsAuthenticated<RouteContext<"/api/users/education/[educationId]">>(async (req: NextRequest, user, context) => {
    try {
        const { educationId } = await context.params;
        if (!educationId) {
            return NextResponse.json({ success: false, error: "Education ID is required" }, { status: 400 });
        }
        await UserService.deleteUserEducation(user.userId, educationId);
        return NextResponse.json({ success: true,  message: "Education deleted successfully" }, { status: 200 });
    } catch (error) {
        if (error instanceof NotFoundException) {
            logger.warn("Attempted to delete a non-existing education:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 404 })
        }
        logger.error("Error occurred while deleting user education:", error);
        return NextResponse.json({ success: false, error: "Something went wrong while deleting user education." }, { status: 500 });
    }

}, [Role.USER])