import { ResourcePage } from "@/components/resource-page";

export default function EducationPage() {
  return <ResourcePage title="Education" endpoint="/users/education" fields={[
    { name: "degree", label: "Degree", required: true },
    { name: "field_of_study", label: "Field of study", required: true },
    { name: "institution", label: "Institution", required: true },
    { name: "grad_date", label: "Graduation date", type: "date" },
    { name: "description", label: "Description", type: "textarea" },
  ]} />;
}