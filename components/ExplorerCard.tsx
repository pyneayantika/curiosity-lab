type ExplorerCardProps = {
  nickname: string;
  avatarEmoji: string;
  since: string;
  /** Plays the stamp animation (first time). */
  fresh?: boolean;
};

/** "I am a Nature Explorer": the child's identity card. Shown in onboarding and the Explorer Book. */
export function ExplorerCard({ nickname, avatarEmoji, since, fresh = false }: ExplorerCardProps) {
  return (
    <section
      aria-label={`${nickname}'s Explorer Card`}
      className={`relative overflow-hidden rounded-[var(--radius-hero)] bg-forest-800 p-5 text-white shadow-[0_6px_0_var(--color-forest-900)] ${fresh ? "pop-in" : ""}`}
    >
      <div aria-hidden="true" className="absolute -right-10 -top-10 size-40 rounded-full bg-leaf-600/40" />
      <div aria-hidden="true" className="absolute -bottom-12 -left-8 size-32 rounded-full bg-teal-300/20" />
      <p className="relative font-display text-sm font-bold tracking-widest text-mint-200 uppercase">Explorer Card</p>
      <div className="relative mt-3 flex items-center gap-4">
        <span aria-hidden="true" className="flex size-20 items-center justify-center rounded-3xl bg-white/95 text-5xl">
          {avatarEmoji}
        </span>
        <div>
          <p className="font-display text-3xl font-extrabold leading-tight">{nickname}</p>
          <p className="text-lg font-semibold text-mint-100">Nature Explorer · Pune</p>
          <p className="text-base text-mint-200">Explorer since {since}</p>
        </div>
      </div>
      <p
        aria-hidden="true"
        className={`absolute top-3 right-4 rotate-[-10deg] rounded-xl border-4 border-sun-300 px-2 py-0.5 font-display text-base font-extrabold text-sun-300 ${fresh ? "stamp" : ""}`}
        style={fresh ? { animationDelay: "350ms" } : undefined}
      >
        OFFICIAL ✓
      </p>
    </section>
  );
}
