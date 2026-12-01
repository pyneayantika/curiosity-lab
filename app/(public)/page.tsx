import { ButtonLink } from "@/components/ButtonLink";
import { ClearSavedPages } from "@/components/ClearSavedPages";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-4 py-8">
      <h1 className="text-3xl font-bold text-green-900">Hello, Curiosity Lab</h1>
      <p className="text-lg leading-relaxed">
        Your child&apos;s questions get answered and turned into discovery.
      </p>
      <ButtonLink href="/sign-in">Parents: get started</ButtonLink>
      <ClearSavedPages />
    </main>
  );
}
