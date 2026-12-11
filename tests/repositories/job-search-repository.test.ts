import { MissingDataSetIdentifierException } from "@/exceptions/MissingDataSetIdentifierException";

const mockedActorCall = jest.fn();
const mockedListItems = jest.fn();
let JobsRepository: typeof import("@/repository/jobs-repository").JobsRepository;
jest.mock("@/config", () => ({
    __esModule: true,
    default: {
        APIFY_TOKEN: "test-token",
        APIFY_LINKEDIN_ACTOR_ID: "test-actor-id",
    },
}));

jest.doMock("apify-client", () => ({
    ApifyClient: jest.fn().mockImplementation(() => ({
        actor: jest.fn().mockReturnValue({
            call: mockedActorCall,
        }),
        dataset: jest.fn().mockReturnValue({
            listItems: mockedListItems,
        }),
    })),
}));

jest.mock("@/mappers/job-mapper", () => ({
    JobMapper: jest.fn().mockImplementation(() => ({
        map: (row: { jobId: string; title: string }) => ({
            jobId: row.jobId,
            title: row.title,
        }),
    })),
}));




describe("Job repository search functionality test", () => {
    const mockedJob = {
        jobId: '4496920545',
        jobUrl: 'https://www.linkedin.com/jobs/view/4496920545',
        title: 'Dotnet Developer',
        description: "Company Description:Apexon is a digital-first technology services firm backed by Goldman Sachs Asset Management and Everstone Capital. We specialize in accelerating business transformation and delivering human-centric digital experiences. For over 17 years, Apexon has been meeting customers wherever they are in the digital lifecycle and helping them outperform their competition through speed and innovation.We are looking for an experienced Full Stack .NET Developer to join our team!Key Skills & Requirements:Strong experience with C#, .NET Core / .NET 6+Hands-on experience with ASP.NET MVC and Web APIFront-end development using HTML5, CSS3, JavaScript, and TypeScriptExperience with Angular, React, or Vue.jsStrong knowledge of SQL Server and database designExperience with Entity Framework (EF) Core and DapperAbility to design, develop, and deploy scalable web applicationsExperience building responsive user interfaces and RESTful APIsResponsibilities:Develop and maintain end-to-end web applications.Build responsive and user-friendly front-end interfaces.Develop robust back-end services and RESTful APIs.Design database schemas and optimize SQL queries.Collaborate with cross-functional teams to deliver high-quality solutions.",
        companyName: "Apexon",
        jobLocation: "Lebanon",
        employmentType: "Full-time",
        postedDate: "2026-12-03",

    }
    const mockNnormalizedJob = {
        external_id: "4498101398",
        job_title: "Dotnet Developer",
        job_description: "Company Description:Apexon is a digital-first technology services firm backed by Goldman Sachs Asset Management and Everstone Capital. We specialize in accelerating business transformation and delivering human-centric digital experiences. For over 17 years, Apexon has been meeting customers wherever they are in the digital lifecycle and helping them outperform their competition through speed and innovation.We are looking for an experienced Full Stack .NET Developer to join our team!Key Skills & Requirements:Strong experience with C#, .NET Core / .NET 6+Hands-on experience with ASP.NET MVC and Web APIFront-end development using HTML5, CSS3, JavaScript, and TypeScriptExperience with Angular, React, or Vue.jsStrong knowledge of SQL Server and database designExperience with Entity Framework (EF) Core and DapperAbility to design, develop, and deploy scalable web applicationsExperience building responsive user interfaces and RESTful APIsResponsibilities:Develop and maintain end-to-end web applications.Build responsive and user-friendly front-end interfaces.Develop robust back-end services and RESTful APIs.Design database schemas and optimize SQL queries.Collaborate with cross-functional teams to deliver high-quality solutions.",
        company_name: "Apexon",
        location: "Mechanicsburg, PA",
        job_type: "Full-time",
        salary_min: null,
        salary_max: null,
        currency: null,
        job_url: "https://www.linkedin.com/jobs/view/4498101398",
        source: "linkedin",
        posted_date: "2026-12-03",

    };
    beforeAll(() => {
        jest.doMock("@/config", () => ({
            __esModule: true,
            default: {
                APIFY_TOKEN: "test-token",
                APIFY_LINKEDIN_ACTOR_ID: "test-actor-id",
            },
        }));

        jest.doMock("apify-client", () => ({
            ApifyClient: jest.fn().mockImplementation(() => ({
                actor: jest.fn().mockReturnValue({
                    call: mockedActorCall,
                }),
                dataset: jest.fn().mockReturnValue({
                    listItems: mockedListItems,
                }),
            })),
        }));

        jest.doMock("@/mappers/job-mapper", () => ({
            JobMapper: jest.fn().mockImplementation(() => ({
                map: (row: { jobId: string; title: string }) => ({
                    jobId: row.jobId,
                    title: row.title,
                }),
            })),
        }));

        ({ JobsRepository } = require("@/repository/jobs-repository"));
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });


    it("should search apify jobs and return mapped jobs", async () => {
        mockedActorCall.mockResolvedValue({
            defaultDatasetId: "dataset-123",
        });
        mockedListItems.mockResolvedValue({
            items: [mockedJob],
            total: 1,
        });

        const params = {
            query: "software engineer",
            location: "Lebanon",
            page: 1,
            limit: 10,
        };

        const result = await JobsRepository.search(params);

        expect(mockedActorCall).toHaveBeenCalledWith({
            keywords: ["software engineer"],
            locations: ["Lebanon"],
            postedWithin: "r604800",
            enrichment: "detail",
            maxItems: 10,
        });

        expect(mockedListItems).toHaveBeenCalledWith({
            offset: 0,
            limit: 10,
        });

        expect(result).toEqual({
            jobs: [
                {
                    jobId: "4496920545",
                    title: "Dotnet Developer",
                },
            ],
            page: 0,
            limit: 10,
            total: 1,
        });
    });
    it("should throw MissingDataSetIdentifierException when Apify returns no dataset id", async () => {
        mockedActorCall.mockResolvedValue({
            defaultDatasetId: undefined,
        });


        await expect(
            JobsRepository.search({
                query: "software engineer",
                location: "Lebanon",
                page: 1,
                limit: 10,
            }),
        ).rejects.toThrow(MissingDataSetIdentifierException);

        expect(mockedListItems).not.toHaveBeenCalled();
    });
    it("should use offset plus returned job count when total is absent", async () => {
        mockedActorCall.mockResolvedValue({
            defaultDatasetId: "dataset-123",
        });
        mockedListItems.mockResolvedValue({
            items: [mockedJob],
        });

        const result = await JobsRepository.search({
            query: "software engineer",
            location: "Lebanon",
            page: 2,
            limit: 10,
        });

        expect(mockedListItems).toHaveBeenCalledWith({
            offset: 10,
            limit: 10,
        });
        expect(result.total).toBe(11);
    });
});