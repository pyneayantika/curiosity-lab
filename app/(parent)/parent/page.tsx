import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { InstallTip } from "@/components/InstallTip";
import { PageShell } from "@/components/PageShell";
import { PipSays } from "@/components/PipSays";
import { listChildren, requireConsentedParent } from "@/lib/auth/parent";
import { familyProgress } from "@/lib/kid/family-progress";
import { signOut } from "./actions";
import { ChildCard } from "./ChildCard";

type ParentHomeProps = { searchParams: Promise<{ ready?: string }> };

export default async function ParentHomePage({ searchParams }: ParentHomeProps) {
  const { supabase } = await requireConsentedParent();
  const children = await listChildren(supabase);
  const progress = await familyProgress(supabase, children.map((c) => c.id));
  const { ready } = await searchParams;
  const newest = children.at(-1);

  return (
    <PageShell title="Your family" wide>
      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-4">
          {ready === "1" && newest ? (
            <div className="pop-in rounded-[var(--radius-hero)] bg-sun-100 p-4 ring-4 ring-sun-300">
              <PipSays mood="celebrate">Ready! Hand the phone to {newest.nickname} and tap their adventure below.</PipSays>
            </div>
          ) : null}
          {children.length === 0 ? (
            <section className="card flex flex-col gap-4">
              <PipSays mood="curious">No explorer yet! Adding your child takes 30 seconds.</PipSays>
              <ButtonLink href="/child/new">Add your child</ButtonLink>
            </section>
          ) : (
            <>
              <ul className="flex flex-col gap-4" aria-label="Your children">
                {children.map((child) => (
                  <ChildCard key={child.id} child={child} progress={progress.get(child.id)} />
                ))}
              </ul>
              <ButtonLink href="/child/new" variant="secondary">
                Add another child
              </ButtonLink>
            </>
          )}
        </div>
        <aside className="flex flex-col gap-4">
          <InstallTip />
          <section className="card flex flex-col gap-2">
            <h2 className="font-display text-xl font-bold text-forest-900">📚 Real facts, checked by people</h2>
            <p className="text-base text-slate-600">See where every fact comes from and how to report a mistake.</p>
            <Link href="/how-we-check" className="inline-flex min-h-11 items-center font-semibold text-forest-900 underline underline-offset-4">
              How we check facts
            </Link>
          </section>
          <form action={signOut}>
            <button type="submit" className="btn-ghost w-full">
              Sign out
            </button>
          </form>
        </aside>
      </div>
    </PageShell>
  );
}
