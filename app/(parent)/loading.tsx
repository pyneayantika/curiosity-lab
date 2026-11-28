export default function Loading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center justify-center px-4" aria-busy="true">
      <p role="status" className="text-lg text-slate-700">
        Loading...
      </p>
    </main>
  );
}
