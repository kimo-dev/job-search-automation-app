import { AuthenticationFailedException } from "@/exceptions/http/AuthenticationException";
import { NotFoundException } from "@/exceptions/notFoundException";
import { Role } from "@/generated/prisma/enums";
import { IsAuthenticated } from "@/middlewares/isAuthenticated";
import { UserService } from "@/services/user-service";
import { UserProfileVlidationSchema } from "@/types/user";
import logger from "@/utils/logger";
import { NextRequest, NextResponse } from "next/server";

export const GET = IsAuthenticated(async (_req: NextRequest, user) => {
    try {
        const profile = await UserService.getProfile(user.userId);

        return NextResponse.json({ success: true, data: profile, message: "User profile retreived successfully" }, { status: 200 });
    } catch (error: any) {
        logger.error("Error occurred while fetching user profile:", error);
        if (error instanceof NotFoundException) {
            return NextResponse.json({ success: false,  error: error.message }, { status: 404 })
        }
        return NextResponse.json({ success: false, error: "Something went wrong. Failed to get the profile!" }, { status: 500 });

    }
}, [Role.USER]);

export const PUT = IsAuthenticated(async (req: NextRequest, user) => {
    
        const body = await req.json();
        const parsedData = UserProfileVlidationSchema.safeParse(body);
        if (!parsedData.success) {
        return NextResponse.json({
            success: false,
            error: parsedData.error.issues.flat()
        }, { status: 400 });
    }
    try {
        const profile = await UserService.updateProfile(user.userId, parsedData.data);
        return NextResponse.json({
            success: true,
            message: "User profile updated successfully",
            data: profile,
        }, { status: 200 });
    } catch (error) {
        if( error instanceof NotFoundException ) {
            logger.warn("Attempted to update a non-existing profile:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 404} )
        }
        logger.error("Error occurred while updating user profile:", error);
        return NextResponse.json({ success: false, error: "Something went wrong while updating your profile." }, { status: 500 });
    }
}, [Role.USER]);

