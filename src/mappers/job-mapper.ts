import { ActorJobs, Job, JobSearchQuery } from "@/types/job";
import { IMapper } from "./IMapper";

export class JobMapper implements IMapper<ActorJobs, Job> {
    map(data: ActorJobs): Job {
        const title = getString(data.title, data.jobTitle, data.job_title);
        const jobUrl = getString(data.link, data.jobUrl, data.url, data.job_url);
        const description = getString(data.description, data.jobDescription,data.job_description);

        // if (!title || !jobUrl || !description) return null;

        const salary = getString(data.salary);
        const salaryNumbers = salary?.match(/\d[\d,]*(?:\.\d+)?/g) ?? [];

        const salaryMin =
            getNumber(data.salaryMin ?? data.salary_min) ??
            (salaryNumbers[0] ? getNumber(salaryNumbers[0]) : null);

        const salaryMax =
            getNumber(data.salaryMax ?? data.salary_max) ??
            (salaryNumbers[1]
                ? getNumber(salaryNumbers[1])
                : salaryMin);
        return {
            external_id: getString(data.id, data.externalId, data.jobId) ?? "",
            job_title: title ?? "",
            job_description: description ?? "",
            company_name:
                getString(data.company, data.companyName, data.company_name) ?? "",
            location: getString(data.location, data.jobLocation) ?? "",
            job_type:
                getString(data.jobType, data.employmentType, data.job_type) ?? null,
            salary_min: salaryMin,
            salary_max: salaryMax,
            currency: getString(data.currency) ?? null,
            job_url: jobUrl ?? "",
            source: "linkedin",
            posted_date:
                getString(data.postedAt, data.postedDate, data.posted_date) ?? null,
        }
    }


}

export class JobTypeMapping implements IMapper<JobSearchQuery["job_type"], string | undefined>{
    map(data: "full-time" | "part-time" | "contract" | "internship" | undefined): string | undefined {
        if (!data) return undefined;
        return {
            "full-time": "FULL_TIME",
            "part-time": "PART_TIME",
            contract: "CONTRACT",
            internship: "INTERNSHIP",
        }[data];
    }

}

function getString(...values: unknown[]): string | null {
    for (const value of values) {
        if (typeof value === "string" && value.trim()) {
            return value.trim();
        }
    }

    return null;
}

function getNumber(value: unknown): number | null {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }

    if (typeof value === "string") {
        const match = value.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
        if (match) return Number(match[0]);
    }

    return null;
}