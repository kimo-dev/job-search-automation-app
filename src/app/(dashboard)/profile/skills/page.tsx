import { ResourcePage } from "@/components/resource-page";

export default function SkillsPage() {
    return (
        <ResourcePage
            title="Skills"
            endpoint="/users/skills"
            fields={[
                { name: "skill_name", label: "Skill", required: true },
                {
                name: "proficiency",
                label: "Proficiency",
                type: "select",
                options: ["beginner", "intermediate", "advanced", "expert"],
                },
                { name: "years_exp", label: "Years of experience", type: "number" },
            ]}
        >
        </ResourcePage>
    )
}