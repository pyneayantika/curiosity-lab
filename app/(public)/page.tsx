import { ButtonLink } from "@/components/ButtonLink";
import { ClearSavedPages } from "@/components/ClearSavedPages";
import { ExplorerCard } from "@/components/ExplorerCard";
import { HeroScene } from "@/components/landing/HeroScene";
import { MysteryDemo } from "@/components/landing/MysteryDemo";
import { PublicHeader } from "@/components/landing/PublicHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ALL_SPARKS } from "@/lib/content/sparks";
import { visible } from "@/lib/content/visibility";
import { ALL_BADGES } from "@/lib/play/badges";

const STEPS = [
  { icon: "🔊", title: "Pip tells a 1-minute mystery", text: "A short story with a clue, read aloud. Fun, never a test." },
  { icon: "🧭", title: "Your child solves it outside", text: "On the balcony, in the park, with you nearby." },
  { icon: "💬", title: "You talk about it at dinner", text: "Two minutes for you: what they found and one question to ask." },
];

const TRUST = [
  { icon: "⏱️", title: "Screen-light", text: "About 5 minutes a day. The discovery happens outdoors." },
  { icon: "🛡️", title: "Safe answers", text: "Every AI answer passes our own safety checks. Risky plants and animals always get “Look, don't touch.”" },
  { icon: "🔐", title: "Private", text: "A nickname only. No photos of people, no public profiles, delete anytime." },
  { icon: "📚", title: "Real facts", text: "Facts come from field guides and are checked by people.", link: { href: "/how-we-check", label: "How we check facts" } },
];

export default function HomePage() {
  const demo = visible(ALL_SPARKS)[0];
  return (
    <div className="flex min-h-screen flex-col bg-mint-50">
      <PublicHeader />
      <main className="flex flex-col">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 pt-4 pb-12 lg:grid-cols-2 lg:pt-10">
          <div className="flex flex-col gap-5">
            <p className="self-start rounded-full bg-white px-3 py-1 font-display text-base font-bold text-forest-900 ring-2 ring-mint-200">
              🌱 For curious kids aged 6 to 11 in Pune
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-[1.1] text-forest-900 sm:text-5xl lg:text-6xl">
              Turn your child&apos;s <span className="text-sunset-700">“why?”</span> into a daily adventure outside.
            </h1>
            <p className="text-xl leading-relaxed text-slate-600">
              5 playful minutes with Pip, then the real discovery happens outdoors.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/sign-in">Start free</ButtonLink>
              {demo ? (
                <a href="#mystery" className="btn btn-secondary">
                  Try a mystery ↓
                </a>
              ) : null}
            </div>
          </div>
          <HeroScene />
        </section>

        <section id="how" aria-labelledby="how-heading" className="bg-white py-14">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4">
            <h2 id="how-heading" className="text-center font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
              How it works
            </h2>
            <ol className="grid gap-4 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex flex-col gap-2 rounded-[var(--radius-hero)] bg-mint-50 p-6">
                  <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                    {step.icon}
                  </span>
                  <p className="font-display text-sm font-bold text-leaf-600">STEP {i + 1}</p>
                  <h3 className="font-display text-2xl font-bold text-forest-900">{step.title}</h3>
                  <p className="text-lg text-slate-600">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {demo ? (
          <section id="mystery" aria-labelledby="mystery-heading" className="py-14">
            <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
              <h2 id="mystery-heading" className="text-center font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
                Try a mystery
              </h2>
              <MysteryDemo title={demo.title} emoji={demo.emoji} story={demo.story} mission={demo.mission} />
            </div>
          </section>
        ) : null}

        <section aria-labelledby="trust-heading" className="bg-white py-14">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4">
            <h2 id="trust-heading" className="text-center font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
              Why parents trust Curiosity Lab
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST.map((t) => (
                <li key={t.title} className="flex flex-col gap-2 rounded-[var(--radius-hero)] bg-mint-50 p-6">
                  <span aria-hidden="true" className="text-4xl">{t.icon}</span>
                  <h3 className="font-display text-xl font-bold text-forest-900">{t.title}</h3>
                  <p className="text-base text-slate-600">{t.text}</p>
                  {t.link ? (
                    <a href={t.link.href} className="inline-flex min-h-11 items-center font-semibold text-forest-900 underline underline-offset-4">
                      {t.link.label}
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="collect-heading" className="py-14">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <h2 id="collect-heading" className="font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
                Every find becomes a badge
              </h2>
              <p className="text-xl text-slate-600">
                Children earn badges only by exploring outside, never for time on screen. Nothing is ever taken away.
              </p>
              <ul className="flex flex-wrap gap-2" aria-label="Some of the badges">
                {ALL_BADGES.slice(0, 6).map((b) => (
                  <li key={b.id} className="inline-flex items-center gap-2 rounded-full bg-sun-100 px-3 py-1.5 font-display font-bold text-sun-900">
                    <span aria-hidden="true">{b.emoji}</span>
                    {b.name}
                  </li>
                ))}
              </ul>
            </div>
            <ExplorerCard nickname="Riya" avatarEmoji="🦋" since="today" />
          </div>
        </section>

        <section className="px-4 pb-16">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 rounded-[var(--radius-hero)] bg-forest-800 px-6 py-10 text-center text-white">
            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">Start your child&apos;s first adventure today.</h2>
            <p className="text-lg text-mint-100">Free for our first Pune families. No app store needed: it installs from your browser.</p>
            <div className="w-full max-w-xs">
              <ButtonLink href="/sign-in">Start free</ButtonLink>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <ClearSavedPages />
    </div>
  );
}
