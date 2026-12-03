import config from "@/config";
import { MissingDataSetIdentifierException } from "@/exceptions/MissingDataSetIdentifierException";
import { MissingTokenException } from "@/exceptions/MissingTokenException";
import { JobMapper } from "@/mappers/job-mapper";
import { ActorJobs, Job, JobSearchParams, JobSearchResult } from "@/types/job";
import { ApifyClient } from "apify-client";

export class JobsRepository {

    private static readonly client: ApifyClient = JobsRepository.createApifyClient();
    private static readonly actorId: string = config.APIFY_LINKEDIN_ACTOR_ID;

    private static createApifyClient(): ApifyClient {
        const token = config.APIFY_TOKEN;
        if(!token){
            throw new MissingTokenException("Missing APIFY TOKEN");
        }
        return new ApifyClient({ token });
    }
    static async search(params: JobSearchParams) : Promise<JobSearchResult> {
        console.log("params",params);
        const offset = (params.page - 1) * params.limit;
        // const jobTypeMapper = new JobTypeMapping().map(params.job_type);
        const run = await JobsRepository.client.actor(this.actorId).call({
            "keywords": [params.query], //["software engineer"]
            "locations": [params.location],
            "postedWithin": "r604800", // past 7 days
            "enrichment": "detail",
            "maxItems": Math.min(offset + params.limit, 20)
        });
        if(!run.defaultDatasetId){
            throw new MissingDataSetIdentifierException("Apify run did not return a dataset id");// to be customized 
        }
        const result = await JobsRepository.client.dataset(run.defaultDatasetId).listItems({ offset: offset, limit: params.limit});

        const jobs = (result.items as ActorJobs[]).map((row) => new JobMapper().map(row));

        const reportedTotal = (
            result as typeof result & { total?: number }
        ).total;
        return {
            jobs,
            page: offset,
            limit: params.limit,
            total:
                typeof reportedTotal === "number"
                ? reportedTotal
                : offset + jobs.length,
        };
    }
}


