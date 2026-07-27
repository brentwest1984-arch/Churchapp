import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-4xl font-bold text-brand-dark">Church Content Engine</h1>
      <p className="max-w-xl text-lg text-gray-600">
        Turn a weekly scripture reference or sermon title into a full week of branded, ready-to-post
        content — a content calendar, captions, and graphics pre-sized for every platform.
      </p>
      <div className="flex gap-4">
        <Link
          href="/sign-up"
          className="rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark"
        >
          Get started free
        </Link>
        <Link
          href="/sign-in"
          className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
        >
          Sign in
        </Link>
      </div>
      <Link href="/tutorials" className="text-sm font-semibold text-brand hover:underline">
        Watch tutorials →
      </Link>
    </main>
  );
}
