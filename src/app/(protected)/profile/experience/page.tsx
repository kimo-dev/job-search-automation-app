import { ResourcePage } from "@/components/resource-page";

export default function ExperiencePage() {
  return <ResourcePage title="Work Experience" endpoint="/users/experience" fields={[
    { name: "jobTitle", label: "Job title", required: true },
    { name: "companyName", label: "Company", required: true },
    { name: "startDate", label: "Start date", type: "date", required: true },
    { name: "endDate", label: "End date", type: "date" },
    { name: "isCurrent", label: "I currently work here", type: "checkbox" },
    { name: "description", label: "Description", type: "textarea" },
  ]} />;
}