import { JobsRepository } from "@/repository/jobs-repository";
import { UserRepository } from "@/repository/user-repository";
import { knownSkills } from "@/types/file";
import { JobSearchParams } from "@/types/job";

export class JobsService {
    static async search(params: JobSearchParams, userId: string) {
        const result = await JobsRepository.search(params);
        const skills = await UserRepository.getAllSkills(userId);
        const candidateSkills = skills.map((skill) => skill.skillName);

        const matchingResult = result.jobs.map((job) => {
            const skillMatch = this.calculateSkillMatch(job.job_description ?? "", candidateSkills);

            return {
                ...job,
                jobSkills: skillMatch.jobSkills,
                matchedSkills: skillMatch.matchedSkills,
                missingSkills: skillMatch.missingSkills,
                matchPercentage: skillMatch.percentage,
            };
        });

        return {
            jobs: matchingResult,
            page: result.page,
            limit: result.limit,
            total: result.total
        }


    }
    static async cleanupExpiredJobSearchCache() : Promise<number> {
        const deletedCount = await JobsRepository.cleanupExpiredJobSearchCache();
        return deletedCount;
    }

    private static escapeRegExp(value: string): string {
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    private static containsSkill(text: string, skill: string): boolean {
        const pattern = new RegExp(
            `(^|[^a-zA-Z0-9])${JobsService.escapeRegExp(skill)}(?=$|[^a-zA-Z0-9])`,
            "i",
        );

        return pattern.test(text);
    }

    private static extractSkillsFromDescription(description: string): string[] {
        return knownSkills.filter((skill) => JobsService.containsSkill(description, skill));
    }

    private static calculateSkillMatch(description: string, candidateSkills: string[]): {
        jobSkills: string[];
        matchedSkills: string[];
        missingSkills: string[];
        percentage: number | null;
    } {
        const jobSkills = JobsService.extractSkillsFromDescription(description);
        const candidateSkillSet = new Set(
            candidateSkills.map((skill) => skill.trim().toLowerCase()),
        );

        const matchedSkills = jobSkills.filter((skill) =>
            candidateSkillSet.has(skill.toLowerCase()),
        );

        const missingSkills = jobSkills.filter(
            (skill) => !candidateSkillSet.has(skill.toLowerCase()),
        );

        return {
            jobSkills,
            matchedSkills,
            missingSkills,
            percentage:
                jobSkills.length === 0
                    ? null
                    : Math.round((matchedSkills.length / jobSkills.length) * 100),
        };
    }
}

