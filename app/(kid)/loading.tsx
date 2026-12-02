import { Pip } from "@/components/Pip";

export default function Loading() {
  return (
    <main className="bg-leaves flex min-h-screen flex-col items-center justify-center gap-3 px-4" aria-busy="true">
      <Pip mood="thinking" size={96} />
      <p role="status" className="font-display text-xl font-bold text-forest-900">
        Getting things ready…
      </p>
    </main>
  );
}
