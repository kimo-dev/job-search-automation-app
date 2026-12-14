import config from "@/config";
import { ExternalServiceException } from "@/exceptions/ExternalServiceException";
import { GatewayTimeoutException } from "@/exceptions/GatewayTimeoutException";
import { MaxJobResultsReachedException } from "@/exceptions/MaxJobResultsReachedException";
import { MissingDataSetIdentifierException } from "@/exceptions/MissingDataSetIdentifierException";
import { MissingTokenException } from "@/exceptions/MissingTokenException";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { JobMapper } from "@/mappers/job-mapper";
import { ActorJobs, Job, JobSearchParams, JobSearchResult } from "@/types/job";
import { ApifyClient } from "apify-client";
import { createHash } from "crypto";

export class JobsRepository {

    private static readonly actorId: string = config.APIFY_LINKEDIN_ACTOR_ID;
    private static readonly cacheTtlMs = 4 * 60 * 60 * 1000;
    private static readonly maxCachedJobs = 100;

    private static createApifyClient(): ApifyClient {
        const token = config.APIFY_TOKEN;
        if (!token) {
            throw new MissingTokenException("Missing APIFY TOKEN");
        }
        return new ApifyClient({ token });
    }
    private static createCachedKey(params: JobSearchParams): string {
        const cachedKey = JSON.stringify({
            actorId: JobsRepository.actorId,
            query: params.query.trim().toLowerCase(),
            location: params.location?.trim().toLowerCase() || null,
        });
        return createHash("sha256").update(cachedKey).digest("hex");
    }
    private static paginate(jobs: JobSearchResult['jobs'], params: JobSearchParams): JobSearchResult {
        const offset = (params.page - 1) * params.limit;
        const requestedEnd = offset + params.limit;
        if (
        jobs.length >= JobsRepository.maxCachedJobs &&
        requestedEnd > JobsRepository.maxCachedJobs
        ) {
            throw new MaxJobResultsReachedException();
        }
        return {
            jobs: jobs.slice(offset, offset + params.limit),
            page: params.page,
            limit: params.limit,
            total: jobs.length
        }
    }
    static async search(params: JobSearchParams): Promise<JobSearchResult> {
        const cacheKey = JobsRepository.createCachedKey(params);
        const cachedResult = await prisma.jobSearchCache.findUnique({
            where: { cacheKey },
        });
        if (cachedResult && cachedResult.expiresAt > new Date()) {
            return this.paginate(cachedResult.jobs as JobSearchResult['jobs'], params);
        }
        const client = JobsRepository.createApifyClient();
        // const jobTypeMapper = new JobTypeMapping().map(params.job_type);
        const run = await client.actor(this.actorId).call({
            "keywords": [params.query], //["software engineer"]
            ...(params.location ? { locations: [params.location.trim()] } : {}),
            "postedWithin": "r604800", // past 7 days
            "enrichment": "detail",
            "maxItems": JobsRepository.maxCachedJobs
        }, { waitSecs: 120 });
        if (run.status === "RUNNING") {
            throw new GatewayTimeoutException(
                "Job search took too long. Please try again."
            );
        }
        if (run.status !== "SUCCEEDED") {
            throw new ExternalServiceException(
                `Apify actor run failed with status: ${run.status}`
            );
        }
        
        if (!run.defaultDatasetId) {
            throw new MissingDataSetIdentifierException("Apify run did not return a dataset id");
        }
        const result = await client.dataset(run.defaultDatasetId).listItems({ offset: 0, limit: JobsRepository.maxCachedJobs });

        const jobs = (result.items as ActorJobs[]).map((row) => new JobMapper().map(row)).filter((job) => Boolean(job.job_title?.trim() && job.job_url?.trim()));

        const expiresAt = new Date(Date.now() + JobsRepository.cacheTtlMs);
        await prisma.jobSearchCache.upsert({
            where: { cacheKey },
            create: {
                cacheKey,
                query: params.query.trim(),
                location: params.location?.trim() || null,
                jobs: jobs as unknown as Prisma.InputJsonValue,
                expiresAt,
            },
            update: {
                query: params.query.trim(),
                location: params.location?.trim() || null,
                jobs: jobs as unknown as Prisma.InputJsonValue,
                expiresAt,
            },
        });

        return JobsRepository.paginate(jobs, params);
        // const reportedTotal = (
        //     result as typeof result & { total?: number }
        // ).total;
        // return {
        //     jobs,
        //     page: params.page,
        //     limit: params.limit,
        //     total:
        //         typeof reportedTotal === "number"
        //         ? reportedTotal
        //         : offset + jobs.length,
        // };
    }

    static async cleanupExpiredJobSearchCache(): Promise<number> {
        const result = await prisma.jobSearchCache.deleteMany({
            where: {
                expiresAt: { lt: new Date() },
            },
        });

        return result.count;
    }
}


