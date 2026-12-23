import { ResourcePage } from "@/components/resource-page";

export default function CertificationsPage() {
  return <ResourcePage title="Certifications" endpoint="/users/certifications" fields={[
    { name: "certName", label: "Certification name", required: true },
    { name: "issuer", label: "Issuer", required: true },
    { name: "issuedAt", label: "Issue date", type: "date" },
  ]} />;
}