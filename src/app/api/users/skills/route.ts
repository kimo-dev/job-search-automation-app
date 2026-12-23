import { AlreadyExistsException } from "@/exceptions/AlreadyExistsException";
import { Role } from "@/generated/prisma/enums";
import { IsAuthenticated } from "@/middlewares/isAuthenticated";
import { UserService } from "@/services/user-service";
import { createSkillValidationSchema } from "@/types/user";
import logger from "@/utils/logger";
import { NextRequest, NextResponse } from "next/server";

export const GET = IsAuthenticated(async (_req: NextRequest, user) => {
    try {
        const skills = await UserService.getAllSkills(user.userId);

        return NextResponse.json({ success: true, data: skills, message: "Skills retrieved successfully" }, { status: 200 });
    } catch (error: any) {
        logger.error("Error occurred while fetching user skills:", error);
        return NextResponse.json({ success: false, error: "Something went wrong. Failed to get the skills!" }, { status: 500 });
    }
}, [Role.USER]);



export const POST = IsAuthenticated(async (req: NextRequest, user) => {

    try {
        const body = await req.json();
        const parsedData = createSkillValidationSchema.safeParse(body);
        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                error: parsedData.error.issues.flat()
            }, { status: 400 });
        }
        const skill = await UserService.addSkill(user.userId, parsedData.data);
        return NextResponse.json({ success: true, skill, message: "Skill added successfully" }, { status: 201 });
    } catch (error: any) {
        if (error instanceof AlreadyExistsException) {
            logger.warn("Attempted to add an already existing skill:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 409 });
        }
        logger.error("Error occurred while adding user skill:", error);
        return NextResponse.json({ success: false, error: "Something went wrong. Failed to add the skill!" }, { status: 500 });
    }
}, [Role.USER]);