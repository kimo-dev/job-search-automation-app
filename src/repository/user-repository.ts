import { AlreadyExistsException } from "@/exceptions/AlreadyExistsException";
import { CVAlreadyUploadedException } from "@/exceptions/cvAlreadyExistException";
import { NotFoundException } from "@/exceptions/notFoundException";
import { Prisma, UserCertification, UserCV, UserEducation, UserExperience, UserProfile, UserSkill } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { ParsedCvData } from "@/mappers/cv-mapper";
import { ReturnedSaveToStorageType } from "@/types/file";
import { createSkillSchema, createUserCertificationsSchema, createUserEducationSchema, createUserExperienceSchema, updateSkillSchema, updateUserCertificationsSchema, updateUserEducationSchema, updateUserExperienceSchema, UserProfileSchema } from "@/types/user";

export class UserRepository {

    static async findProfileById(userId: string): Promise<UserProfile> {
        const profile = await prisma.userProfile.findUnique({
            where: { userId }
        });
        if (!profile) {
            throw new NotFoundException(`Profile with this id was not found.`)
        }
        return profile;

    }

    static async updateProfile(userId: string, data: UserProfileSchema) {
        try {
            const profile = await prisma.userProfile.update({
                where: { userId },
                data: {
                    title: data.title,
                    position: data.position,
                    bio: data.bio,
                    yearsExp: data.yearsExp,
                    githubUrl: data.githubUrl,
                    linkedinUrl: data.linkedinUrl
                }
            });
            return profile;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
                throw new NotFoundException(
                    "Profile not found"
                );
            }

            throw error;
        }
    }

    static async getAllSkills(userId: string): Promise<UserSkill[]> {
        const skills = await prisma.userSkill.findMany({
            where: { userId }
        });
        return skills;
    }

    static async createSkill(userId: string, data: createSkillSchema): Promise<UserSkill> {
        try {
            const skill = await prisma.userSkill.create({
                data: {
                    userId: userId,
                    skillName: data.skill_name,
                    proficiency: data.proficiency ?? "beginner",
                    yearsExp: data.years_exp ?? 0
                }
            });
            return skill;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
                throw new AlreadyExistsException(
                    "This skill already exist"
                );
            }
            throw error;
        }
    }

    static async updateSkill(userId: string, skillId: string, data: updateSkillSchema) {
        try {
            const skill = await prisma.userSkill.update({
                where: { id: skillId, userId: userId },
                data: {
                    proficiency: data.proficiency,
                    yearsExp: data.years_exp,
                }
            });
            return skill;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
                throw new NotFoundException(
                    "Skill not found"
                );
            }
            throw error;
        }
    }

    static async deleteSkill(userId: string, skillId: string) {
        try {
            return await prisma.userSkill.delete({
                where: { id: skillId, userId: userId }
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
                throw new NotFoundException(
                    "Skill not found"
                );
            }
            throw error;
        }
    }

    static async getAllUsersExperiences(userId: string): Promise<UserExperience[]> {
        const experiences = await prisma.userExperience.findMany({
            where: { userId }
        });
        return experiences;
    }


    static async createUserExperience(userId: string, data: createUserExperienceSchema): Promise<UserExperience> {
        try {
            const userExperience = await prisma.userExperience.create({
                data: {
                    userId: userId,
                    jobTitle: data.job_title,
                    companyName: data.company_name,
                    startDate: data.start_date,
                    endDate: data.end_date,
                    description: data.description,
                    isCurrent: data.is_current ?? false
                }
            });
            return userExperience;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
                throw new AlreadyExistsException(
                    "This user experience already exist"
                );
            }
            throw error;
        }
    }

    static async updateUserExperience(userId: string, experienceId: string, data: updateUserExperienceSchema) {
        try {
            const experience = await prisma.userExperience.update({
                where: { id: experienceId, userId: userId },
                data: {
                    jobTitle: data.job_title,
                    companyName: data.company_name,
                    startDate: data.start_date,
                    endDate: data.end_date,
                    description: data.description,
                    isCurrent: data.is_current ?? false
                }
            });
            return experience;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
                throw new NotFoundException(
                    "Experience not found"
                );
            }
            throw error;
        }
    }


    static async deleteUserExperience(userId: string, experienceId: string) {
        try {
            return await prisma.userExperience.delete({
                where: { id: experienceId, userId: userId }
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
                throw new NotFoundException(
                    "Experience not found"
                );
            }
            throw error;
        }
    }

    static async getAllUserEducations(userId: string): Promise<UserEducation[]> {
        const userEducations = await prisma.userEducation.findMany({
            where: { userId }
        });
        return userEducations;
    }

    static async createUserEducation(userId: string, data: createUserEducationSchema): Promise<UserEducation> {
        try {
            const education = await prisma.userEducation.create({
                data: {
                    userId: userId,
                    degree: data.degree,
                    fieldOfStudy: data.field_of_study,
                    institution: data.institution,
                    description: data.description,
                    gradDate: data.grad_date
                }
            });
            return education;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
                throw new AlreadyExistsException(
                    "This user education already exist"
                );
            }
            throw error;
        }
    }


    static async updateUserEducation(userId: string, educationId: string, data: updateUserEducationSchema) {
        try {
            const education = await prisma.userEducation.update({
                where: { id: educationId, userId: userId },
                data: {
                    degree: data.degree,
                    fieldOfStudy: data.field_of_study,
                    institution: data.institution,
                    description: data.description,
                    gradDate: data.grad_date
                }
            });
            return education;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                switch (error.code) {
                    case "P2002":
                        throw new AlreadyExistsException(
                            "An education record with these details already exists."
                        );

                    case "P2025":
                        throw new NotFoundException(
                            "Education record not found."
                        );
                }
            }
            throw error;
        }
    }

    static async deleteUserEducation(userId: string, educationId: string) {
        try {
            return await prisma.userEducation.delete({
                where: { id: educationId, userId: userId }
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
                throw new NotFoundException(
                    "User education not found"
                );
            }
            throw error;
        }
    }

    static async getAllUserCertifications(userId: string): Promise<UserCertification[]> {
        const userCertifications = await prisma.userCertification.findMany({
            where: { userId }
        });
        return userCertifications;
    }


    static async createUserCertification(userId: string, data: createUserCertificationsSchema): Promise<UserCertification> {
        try {
            const certification = await prisma.userCertification.create({
                data: {
                    userId: userId,
                    certName: data.cert_name,
                    issuer: data.issuer,
                    issuedAt: data.issued_date
                }
            });
            return certification;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
                throw new AlreadyExistsException(
                    "This user certification already exist"
                );
            }
            throw error;
        }
    }

    static async updateUserCertification(userId: string, certificationId: string, data: updateUserCertificationsSchema) {
        try {
            const certification = await prisma.userCertification.update({
                where: { id: certificationId, userId: userId },
                data: {
                    certName: data.cert_name,
                    issuer: data.issuer,
                    issuedAt: data.issued_date,
                }
            });
            return certification;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                switch (error.code) {
                    case "P2002":
                        throw new AlreadyExistsException(
                            "A certification record with these details already exists."
                        );

                    case "P2025":
                        throw new NotFoundException(
                            "Certification record not found."
                        );
                }
            }
            throw error;
        }
    }

    static async deleteUserCertification(userId: string, certificationId: string) {
        try {
            return await prisma.userCertification.delete({
                where: { id: certificationId, userId: userId }
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
                throw new NotFoundException(
                    "User certification not found"
                );
            }
            throw error;
        }
    }

    static async checkAlreadyUploaded(userId: string): Promise<UserCV | null> {
        const userCV = await prisma.userCV.findFirst({
            where: { userId }
        });
        if (userCV) {
            throw new CVAlreadyUploadedException("You already uploaded a cv");
        }
        return null;

    }

    static async saveExtractedData(parsedData: ParsedCvData, fileInfo: ReturnedSaveToStorageType, userId: string): Promise<UserCV> {
        console.log("parseddata", parsedData);
        return await prisma.$transaction(async (tx) => {
            let savedCV: UserCV;
            try {
                savedCV = await tx.userCV.create({
                    data: {
                        userId: userId,
                        fileUrl: fileInfo.fileKey,
                        fileName: fileInfo.fileName,
                        fileSize: fileInfo.fileSize,
                    }
                });
            } catch (error) {
                if (
                    error instanceof Prisma.PrismaClientKnownRequestError &&
                    error.code === "P2002"
                ) {
                    throw new CVAlreadyUploadedException("You already uploaded a cv");
                }

                throw error;
            }
            await tx.userSkill.createMany({
                data: parsedData.skills.map((row) => ({
                    userId: userId,
                    cvId: savedCV.id,
                    skillName: row.skill_name,
                    proficiency: row.profiency ?? "beginner",
                    yearsExp: row.years_exp ?? 0
                })),
                skipDuplicates: true
            }),
                await tx.userExperience.createMany({
                    data: parsedData.experiences.map((row) => ({
                        userId: userId,
                        cvId: savedCV.id,
                        jobTitle: row.job_title ?? "Not Specified",
                        companyName: row.company_name ?? "Not Specified",
                        startDate: row.start_date,
                        endDate: row.end_date,
                        isCurrent: row.is_current ?? false,
                        description: row.description ?? ""
                    })),
                    skipDuplicates: true
                }),
                await tx.userEducation.createMany({
                    data: parsedData.educations.map((row) => ({
                        userId: userId,
                        cvId: savedCV.id,
                        degree: row.degree ?? "",
                        fieldOfStudy: row.field_of_study ?? "",
                        institution: row.institution ?? "",
                        description: row.description ?? "",
                        gradDate: row.grad_date,

                    })),
                    skipDuplicates: true
                }),
                await tx.userCertification.createMany({
                    data: parsedData.certifications.map((row) => ({
                        userId: userId,
                        cvId: savedCV.id,
                        certName: row.cert_name,
                        issuer: row.issuer ?? "",
                        issuedAt: row.issued_date
                    })),
                    skipDuplicates: true
                })
            return savedCV;

        });
    }

    static async getUserCV(userId: string): Promise<UserCV> {
        const userCV = await prisma.userCV.findFirst({
            where: {
                userId: userId,
            }
        });
        if (!userCV) {
            throw new NotFoundException(`Your cv was not found. Try uploading One`)
        }
        return userCV;

    }

    static async getUserCVById(userId: string, cvId: string): Promise<UserCV> {
        const userCV =  await prisma.userCV.findUnique({
            where: {
                id: cvId,
                userId,
            },
        });
        if (!userCV) {
            throw new NotFoundException(`Your cv was not found. Try uploading One`)
        }
        return userCV;
    }

    static async deleteUserMetadata(userId: string, cvId: string): Promise<string> {
            return await prisma.$transaction(async (tx) => {
                const cv = await tx.userCV.findFirst({
                    where: {
                        id: cvId,
                        userId,
                    },
                    select: {
                        fileUrl: true,
                    },
                });

                if (!cv) {
                    throw new NotFoundException("CV not found");
                }
               
                await tx.userSkill.deleteMany({
                    where: { userId, cvId }
                });
                await tx.userExperience.deleteMany({
                    where: { userId, cvId }
                });
                await tx.userEducation.deleteMany({
                    where: { userId, cvId }
                });
                await tx.userCertification.deleteMany({
                    where: { userId, cvId }
                });
                 await tx.userCV.delete({
                    where: { id: cvId, userId: userId }
                });

                return cv.fileUrl;
            });
       
    }


}