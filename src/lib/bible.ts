export type BibleTranslation = "KJV" | "NIV" | "ESV";

export interface VerseLookup {
  reference: string;
  text: string;
  translation: BibleTranslation;
  attribution?: string;
}

/**
 * Public-domain KJV lookup via bible-api.com (no key required).
 * NIV/ESV are licensed translations — wiring those up requires signing up
 * for the Bible Gateway / API.Bible/ESV API and showing their required
 * attribution string per-translation. Left as a stub for v1.1.
 */
export async function lookupVerse(
  reference: string,
  translation: BibleTranslation = "KJV"
): Promise<VerseLookup> {
  if (translation !== "KJV") {
    throw new Error(
      `${translation} requires a licensed Bible API integration, not yet configured. Use KJV for now.`
    );
  }

  const res = await fetch(
    `https://bible-api.com/${encodeURIComponent(reference)}?translation=kjv`
  );

  if (!res.ok) {
    throw new Error(`Could not find scripture reference "${reference}".`);
  }

  const data = (await res.json()) as { reference: string; text: string };

  return {
    reference: data.reference,
    text: data.text.trim().replace(/\s+/g, " "),
    translation: "KJV",
  };
}
