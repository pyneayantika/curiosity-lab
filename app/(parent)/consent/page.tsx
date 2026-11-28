import { redirect } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { hasConsent, requireParent } from "@/lib/auth/parent";
import { ConsentForm } from "./ConsentForm";
import { ConsentText } from "./ConsentText";

export default async function ConsentPage() {
  const { supabase, user } = await requireParent();
  if (await hasConsent(supabase, user.id)) {
    redirect("/parent");
  }

  return (
    <PageShell title="Your child's privacy">
      <ConsentText />
      <ConsentForm />
    </PageShell>
  );
}
