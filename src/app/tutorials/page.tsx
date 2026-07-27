import Link from "next/link";

interface Tutorial {
  title: string;
  description: string;
  src: string;
}

const FREE_TUTORIALS: Tutorial[] = [
  {
    title: "Sign up & generate your first week",
    description:
      "Create a church account, see the free-plan brand setup screen, then turn a scripture reference into a full week of captions and graphics.",
    src: "/tutorials/free-01-signup-and-first-week.webm",
  },
  {
    title: "Understanding free plan limits",
    description:
      "A look at what's built into the free tier: built-in styles with a small watermark, no logo/photo upload, and one generated week every 7 days.",
    src: "/tutorials/free-02-plan-limits.webm",
  },
];

const PAID_TUTORIALS: Tutorial[] = [
  {
    title: "Brand setup: logo, photos & colors",
    description:
      "On the paid plan, set your own brand colors and upload your church's logo and congregation photos so every graphic looks like it came from your team.",
    src: "/tutorials/paid-01-brand-setup.webm",
  },
  {
    title: "Unlimited weeks, no watermark",
    description:
      "Generate another week of content with no 7-day cap and no watermark, using your own logo and colors, then approve a post for posting.",
    src: "/tutorials/paid-02-unlimited-no-watermark.webm",
  },
];

function TutorialCard({ tutorial }: { tutorial: Tutorial }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4">
      <video
        src={tutorial.src}
        controls
        preload="metadata"
        className="w-full rounded-md bg-black"
      />
      <div>
        <h3 className="font-semibold text-brand-dark">{tutorial.title}</h3>
        <p className="mt-1 text-sm text-gray-600">{tutorial.description}</p>
      </div>
    </div>
  );
}

export default function TutorialsPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-brand-dark">Tutorials</h1>
          <p className="mt-2 max-w-2xl text-gray-600">
            Short walkthroughs of the real app, recorded end-to-end — no slides, no
            voiceover, just the actual product. Free plan first, then what changes
            once you upgrade.
          </p>
        </div>
        <Link href="/" className="whitespace-nowrap text-sm font-semibold text-brand hover:underline">
          ← Back home
        </Link>
      </div>

      <section className="mb-14">
        <h2 className="mb-4 text-xl font-semibold">Free plan</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {FREE_TUTORIALS.map((t) => (
            <TutorialCard key={t.src} tutorial={t} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Paid plan</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {PAID_TUTORIALS.map((t) => (
            <TutorialCard key={t.src} tutorial={t} />
          ))}
        </div>
      </section>
    </main>
  );
}
