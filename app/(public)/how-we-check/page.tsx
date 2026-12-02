import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { PRIVACY_CONTACT_EMAIL } from "@/lib/consent/content";
import { TRUSTED_SOURCES, trustProgress } from "@/lib/content/trust";

export const metadata: Metadata = { title: "How we check facts · Curiosity Lab" };

/** For parents: where facts come from, who checks them, and how to report a mistake. */
export default function HowWeCheckPage() {
  const progress = trustProgress();
  return (
    <PageShell title="How we check facts">
      <p className="text-lg leading-relaxed">
        Every fact your child sees should come from a trusted source and be checked by a person. AI only helps
        us say things in simple words. It is never where a fact comes from.
      </p>

      <section aria-labelledby="steps" className="flex flex-col gap-2">
        <h2 id="steps" className="font-display text-2xl font-bold text-forest-900">Our three checks</h2>
        <ol className="flex list-decimal flex-col gap-2 pl-6 text-lg">
          <li>Each fact is written in our own words, with the book or website it comes from.</li>
          <li>A naturalist or teacher checks it. Anything about touching, eating, stings or snakes needs two sources.</li>
          <li>If someone spots a mistake, we fix it quickly and record the fix.</li>
        </ol>
      </section>

      <section aria-labelledby="progress" className="card flex flex-col gap-2 bg-mint-100">
        <h2 id="progress" className="font-display text-2xl font-bold text-forest-900">Where we are today</h2>
        <p className="text-base">
          Expert-checked with sources: {progress.species.verified} of {progress.species.total} plants and animals,{" "}
          {progress.sparks.verified} of {progress.sparks.total} daily Sparks.
        </p>
        <p className="text-base">
          Checked by our team, sources being added: {progress.species.ownerChecked} plants and animals,{" "}
          {progress.sparks.ownerChecked} Sparks. These are shown only to our first test families.
        </p>
      </section>

      <section aria-labelledby="sources" className="flex flex-col gap-3">
        <h2 id="sources" className="font-display text-2xl font-bold text-forest-900">Sources we use</h2>
        {TRUSTED_SOURCES.map((group) => (
          <div key={group.subject}>
            <h3 className="text-lg font-semibold">{group.subject}</h3>
            <ul className="list-disc pl-6 text-base">
              {group.sources.map((source) => (
                <li key={source}>{source}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section aria-labelledby="report" className="flex flex-col gap-2">
        <h2 id="report" className="font-display text-2xl font-bold text-forest-900">Spotted a mistake?</h2>
        {PRIVACY_CONTACT_EMAIL ? (
          <p className="text-lg">
            Please write to{" "}
            <a className="font-semibold text-forest-900 underline" href={`mailto:${PRIVACY_CONTACT_EMAIL}`}>
              {PRIVACY_CONTACT_EMAIL}
            </a>
            . We check every report.
          </p>
        ) : (
          <p className="text-lg">
            Please tell the person who invited you to try Curiosity Lab. A &quot;This seems wrong&quot; button is coming
            to the app soon.
          </p>
        )}
      </section>
    </PageShell>
  );
}
