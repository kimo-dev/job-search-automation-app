import { AppException } from "@/exceptions/AppExceptions";
import { FileCleanupException } from "@/exceptions/fileCleanupException";
import { NotFoundException } from "@/exceptions/notFoundException";
import { Role } from "@/generated/prisma/enums";
import { IsAuthenticated } from "@/middlewares/isAuthenticated";
import { UserService } from "@/services/user-service";
import { DocumentSchemaValidation } from "@/types/file";
import logger from "@/utils/logger";
import { NextRequest, NextResponse } from "next/server";


export const GET = IsAuthenticated(async (_req: NextRequest, user) => {
    try {
        const userCV = await UserService.getUserCV(user.userId);

        return NextResponse.json({ success: true, data: userCV, message: "CV metadata retrieved" }, { status: 200 });
    } catch (error: any) {
        if(error instanceof NotFoundException){
            logger.warn("Attempted to fetch CV metadata for a user without a CV:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: 404 });
        }
        logger.error("Error occurred while fetching user CV metadata:", error);
        return NextResponse.json({ success: false, error: "Something went wrong. Failed to get the CV metadata!" }, { status: 500 });
    }
}, [Role.USER]);

export const POST = IsAuthenticated(async (req: NextRequest, user) => {
    try {
        const formData = await req.formData();
        const file = formData.get("cv_file");
        
        const parsedData = DocumentSchemaValidation.safeParse({
            cv_file: file
        });
        if(!(file instanceof File)){
            return NextResponse.json({
                success: false,
                error: "A file is required in the file field",
                
            }, { status: 400 });
        }
        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                error: parsedData.error.issues.flat()
            }, { status: 400 });
        }
        const result = await UserService.uploadAndParse(file, user.userId);
        return NextResponse.json({ success: true, data: result, message: "CV metadata retrieved"}, { status: 201 });
    } catch (error) {
        if( error instanceof FileCleanupException){
            logger.error("CV processing failed and the uploaded file could not be deleted:", error);
            return NextResponse.json({ success: false, error: "CV proccessing failed and the uploaded file could not be deleted" }, { status: error.statusCode });
        }
        if(error instanceof AppException){
            logger.warn("CV processing failed:", error.message);
            return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode});
        }
        logger.error("Error occurred while uploading CV:", error);
        return NextResponse.json({ success: false, error: "Something went wrong. Failed to upload the file!" }, { status: 500 });
    }
}, [Role.USER]);