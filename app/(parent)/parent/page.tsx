import { ButtonLink } from "@/components/ButtonLink";
import { InstallTip } from "@/components/InstallTip";
import { PageShell } from "@/components/PageShell";
import { listChildren, requireConsentedParent } from "@/lib/auth/parent";
import { signOut } from "./actions";
import { ChildCard } from "./ChildCard";

export default async function ParentHomePage() {
  const { supabase } = await requireConsentedParent();
  const children = await listChildren(supabase);

  return (
    <PageShell title="Your family">
      {children.length === 0 ? (
        <section className="flex flex-col gap-4 rounded-lg bg-green-50 p-4">
          <p className="text-lg">No child profile yet. It takes 30 seconds.</p>
          <ButtonLink href="/child/new">Add your child</ButtonLink>
        </section>
      ) : (
        <>
          <ul className="flex flex-col gap-3" aria-label="Your children">
            {children.map((child) => (
              <ChildCard key={child.id} child={child} />
            ))}
          </ul>
          <ButtonLink href="/child/new" variant="secondary">
            Add another child
          </ButtonLink>
        </>
      )}
      <InstallTip />
      <ButtonLink href="/how-we-check" variant="secondary">
        How we check facts
      </ButtonLink>
      <form action={signOut} className="mt-6">
        <button
          type="submit"
          className="min-h-11 w-full rounded-lg px-5 text-lg font-medium text-slate-700 underline focus-visible:outline-4 focus-visible:outline-green-900"
        >
          Sign out
        </button>
      </form>
    </PageShell>
  );
}
