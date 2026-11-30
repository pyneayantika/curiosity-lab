import { redirect } from "next/navigation";
import { PipSays } from "@/components/PipSays";
import { requireConsentedParentWith } from "@/lib/auth/parent";
import { getActiveChild } from "@/lib/kid/active-child";
import { KidNav } from "../KidNav";
import { AskForm } from "./AskForm";

export default async function AskPage() {
  const { value: child } = await requireConsentedParentWith((sb) => getActiveChild(sb));
  if (!child) {
    redirect("/parent");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-5 px-4 py-6">
      <KidNav current="ask" />
      <h1 className="text-3xl font-bold text-green-900">Ask Pip</h1>
      <PipSays>What did you notice, {child.nickname}? Ask me about any plant, bug or bird!</PipSays>
      <AskForm />
    </main>
  );
}
