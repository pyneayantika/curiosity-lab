import { redirect } from "next/navigation";
import { PipSays } from "@/components/PipSays";
import { requireConsentedParentWith } from "@/lib/auth/parent";
import { getActiveChild } from "@/lib/kid/active-child";
import { KidShell } from "../KidShell";
import { AskForm } from "./AskForm";

export default async function AskPage() {
  const { value: child } = await requireConsentedParentWith((sb) => getActiveChild(sb));
  if (!child) {
    redirect("/parent");
  }
  const line = `What did you notice, ${child.nickname}? Ask me about any plant, bug or bird!`;
  return (
    <KidShell current="ask" nickname={child.nickname} avatar={child.avatar}>
      <h1 className="kid-heading">Ask Pip</h1>
      <PipSays mood="curious" speak={line}>
        {line}
      </PipSays>
      <AskForm />
    </KidShell>
  );
}
