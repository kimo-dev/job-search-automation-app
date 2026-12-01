import { CVAlreadyUploadedException } from "@/exceptions/cvAlreadyExistException";
import { NotFoundException } from "@/exceptions/notFoundException";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { ParsedCvData } from "@/mappers/cv-mapper";
import { UserRepository } from "@/repository/user-repository";
import { ReturnedSaveToStorageType } from "@/types/file";

jest.mock("@/lib/prisma", () => ({
    prisma: {
        userCV: {
            findFirst: jest.fn(),
            findUnique: jest.fn(),
            create: jest.fn(),
            delete: jest.fn(),
        },
        userSkill: {
            createMany: jest.fn(),
            deleteMany: jest.fn(),
        },
        userExperience: {
            createMany: jest.fn(),
            deleteMany: jest.fn(),
        },
        userEducation: {
            createMany: jest.fn(),
            deleteMany: jest.fn(),
        },
        userCertification: {
            createMany: jest.fn(),
            deleteMany: jest.fn(),
        },
        $transaction: jest.fn(),
    },
}));



describe("User repository user cv function tests", () => {
    const mockUserId = "51e89c26-72ec-4e27-b606-a4899cbdce15";
    const mockCvId = "4837ff7a-9c92-4deb-95ef-1b6a08d28ade";

    const mockCV = {
        id: mockCvId,
        userId: mockUserId,
        fileUrl: "uploads/cv/resume.pdf",
        fileName: "resume.pdf",
        fileSize: 1024,
        parsedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockParsedData: ParsedCvData = {
        skills: [
            {
                skill_name: "JavaScript",
                profiency: "advanced",
                years_exp: 3,
            },
        ],
        experiences: [
            {
                job_title: "Software Engineer",
                company_name: "ABC Company",
                start_date: new Date("2022-01-01"),
                end_date: null,
                is_current: true,
                description: "Developed web applications",
            },
        ],
        educations: [
            {
                degree: "Bachelor",
                field_of_study: "Computer Science",
                institution: "University",
                description: "Computer Science degree",
                grad_date: new Date("2022-06-01"),
            },
        ],
        certifications: [
            {
                cert_name: "AWS Certified",
                issuer: "Amazon",
                issued_date: new Date("2023-01-01"),
            },
        ],
    };

    const mockFileInfo: ReturnedSaveToStorageType = {
        fileKey: "uploads/cv/resume.pdf",
        fileType: "pdf",
        fileName: "resume.pdf",
        fileSize: 1024,
        buffer: Buffer.from("CV content"),
    };
    const mockTx = {
        userCV: {
            create: jest.fn(),
            findFirst: jest.fn(),
            delete: jest.fn(),
        },
        userSkill: {
            createMany: jest.fn(),
            deleteMany: jest.fn(),
        },
        userExperience: {
            createMany: jest.fn(),
            deleteMany: jest.fn(),
        },
        userEducation: {
            createMany: jest.fn(),
            deleteMany: jest.fn(),
        },
        userCertification: {
            createMany: jest.fn(),
            deleteMany: jest.fn(),
        },
    };
    const mockInteractiveTransaction = () => {
        (prisma.$transaction as jest.Mock).mockImplementation(
            async (callback: (tx: typeof mockTx) => Promise<unknown>) => {
                if (typeof callback !== "function") {
                    throw new Error(
                        "Expected the repository to use an interactive transaction callback"
                    );
                }
                callback(mockTx)
            }
        );
    };

    beforeEach(() => {
        jest.clearAllMocks();

        Object.values(mockTx).forEach((model) => {
            Object.values(model).forEach((method) => {
                method.mockReset();
            });
        });
    });
    describe("check already uploaded function test", () => {
        it("should return null when a user have no uploaded cv", async () => {
            (prisma.userCV.findFirst as jest.Mock).mockResolvedValue(null);

            const result = await UserRepository.checkAlreadyUploaded(mockUserId);

            expect(prisma.userCV.findFirst).toHaveBeenCalledWith({
                where: {
                    userId: mockUserId
                }
            });
            expect(result).toBeNull();
        });
        it("should throw CVAlreadyUploadedException when CV already exists", async () => {
            (prisma.userCV.findFirst as jest.Mock).mockResolvedValue(mockCV);


            await expect(UserRepository.checkAlreadyUploaded(mockUserId)).rejects.toThrow(CVAlreadyUploadedException);
            expect(prisma.userCV.findFirst).toHaveBeenCalledWith({
                where: {
                    userId: mockUserId
                }
            });
        });
    });
    describe("save extracted data repository function test", () => {
        beforeEach(() => {
            mockTx.userCV.create.mockResolvedValue(mockCV);
            mockTx.userSkill.createMany.mockResolvedValue({ count: 1 });
            mockTx.userExperience.createMany.mockResolvedValue({ count: 1 });
            mockTx.userEducation.createMany.mockResolvedValue({ count: 1 });
            mockTx.userCertification.createMany.mockResolvedValue({ count: 1 });

            mockInteractiveTransaction();
        });
        it("creates the CV and extracted metadata in a transaction", async () => {
            const result = await UserRepository.saveExtractedData(
                mockParsedData,
                mockFileInfo,
                mockUserId
            );

            expect(prisma.$transaction).toHaveBeenCalledTimes(1);
            expect(prisma.$transaction).toHaveBeenCalledWith(
                expect.any(Function)
            );

            expect(mockTx.userCV.create).toHaveBeenCalledWith({
                data: {
                    userId: mockUserId,
                    fileUrl: mockFileInfo.fileKey,
                    fileName: mockFileInfo.fileName,
                    fileSize: mockFileInfo.fileSize,
                },
            });

            expect(mockTx.userSkill.createMany).toHaveBeenCalledWith({
                data: [
                    {
                        userId: mockUserId,
                        cvId: mockCvId,
                        skillName: "JavaScript",
                        proficiency: "advanced",
                        yearsExp: 3,
                    },
                ],
                skipDuplicates: true,
            });

            expect(mockTx.userExperience.createMany).toHaveBeenCalledWith({
                data: [
                    {
                        userId: mockUserId,
                        cvId: mockCvId,
                        jobTitle: "Software Engineer",
                        companyName: "ABC Company",
                        startDate: new Date("2022-01-01"),
                        endDate: null,
                        isCurrent: true,
                        description: "Developed web applications",
                    },
                ],
                skipDuplicates: true,
            });

            expect(mockTx.userEducation.createMany).toHaveBeenCalledWith({
                data: [
                    {
                        userId: mockUserId,
                        cvId: mockCvId,
                        degree: "Bachelor",
                        fieldOfStudy: "Computer Science",
                        institution: "University",
                        description: "Computer Science degree",
                        gradDate: new Date("2022-06-01"),
                    },
                ],
                skipDuplicates: true,
            });

            expect(mockTx.userCertification.createMany).toHaveBeenCalledWith({
                data: [
                    {
                        userId: mockUserId,
                        cvId: mockCvId,
                        certName: "AWS Certified",
                        issuer: "Amazon",
                        issuedAt: new Date("2023-01-01"),
                    },
                ],
                skipDuplicates: true,
            });

            expect(result).toEqual(mockCV);
        });
        it("uses fallback values for missing extracted fields", async () => {
            const parsedDataWithMissingValues = {
                skills: [
                    {
                        skill_name: "JavaScript",
                        profiency: null,
                        years_exp: null,
                    },
                ],
                experiences: [
                    {
                        job_title: null,
                        company_name: null,
                        start_date: new Date("2022-01-01"),
                        end_date: null,
                        is_current: null,
                        description: null,
                    },
                ],
                educations: [
                    {
                        degree: null,
                        field_of_study: null,
                        institution: null,
                        description: null,
                        grad_date: new Date("2022-06-01"),
                    },
                ],
                certifications: [
                    {
                        cert_name: "AWS Certified",
                        issuer: null,
                        issued_date: new Date("2023-01-01"),
                    },
                ],
            } as unknown as ParsedCvData;

            await UserRepository.saveExtractedData(
                parsedDataWithMissingValues,
                mockFileInfo,
                mockUserId
            );

            expect(mockTx.userSkill.createMany).toHaveBeenCalledWith({
                data: [
                    {
                        userId: mockUserId,
                        cvId: mockCvId,
                        skillName: "JavaScript",
                        proficiency: "beginner",
                        yearsExp: 0,
                    },
                ],
                skipDuplicates: true,
            });

            expect(mockTx.userExperience.createMany).toHaveBeenCalledWith({
                data: [
                    {
                        userId: mockUserId,
                        cvId: mockCvId,
                        jobTitle: "Not Specified",
                        companyName: "Not Specified",
                        startDate: new Date("2022-01-01"),
                        endDate: null,
                        isCurrent: false,
                        description: "",
                    },
                ],
                skipDuplicates: true,
            });

            expect(mockTx.userEducation.createMany).toHaveBeenCalledWith({
                data: [
                    {
                        userId: mockUserId,
                        cvId: mockCvId,
                        degree: "",
                        fieldOfStudy: "",
                        institution: "",
                        description: "",
                        gradDate: new Date("2022-06-01"),
                    },
                ],
                skipDuplicates: true,
            });

            expect(mockTx.userCertification.createMany).toHaveBeenCalledWith({
                data: [
                    {
                        userId: mockUserId,
                        cvId: mockCvId,
                        certName: "AWS Certified",
                        issuer: "",
                        issuedAt: new Date("2023-01-01"),
                    },
                ],
                skipDuplicates: true,
            });
        });
        it("passes empty arrays to createMany when no extracted entries exist", async () => {
            const emptyParsedData: ParsedCvData = {
                skills: [],
                experiences: [],
                educations: [],
                certifications: [],
            };

            mockTx.userSkill.createMany.mockResolvedValue({ count: 0 });
            mockTx.userExperience.createMany.mockResolvedValue({ count: 0 });
            mockTx.userEducation.createMany.mockResolvedValue({ count: 0 });
            mockTx.userCertification.createMany.mockResolvedValue({ count: 0 });

            await UserRepository.saveExtractedData(
                emptyParsedData,
                mockFileInfo,
                mockUserId
            );

            expect(mockTx.userSkill.createMany).toHaveBeenCalledWith({
                data: [],
                skipDuplicates: true,
            });
            expect(mockTx.userExperience.createMany).toHaveBeenCalledWith({
                data: [],
                skipDuplicates: true,
            });
            expect(mockTx.userEducation.createMany).toHaveBeenCalledWith({
                data: [],
                skipDuplicates: true,
            });
            expect(mockTx.userCertification.createMany).toHaveBeenCalledWith({
                data: [],
                skipDuplicates: true,
            });
        });
        it("converts a P2002 error from CV creation into CVAlreadyUploadedException", async () => {
            const prismaError =
                new Prisma.PrismaClientKnownRequestError(
                    "Unique constraint failed",
                    {
                        code: "P2002",
                        clientVersion: "test",
                    }
                );

            mockTx.userCV.create.mockRejectedValue(prismaError);

            await expect(
                UserRepository.saveExtractedData(
                    mockParsedData,
                    mockFileInfo,
                    mockUserId
                )
            ).rejects.toThrow(CVAlreadyUploadedException);

            expect(mockTx.userSkill.createMany).not.toHaveBeenCalled();
            expect(mockTx.userExperience.createMany).not.toHaveBeenCalled();
            expect(mockTx.userEducation.createMany).not.toHaveBeenCalled();
            expect(mockTx.userCertification.createMany).not.toHaveBeenCalled();
        });

        it("rethrows non-P2002 errors from CV creation", async () => {
            const error = new Error("Database connection failed");
            mockTx.userCV.create.mockRejectedValue(error);

            await expect(
                UserRepository.saveExtractedData(
                    mockParsedData,
                    mockFileInfo,
                    mockUserId
                )
            ).rejects.toThrow("Database connection failed");

            expect(mockTx.userSkill.createMany).not.toHaveBeenCalled();
            expect(mockTx.userExperience.createMany).not.toHaveBeenCalled();
            expect(mockTx.userEducation.createMany).not.toHaveBeenCalled();
            expect(mockTx.userCertification.createMany).not.toHaveBeenCalled();
        });
    });

    describe("get user cv repository function test", () => {
        it("should return cv metada when cv exidt", async () => {
            (prisma.userCV.findUnique as jest.Mock).mockResolvedValue(mockCV);

            const result = await UserRepository.getUserCV(mockUserId);

            expect(prisma.userCV.findUnique).toHaveBeenCalledWith({
                where: { userId: mockUserId },
            });

            expect(result).toEqual(mockCV);
        });
        it("should throw NotFoundException when CV doesn't exist", async () => {

            jest.mocked(prisma.userCV.findUnique)
                .mockResolvedValue(null);

            await expect(
                UserRepository.getUserCV(mockUserId)
            ).rejects.toThrow(NotFoundException);

            expect(prisma.userCV.findUnique).toHaveBeenCalledWith({
                where: { userId: mockUserId },
            });
        });

    });
    // describe("getUserCVById", () => {
    //     it("returns the requested CV for the user", async () => {
    //         (prisma.userCV.findUnique as jest.Mock).mockResolvedValue(mockCV);

    //         const result = await UserRepository.getUserCVById(
    //             mockUserId,
    //             mockCvId
    //         );

    //         expect(prisma.userCV.findUnique).toHaveBeenCalledWith({
    //             where: {
    //                 id: mockCvId,
    //                 userId: mockUserId,
    //             },
    //         });
    //         expect(result).toEqual(mockCV);
    //     });
    //      it("throws NotFoundException when the requested CV does not exist", async () => {
    //         (prisma.userCV.findUnique as jest.Mock).mockResolvedValue(null);

    //         await expect(
    //             UserRepository.getUserCVById(mockUserId, mockCvId)
    //         ).rejects.toThrow(NotFoundException);

    //         expect(prisma.userCV.findUnique).toHaveBeenCalledWith({
    //             where: {
    //                 id: mockCvId,
    //                 userId: mockUserId,
    //             },
    //         });
    //     });
    // });
    describe("delete user metada repository function test", () => {
        beforeEach(() => {
            mockTx.userCV.findFirst.mockResolvedValue({
                fileUrl: mockCV.fileUrl,
            });
            mockTx.userSkill.deleteMany.mockResolvedValue({ count: 1 });
            mockTx.userExperience.deleteMany.mockResolvedValue({ count: 1 });
            mockTx.userEducation.deleteMany.mockResolvedValue({ count: 1 });
            mockTx.userCertification.deleteMany.mockResolvedValue({ count: 1 });
            mockTx.userCV.delete.mockResolvedValue(mockCV);

            mockInteractiveTransaction();
        });
        it("deletes the CV's metadata and returns its file URL", async () => {
            const result = await UserRepository.deleteUserMetada(
                mockUserId,
                mockCvId
            );

            expect(prisma.$transaction).toHaveBeenCalledTimes(1);
            expect(prisma.$transaction).toHaveBeenCalledWith(
                expect.any(Function)
            );

            expect(mockTx.userCV.findFirst).toHaveBeenCalledWith({
                where: {
                    id: mockCvId,
                    userId: mockUserId,
                },
                select: {
                    fileUrl: true,
                },
            });

            expect(mockTx.userSkill.deleteMany).toHaveBeenCalledWith({
                where: {
                    userId: mockUserId,
                    cvId: mockCvId,
                },
            });

            expect(mockTx.userExperience.deleteMany).toHaveBeenCalledWith({
                where: {
                    userId: mockUserId,
                    cvId: mockCvId,
                },
            });

            expect(mockTx.userEducation.deleteMany).toHaveBeenCalledWith({
                where: {
                    userId: mockUserId,
                    cvId: mockCvId,
                },
            });

            expect(mockTx.userCertification.deleteMany).toHaveBeenCalledWith({
                where: {
                    userId: mockUserId,
                    cvId: mockCvId,
                },
            });

            expect(mockTx.userCV.delete).toHaveBeenCalledWith({
                where: {
                    id: mockCvId,
                    userId: mockUserId,
                },
            });

            expect(result).toBe(mockCV.fileUrl);
        });

        it("throws NotFoundException and skips deletes when the CV is not found", async () => {
            mockTx.userCV.findFirst.mockResolvedValue(null);

            await expect(
                UserRepository.deleteUserMetada(mockUserId, mockCvId)
            ).rejects.toThrow(NotFoundException);

            expect(mockTx.userCV.findFirst).toHaveBeenCalledWith({
                where: {
                    id: mockCvId,
                    userId: mockUserId,
                },
                select: {
                    fileUrl: true,
                },
            });

            expect(mockTx.userSkill.deleteMany).not.toHaveBeenCalled();
            expect(mockTx.userExperience.deleteMany).not.toHaveBeenCalled();
            expect(mockTx.userEducation.deleteMany).not.toHaveBeenCalled();
            expect(mockTx.userCertification.deleteMany).not.toHaveBeenCalled();
            expect(mockTx.userCV.delete).not.toHaveBeenCalled();
        });

        it("propagates unexpected transaction errors", async () => {
            const error = new Error("Database connection failed");
            mockTx.userSkill.deleteMany.mockRejectedValue(error);

            await expect(
                UserRepository.deleteUserMetada(mockUserId, mockCvId)
            ).rejects.toThrow("Database connection failed");

            expect(mockTx.userCV.findFirst).toHaveBeenCalled();
            expect(mockTx.userSkill.deleteMany).toHaveBeenCalledWith({
                where: {
                    userId: mockUserId,
                    cvId: mockCvId,
                },
            });

            // The transaction callback stops when a metadata deletion fails.
            expect(mockTx.userExperience.deleteMany).not.toHaveBeenCalled();
            expect(mockTx.userEducation.deleteMany).not.toHaveBeenCalled();
            expect(mockTx.userCertification.deleteMany).not.toHaveBeenCalled();
            expect(mockTx.userCV.delete).not.toHaveBeenCalled();
        });
    });
})