import { redirect } from "next/navigation";
import { OfflineBanner } from "@/components/OfflineBanner";
import { requireConsentedParentWith } from "@/lib/auth/parent";
import { findAvatar } from "@/lib/children/profile";
import { ALL_SPARKS } from "@/lib/content/sparks";
import { pickTodaySpark } from "@/lib/content/today";
import { visible } from "@/lib/content/visibility";
import { getActiveChild } from "@/lib/kid/active-child";
import { friendlyDate } from "@/lib/kid/dates";
import { ExplorerJourney } from "./ExplorerJourney";

/** First time in the kid space: "Become a Nature Explorer". Afterwards children go straight to Today. */
export default async function HelloPage() {
  const { value: child } = await requireConsentedParentWith((sb) => getActiveChild(sb));
  if (!child) {
    redirect("/parent");
  }
  if (child.onboarded_at) {
    redirect("/today");
  }
  const today = pickTodaySpark(visible(ALL_SPARKS), new Date(child.created_at), new Date());
  return (
    <div className="bg-leaves min-h-screen">
      <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 px-4 py-4">
        <OfflineBanner />
        <ExplorerJourney
          nickname={child.nickname}
          avatarEmoji={findAvatar(child.avatar)?.emoji ?? "🌱"}
          since={friendlyDate(child.created_at)}
          sparkTitle={today?.spark.title ?? null}
          sparkEmoji={today?.spark.emoji ?? null}
        />
      </main>
    </div>
  );
}
