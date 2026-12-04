import { JobMapper } from "@/mappers/job-mapper";
import { ActorJobs } from "@/types/job";

describe("Job Mapper test", () => {
    let mapper: JobMapper;

    beforeEach(() => {
        mapper = new JobMapper();
    });


    describe("Job mapper test", () => {

        it("should map all job properties", () => {
            const mockedActorJob = {
                id: "123",
                title: "Software Engineer",
                description: "Develop software applications",
                company: "Google",
                location: "London",
                jobType: "FULL_TIME",
                salary: "$80,000 - $100,000",
                currency: "USD",
                link: "https://example.com/job/123",
                postedAt: "2026-12-01",
            } as ActorJobs;
            const result = mapper.map(mockedActorJob);
            expect(result).toEqual({
                external_id: "123",
                job_title: "Software Engineer",
                job_description: "Develop software applications",
                company_name: "Google",
                location: "London",
                job_type: "FULL_TIME",
                salary_min: 80000,
                salary_max: 100000,
                currency: "USD",
                job_url: "https://example.com/job/123",
                source: "linkedin",
                posted_date: "2026-12-01",
            });
        });
        it("should use alternative property names when primary properties are missing", () => {
            const data = {
                jobId: "456",
                jobTitle: "Backend Developer",
                jobDescription: "Build APIs",
                company_name: "Microsoft",
                jobLocation: "New York",
                job_type: "CONTRACT",
                job_url: "https://example.com/job/456",
                posted_date: "2026-11-30",
            } as ActorJobs;

            const result = mapper.map(data);

            expect(result.external_id).toBe("456");
            expect(result.job_title).toBe("Backend Developer");
            expect(result.job_description).toBe("Build APIs");
            expect(result.company_name).toBe("Microsoft");
            expect(result.location).toBe("New York");
            expect(result.job_type).toBe("CONTRACT");
            expect(result.job_url).toBe("https://example.com/job/456");
            expect(result.posted_date).toBe("2026-11-30");
        });
        it("should return default values when properties are missing", () => {
            const data = {} as ActorJobs;

            const result = mapper.map(data);

            expect(result).toEqual({
                external_id: "",
                job_title: "",
                job_description: "",
                company_name: "",
                location: "",
                job_type: null,
                salary_min: null,
                salary_max: null,
                currency: null,
                job_url: "",
                source: "linkedin",
                posted_date: null,
            });
        });
        it("should extract salary minimum and maximum from salary string", () => {
            const data = {
                salary: "$50,000 - $75,000",
            } as ActorJobs;

            const result = mapper.map(data);

            expect(result.salary_min).toBe(50000);
            expect(result.salary_max).toBe(75000);
        });

        it("should use salary minimum and maximum properties when available", () => {
            const data = {
                salary: "$50,000 - $75,000",
                salaryMin: 60000,
                salaryMax: 90000,
            } as ActorJobs;

            const result = mapper.map(data);

            expect(result.salary_min).toBe(60000);
            expect(result.salary_max).toBe(90000);
        });

        it("should use salary minimum when salary maximum is missing", () => {
            const data = {
                salaryMin: 50000,
            } as ActorJobs;

            const result = mapper.map(data);

            expect(result.salary_min).toBe(50000);
            expect(result.salary_max).toBe(50000);
        });

        it("should handle salary strings containing decimal values", () => {
            const data = {
                salary: "$50,000.50 - $75,000.75",
            } as ActorJobs;

            const result = mapper.map(data);

            expect(result.salary_min).toBe(50000.5);
            expect(result.salary_max).toBe(75000.75);
        });

        it("should trim whitespace from string properties", () => {
            const data = {
                title: "  Software Engineer  ",
                company: "  Google  ",
                location: "  London  ",
            } as ActorJobs;

            const result = mapper.map(data);

            expect(result.job_title).toBe("Software Engineer");
            expect(result.company_name).toBe("Google");
            expect(result.location).toBe("London");
        });
    });
});