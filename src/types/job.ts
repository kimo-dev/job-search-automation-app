import { z } from "zod";

export const jobSearchQuerySchema = z.object({
  query: z.string({ error: "query is required" }).trim().min(1, "query is required"),
  location: z.string().trim().optional(),
  job_type: z
    .enum(["full-time", "part-time", "contract", "internship"])
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type JobSearchQuery = z.infer<typeof jobSearchQuerySchema>;

export type ActorJobs = Record<string, unknown>;

export type JobType =
  | "full-time"
  | "part-time"
  | "contract"
  | "internship";

export type JobSearchParams = {
  query: string;
  location?: string;
  job_type?: JobType;
  page: number;
  limit: number;
};


 export type Job = {
  id?: number;
  external_id: string;
  job_title: string;
  job_description: string;
  company_name: string;
  location: string;
  job_type: string | null;
  salary_min: number | null;
  salary_max: number | null;
  currency: string | null;
  job_url: string;
  source: string;
  posted_date: string | null;
};

export type JobSearchResult = {
  total: number;
  page: number;
  limit: number;
  jobs: Job[];
};