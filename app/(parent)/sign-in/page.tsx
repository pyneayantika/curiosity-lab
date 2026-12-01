import { redirect } from "next/navigation";
import { ClearSavedPages } from "@/components/ClearSavedPages";
import { FormError } from "@/components/FormError";
import { PageShell } from "@/components/PageShell";
import { createClient } from "@/lib/supabase/server";
import { SignInForm } from "./SignInForm";

type SignInPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (data.user) {
    redirect("/parent");
  }

  const { error } = await searchParams;
  return (
    <PageShell title="Welcome, parent">
      <p className="text-lg">No password needed. We will email you a link to sign in.</p>
      {error === "link" ? (
        <FormError message="That link did not work or has expired. Please ask for a new one." />
      ) : null}
      <SignInForm />
      <ClearSavedPages />
    </PageShell>
  );
}
