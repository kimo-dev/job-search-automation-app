import { ResourcePage } from "@/components/resource-page";

export default function CertificationsPage() {
  return <ResourcePage title="Certifications" endpoint="/users/certifications" fields={[
    { name: "cert_name", label: "Certification name", required: true },
    { name: "issuer", label: "Issuer", required: true },
    { name: "issue_date", label: "Issue date", type: "date" },
  ]} />;
}