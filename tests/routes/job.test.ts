import { GET } from "@/app/api/jobs/search/route";
import { NextRequest } from "next/server";
import { JobsService } from "@/services/jobs-service";


import { getAuthenticatedUser } from "@/lib/auth";
import { AuthenticationFailedException } from "@/exceptions/http/AuthenticationException";
import { JobsRepository } from "@/repository/jobs-repository";
import { MissingTokenException } from "@/exceptions/MissingTokenException";
import { MissingDataSetIdentifierException } from "@/exceptions/MissingDataSetIdentifierException";


jest.mock("@/services/jobs-service", () => ({
    JobsService: {
        search: jest.fn()
    }
}));

jest.mock("@/lib/auth", () => ({
    getAuthenticatedUser: jest.fn(),
}));

describe("GET /api/jobs/earch api endpoint test", () => {
    const mockedUser = {
        userId: "42b4cef5-8349-4786-bccf-a4ac3ad8da2e",
        email: "test@example.com",
        role: "USER"
    };
    const mockJobs = [
        {
            external_id: "4496967725",
            job_title: "Senior Software Engineering",
            job_description: "The Role  As an Senior Software Engineering, you will serve as a senior technical owner and hands-on engineer responsible for designing, building, operating, and evolving scalable software solutions for complex business and engineering challenges.",
            company_name: "Google",
            location: "Lebanon",
            job_type: "Full-time",
            salary_min: null,
            salary_max: null,
            currency: null,
            job_url: "https://www.linkedin.com/jobs/view/4496967725",
            source: "Linkedin",
            posted_date: "2026-12-02",
            jobSkills: [
                    "TypeScript",
                    "AWS"
                ],
            matchedSKills: [],
            missingSkills: [],
            matchPercentage: 0
        },
    ];
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should return 401 if authentication fails", async () => {

        (getAuthenticatedUser as jest.Mock).mockRejectedValue(
            new AuthenticationFailedException()
        );

        const request = new NextRequest(
            "http://localhost:3000/api/jobs/search?query=Software Engineering"
        );

        const response = await GET(request, {});
        const result = await response.json();

        expect(response.status).toBe(401);
        expect(result.success).toBe(false);
        expect(result.error).toBe("Unauthorized");
        expect(result.message).toBe("Authentication failed");

        expect(JobsService.search).not.toHaveBeenCalled();
    });

    it("should return 200 and retreive all jobs", async () => {
        (getAuthenticatedUser as jest.Mock).mockResolvedValue(mockedUser);
        (JobsService.search as jest.Mock).mockResolvedValue(mockJobs);


        const request = new NextRequest(
            "http://localhost:3000/api/jobs/search?query=Software Engineering"
        );

        const response = await GET(request, {});
        const result = await response.json();
        console.log("response",response);
        console.log("result",result);
        expect(response.status).toBe(200);
        expect(result.success).toBe(true);
        expect(result.message).toBe("Jobs retrieved successfully");
        expect(result.jobs).toEqual(mockJobs);

        expect(JobsService.search).toHaveBeenCalledWith(
            expect.objectContaining({
                query: "Software Engineering",
            }),
            mockedUser.userId
        );

    });

    it("should return 400 when query parameters are invalid", async () => {
        (getAuthenticatedUser as jest.Mock).mockResolvedValue(mockedUser);
        (JobsService.search as jest.Mock).mockResolvedValue(mockJobs);
        const request = new NextRequest(
            "http://localhost:3000/api/jobs"
        );

        const response = await GET(request, {});
        const body = await response.json();

        expect(response.status).toBe(400);
        expect(body.success).toBe(false);
        expect(body.error).toBeDefined();

        expect(JobsService.search).not.toHaveBeenCalled();
    });
    it("should return 502 when dataset identifier is missing", async () => {
        (getAuthenticatedUser as jest.Mock).mockResolvedValue(mockedUser);
        (JobsService.search as jest.Mock).mockRejectedValue(
            new MissingDataSetIdentifierException("Apify run did not return a dataset id")
        );

        const request = new NextRequest(
            "http://localhost:3000/api/jobs?query=Software Engineering"
        );

        const response = await GET(request, {});
        const result = await response.json();

        expect(response.status).toBe(502);
        expect(result.success).toBe(false);
        expect(result.error).toBe("Apify run did not return a dataset id")


        expect(JobsService.search).toHaveBeenCalledWith(
            expect.objectContaining({
                query: "Software Engineering",
            }),
            mockedUser.userId
        );
    });

    it("should return 404 when API token is missing", async () => {
        (getAuthenticatedUser as jest.Mock).mockResolvedValue(mockedUser);
        (JobsService.search as jest.Mock).mockRejectedValue(
            new MissingTokenException("Missing APIFY TOKEN")
        );

        const request = new NextRequest(
            "http://localhost:3000/api/jobs?query=Software Engineering"
        );

        const response = await GET(request, {});
        const result = await response.json();

        expect(response.status).toBe(404);
        expect(result.success).toBe(false);
        expect(result.error).toBe("Missing APIFY TOKEN")

        expect(JobsService.search).toHaveBeenCalledWith(
            expect.objectContaining({
                query: "Software Engineering",
            }),
            mockedUser.userId
        );
    });

    it("should return 500 when an unexpected error occurs", async () => {
        (getAuthenticatedUser as jest.Mock).mockResolvedValue(mockedUser);
        (JobsService.search as jest.Mock).mockRejectedValue(new Error("Unexpected error"));

        const request = new NextRequest(
            "http://localhost:3000/api/jobs?query=Software Engineering"
        );

        const response = await GET(request, {});
        const body = await response.json();

        expect(response.status).toBe(500);
        expect(body.success).toBe(false);
        expect(body.error).toBe(
            "Something went wrong. Error fetching jobs from external API"
        );

        expect(JobsService.search).toHaveBeenCalledWith(
            expect.objectContaining({
                query: "Software Engineering",
            }),
            mockedUser.userId
        );
    });
});

