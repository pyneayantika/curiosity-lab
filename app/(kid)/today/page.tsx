import { redirect } from "next/navigation";
import { requireConsentedParentWith } from "@/lib/auth/parent";
import { findAvatar } from "@/lib/children/profile";
import { ALL_SPARKS } from "@/lib/content/sparks";
import { needsSafetyLine, pickTodaySpark, puneDate } from "@/lib/content/today";
import { showDrafts, visible } from "@/lib/content/visibility";
import { PipSays } from "@/components/PipSays";
import { getActiveChild } from "@/lib/kid/active-child";
import { listCompletions } from "@/lib/kid/completions";
import { thisWeek } from "@/lib/play/badges";
import { KidNav } from "../KidNav";
import { MissionCard } from "./MissionCard";
import { ReadAloudButton } from "@/components/ReadAloudButton";
import { WeekView } from "./WeekView";

export default async function TodayPage() {
  const { supabase, value: child } = await requireConsentedParentWith((sb) => getActiveChild(sb));
  if (!child) {
    redirect("/parent");
  }

  const now = new Date();
  const today = pickTodaySpark(visible(ALL_SPARKS, showDrafts()), new Date(child.created_at), now);
  const avatar = findAvatar(child.avatar)?.emoji ?? "🌱";

  const header = (
    <header className="flex flex-col gap-3">
      <KidNav current="today" />
      <p className="text-2xl font-bold">
        <span aria-hidden="true">{avatar}</span> Hi, {child.nickname}!
      </p>
    </header>
  );

  if (!today) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-4 py-6">
        {header}
        <PipSays>New Sparks are on the way. Come back soon!</PipSays>
      </main>
    );
  }

  const { spark } = today;
  const completions = await listCompletions(supabase, child.id);
  const todayDate = puneDate(now);
  const alreadyFound = completions.some((c) => c.spark_id === spark.id && c.completed_on === todayDate);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-4 py-6">
      {header}
      <PipSays>
        {alreadyFound ? "You did today's mission! See you tomorrow." : "Ready to explore? Let's go!"}
      </PipSays>
      <WeekView days={thisWeek(todayDate, completions)} />
      {spark.review.status === "draft" ? (
        <p className="self-start rounded bg-slate-200 px-2 py-1 text-sm font-semibold text-slate-800">
          Draft, not yet checked
        </p>
      ) : null}
      <article className="flex flex-col gap-4">
        <p className="text-base font-semibold text-green-800">Today&apos;s Spark</p>
        <h1 className="text-3xl font-bold text-green-900">
          <span aria-hidden="true">{spark.emoji}</span> {spark.title}
        </h1>
        <ReadAloudButton text={[spark.title, ...spark.story].join("\n\n")} />
        {spark.story.map((paragraph) => (
          <p key={paragraph} className="text-xl leading-relaxed">
            {paragraph}
          </p>
        ))}
      </article>
      <section aria-labelledby="wonder-heading" className="rounded-xl bg-sky-50 p-4">
        <h2 id="wonder-heading" className="text-xl font-bold text-sky-900">
          🤔 Wonder
        </h2>
        <p className="text-xl leading-relaxed">{spark.wonder_question}</p>
      </section>
      <MissionCard
        sparkId={spark.id}
        mission={spark.mission}
        showSafetyLine={needsSafetyLine(spark)}
        nickname={child.nickname}
        alreadyFound={alreadyFound}
      />
      {today.repeating ? (
        <p className="text-base text-slate-700">You have seen all our Sparks! New ones are coming soon.</p>
      ) : null}
    </main>
  );
}
