import { redirect } from "next/navigation";
import { PipSays } from "@/components/PipSays";
import { ReadAloudButton } from "@/components/ReadAloudButton";
import { requireConsentedParentWith } from "@/lib/auth/parent";
import { ALL_SPARKS } from "@/lib/content/sparks";
import { needsSafetyLine, pickTodaySpark, puneDate } from "@/lib/content/today";
import { visible } from "@/lib/content/visibility";
import { getActiveChild } from "@/lib/kid/active-child";
import { listCompletions } from "@/lib/kid/completions";
import { thisWeek } from "@/lib/play/badges";
import { KidShell } from "../KidShell";
import { MissionCard } from "./MissionCard";
import { WeekView } from "./WeekView";

export default async function TodayPage() {
  const { supabase, value: child } = await requireConsentedParentWith((sb) => getActiveChild(sb));
  if (!child) {
    redirect("/parent");
  }
  if (!child.onboarded_at) {
    redirect("/hello");
  }

  const now = new Date();
  const today = pickTodaySpark(visible(ALL_SPARKS), new Date(child.created_at), now);

  if (!today) {
    return (
      <KidShell current="today" nickname={child.nickname} avatar={child.avatar}>
        <PipSays mood="sleepy" speak="New mysteries are on the way. Come back soon!">
          New mysteries are on the way. Come back soon!
        </PipSays>
      </KidShell>
    );
  }

  const { spark } = today;
  const completions = await listCompletions(supabase, child.id);
  const todayDate = puneDate(now);
  const alreadyFound = completions.some((c) => c.spark_id === spark.id && c.completed_on === todayDate);
  const greeting = alreadyFound ? "You solved today's mystery! See you tomorrow." : `Ready for today's mystery, ${child.nickname}?`;

  return (
    <KidShell current="today" nickname={child.nickname} avatar={child.avatar}>
      <PipSays mood={alreadyFound ? "celebrate" : "curious"} speak={greeting}>
        {greeting}
      </PipSays>
      <WeekView days={thisWeek(todayDate, completions)} />
      {spark.review.status === "draft" ? (
        <p className="self-start rounded-lg bg-slate-200 px-2 py-1 text-sm font-semibold text-slate-800">Draft, not yet checked</p>
      ) : null}
      <article className="card flex flex-col gap-4">
        <p className="self-start rounded-full bg-mint-100 px-3 py-1 font-display text-sm font-bold tracking-wide text-forest-900 uppercase">
          Today&apos;s mystery
        </p>
        <h1 className="kid-heading">
          <span aria-hidden="true">{spark.emoji}</span> {spark.title}
        </h1>
        <ReadAloudButton text={[spark.title, ...spark.story].join("\n\n")} />
        {spark.story.map((paragraph) => (
          <p key={paragraph} className="text-xl leading-relaxed">
            {paragraph}
          </p>
        ))}
      </article>
      <section aria-labelledby="wonder-heading" className="rounded-[var(--radius-card)] bg-sky-100 p-5">
        <h2 id="wonder-heading" className="font-display text-xl font-bold text-sky-900">
          🤔 Wonder
        </h2>
        <p className="mt-1 text-xl leading-relaxed">{spark.wonder_question}</p>
      </section>
      <MissionCard
        sparkId={spark.id}
        mission={spark.mission}
        showSafetyLine={needsSafetyLine(spark)}
        nickname={child.nickname}
        alreadyFound={alreadyFound}
        teaser={spark.teaser}
      />
      {today.repeating ? (
        <p className="text-base text-slate-600">You have seen all our mysteries! New ones are coming soon.</p>
      ) : null}
    </KidShell>
  );
}
