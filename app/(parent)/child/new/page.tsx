import { PageShell } from "@/components/PageShell";
import { requireConsentedParent } from "@/lib/auth/parent";
import { ChildForm } from "./ChildForm";

export default async function NewChildPage() {
  await requireConsentedParent();
  return (
    <PageShell title="Add your child">
      <ChildForm />
    </PageShell>
  );
}
