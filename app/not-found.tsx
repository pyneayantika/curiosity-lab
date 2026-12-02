import { ButtonLink } from "@/components/ButtonLink";
import { Pip } from "@/components/Pip";

export default function NotFound() {
  return (
    <main className="bg-leaves flex min-h-screen flex-col items-center justify-center gap-5 px-4 py-8 text-center">
      <Pip mood="curious" size={120} />
      <h1 className="kid-heading">We can&apos;t find that page</h1>
      <p className="text-xl">It may have wandered off like a curious ant.</p>
      <div className="w-full max-w-xs">
        <ButtonLink href="/">Go home</ButtonLink>
      </div>
    </main>
  );
}
