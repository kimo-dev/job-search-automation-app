import { ResourcePage } from "@/components/resource-page";

export default function SkillsPage() {
    return (
        <ResourcePage
            title="Skills"
            endpoint="/users/skills"
            fields={[
                { name: "skillName", label: "Skill", required: true },
                {
                name: "proficiency",
                label: "Proficiency",
                type: "select",
                options: ["beginner", "intermediate", "advanced", "expert"],
                },
                { name: "yearsExp", label: "Years of experience", type: "number" },
            ]}
        >
        </ResourcePage>
    )
}