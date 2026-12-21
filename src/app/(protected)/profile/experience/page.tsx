import { ResourcePage } from "@/components/resource-page";

export default function ExperiencePage() {
  return <ResourcePage title="Work Experience" endpoint="/users/experience" fields={[
    { name: "job_title", label: "Job title", required: true },
    { name: "company_name", label: "Company", required: true },
    { name: "start_date", label: "Start date", type: "date", required: true },
    { name: "end_date", label: "End date", type: "date" },
    { name: "is_current", label: "I currently work here", type: "checkbox" },
    { name: "description", label: "Description", type: "textarea" },
  ]} />;
}