import { PRIVACY_CONTACT_EMAIL } from "@/lib/consent/content";

/** Consent wording, version v1. Change CONSENT_VERSION whenever this text changes. */
export function ConsentText() {
  return (
    <div className="flex flex-col gap-3 text-lg leading-relaxed">
      <p>We keep as little as possible.</p>
      <p>
        <strong>We keep:</strong> a nickname, age group, avatar and city. Later, their questions
        and answers, and photos of plants and animals they find.
      </p>
      <p>
        <strong>We never keep:</strong> real name, birth date, school, address, phone number,
        photos of people, or where a photo was taken.
      </p>
      <p>
        <strong>AI:</strong> questions and photos go to Google&apos;s AI only to create an answer.
        Your child&apos;s nickname is never sent. No ads, ever.
      </p>
      <p>
        <strong>Your control:</strong> only you can see this. Delete everything from Settings, any
        time.
      </p>
      <details className="rounded-lg bg-slate-100 p-3 text-base">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">Full details</summary>
        <ul className="mt-2 flex list-disc flex-col gap-2 pl-5">
          <li>We remove location data from every photo before saving it.</li>
          <li>We ask your child to photograph only the plant or animal, never people.</li>
          <li>
            We count how the app is used (for example, &quot;a mission was completed&quot;) with
            no names and no content.
          </li>
          <li>There are no public profiles and no sharing between children.</li>
          <li>We keep your child&apos;s data until you delete it. Deleting is permanent.</li>
          <li>Questions about your child go to Google&apos;s AI with only their age group.</li>
          <li>
            Every fact comes from a trusted source and is checked by a person.{" "}
            <a className="font-semibold text-forest-900 underline" href="/how-we-check">
              How we check facts
            </a>
          </li>
        </ul>
      </details>
      {PRIVACY_CONTACT_EMAIL ? (
        <p className="text-base">
          Questions? Write to{" "}
          <a className="font-semibold text-forest-900 underline" href={`mailto:${PRIVACY_CONTACT_EMAIL}`}>
            {PRIVACY_CONTACT_EMAIL}
          </a>
          .
        </p>
      ) : null}
    </div>
  );
}
