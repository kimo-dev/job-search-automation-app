import { UniqueConstraintException } from "@/exceptions/uniqueConstraintException";
import { Prisma } from "@/generated/prisma/client";
import { AuthService } from "@/services/auth-service";
import { registerUserValidationSchema } from "@/types/auth";
import logger from "@/utils/logger";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const body = await req.json();
    const parsedData = registerUserValidationSchema.safeParse(body);
    if (!parsedData.success) {
        return NextResponse.json({
            success: false,
            error: parsedData.error.issues.flat()
        }, { status: 400 });
    }
    try {
        const user = await AuthService.registerUser(parsedData.data);
        return NextResponse.json({ success: true, message: "User registered successfully", user: user }, { status: 201 })
    } catch (error: any) {
        if (error instanceof UniqueConstraintException) {
            logger.warn("Attempted to register a user with an already existing email:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 400 })
        }
        logger.error("Error occurred while registering user:", error);
        return NextResponse.json({ success: false, error: "Something went wrong while creating your account." }, { status: 500 });
    }
}