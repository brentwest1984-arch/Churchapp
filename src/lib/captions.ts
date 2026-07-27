export type PostType = "ANNOUNCEMENT" | "VERSE_GRAPHIC" | "BEHIND_THE_SCENES";

export interface CaptionInput {
  churchName: string;
  sermonTitle?: string | null;
  scriptureRef?: string | null;
  scriptureText?: string | null;
  blurb?: string | null;
  serviceDate: Date;
}

const DAY_FORMAT = new Intl.DateTimeFormat("en-US", { weekday: "long" });
const DATE_FORMAT = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric" });

function topic(input: CaptionInput) {
  return input.sermonTitle?.trim() || input.scriptureRef?.trim() || "this week's message";
}

/**
 * Simple rule-based caption variations (no per-call AI generation, keeping
 * marginal cost near zero). Admin edits these inline before approving.
 */
export function generateCaptions(input: CaptionInput): Record<PostType, string> {
  const day = DAY_FORMAT.format(input.serviceDate);
  const date = DATE_FORMAT.format(input.serviceDate);
  const what = topic(input);
  const blurb = input.blurb?.trim();

  const announcement = [
    `Join us this ${day}, ${date}, as we dive into ${what}. ${blurb ? blurb + " " : ""}We'd love to see you there! 🙌`,
    `Save the date: ${day}, ${date} — ${what}. Bring a friend and come as you are.`,
  ][0];

  const verseGraphic = input.scriptureText
    ? `"${input.scriptureText}" — ${input.scriptureRef}\n\nHold on to this word this week. ${blurb ?? ""}`.trim()
    : `This week we're reflecting on ${what}. ${blurb ?? ""}`.trim();

  const behindTheScenes = `Getting ready for ${day}! Our team has been praying and preparing for ${what} — can't wait to worship together. See you soon! ${blurb ? "\n\n" + blurb : ""}`.trim();

  return {
    ANNOUNCEMENT: announcement,
    VERSE_GRAPHIC: verseGraphic,
    BEHIND_THE_SCENES: behindTheScenes,
  };
}
