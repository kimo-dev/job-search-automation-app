import { UserSkill } from "@/generated/prisma/client";
import { JobsRepository } from "@/repository/jobs-repository"
import { UserRepository } from "@/repository/user-repository";
import { JobsService } from "@/services/jobs-service";
import { JobSearchParams } from "@/types/job";

jest.mock("@/repository/jobs-repository", () => ({
    JobsRepository: {
        search: jest.fn()
    }
}));
jest.mock("@/repository/user-repository", () => ({
    UserRepository: {
        getAllSkills: jest.fn()
    }
}));


describe("job service test", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });
    describe("search function test", () => {
        const mockedUserId = "42b4cef5-8349-4786-bccf-a4ac3ad8da2e";
        const params = {
            query: "Software Engineer",
            page: 1,
            limit: 10,
        } as JobSearchParams;
        const mockedSkills = [{
            id: "4837ff7a-9c92-4deb-95ef-1b6a08d28ade",
            userId: mockedUserId,
            cvId: "2e56a350-698a-412b-a98a-6b0f207e84bd",
            yearsExp: 0,
            createdAt: new Date("2026-10-19T21:08:32.275Z"),
            updatedAt: new Date("2026-10-19T21:08:32.275Z"),
            skillName: "Javascript",
            proficiency: "Beginner"
        }, {
            id: "4837ff7a-9c92-4deb-95ef-1b6a08d28ade",
            userId: mockedUserId,
            cvId: "2e56a350-698a-412b-a98a-6b0f207e84bd",
            yearsExp: 0,
            createdAt: new Date("2026-10-19T21:08:32.275Z"),
            updatedAt: new Date("2026-10-19T21:08:32.275Z"),
            skillName: "Typescript",
            proficiency: "Beginner"
        }]

        it("should return jobs with matching and missing skills", async () => {
            const jobs = [
                {
                    job_description:
                        "We are looking for a JavaScript and TypeScript developer with React experience.",
                },
            ] as Awaited<ReturnType<typeof JobsRepository.search>>["jobs"];


            (JobsRepository.search as jest.Mock).mockResolvedValue({
                page: 1,
                limit: 20,
                total: 1,
                jobs
            });


            (UserRepository.getAllSkills as jest.Mock).mockResolvedValue(mockedSkills);

            const result = await JobsService.search(params, mockedUserId);

            expect(JobsRepository.search).toHaveBeenCalledWith(params);
            expect(UserRepository.getAllSkills).toHaveBeenCalledWith(mockedUserId);

            expect(result.jobs[0]).toMatchObject({
                jobSkills: ["JavaScript", "TypeScript", "React"],
                matchedSKills: ["JavaScript", "TypeScript"],
                missingSkills: ["React"],
                matchPercentage: 67,
            });
        });

        it.each([
            [".Net", "Looking for a .Net developer"],
            [".Net Core", "Experience with .Net Core required"],
            ["C++", "Strong knowledge of C++"],
            ["CI/CD", "Experience with CI/CD pipelines"],
            ["Next.js", "Experience building applications with Next.js"],
        ])(
            "should correctly detect the skill %s",
            async (skill, description) => {
                (JobsRepository.search as jest.Mock).mockResolvedValue({
                    jobs: [{ job_description: description }],
                    page: 1,
                    limit: 10,
                    total: 1,
                } as Awaited<ReturnType<typeof JobsRepository.search>>);

                (UserRepository.getAllSkills as jest.Mock).mockResolvedValue([]);

                const result = await JobsService.search(params, mockedUserId);

                expect(result.jobs[0].jobSkills).toContain(skill);
            },
        );

        it("should not match partial skill names", async () => {
            jest.mocked(JobsRepository.search).mockResolvedValue({
                jobs: [
                    {
                        job_description: "We are looking for someone experienced with JavaScript.",
                    },
                ],
                page: 1,
                limit: 10,
                total: 1,
            } as Awaited<ReturnType<typeof JobsRepository.search>>);

            jest.mocked(UserRepository.getAllSkills).mockResolvedValue([]);

            const result = await JobsService.search(params, mockedUserId);

            expect(result.jobs[0].jobSkills).toEqual(["JavaScript"]);
            expect(result.jobs[0].jobSkills).not.toContain("Java");
        });
    });
});