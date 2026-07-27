import { prisma } from "@/lib/db";
import { generateCaptions, type PostType } from "@/lib/captions";
import { suggestSchedule } from "@/lib/calendar";
import { renderTemplateToPng, fileToDataUri } from "@/lib/render/engine";
import { ALL_PLATFORMS, PLATFORM_SIZES } from "@/lib/render/sizes";
import { saveRender } from "@/lib/storage";
import type { TemplateKey } from "@/lib/render/types";
import { randomUUID } from "crypto";

const TEMPLATE_FOR_POST_TYPE: Record<PostType, TemplateKey> = {
  VERSE_GRAPHIC: "verse-classic",
  ANNOUNCEMENT: "announcement-clean",
  BEHIND_THE_SCENES: "photo-overlay",
};

const STRUCTURE_FOR_TEMPLATE_KEY: Record<TemplateKey, string> = {
  "verse-classic": "verse-classic",
  "verse-bold": "verse-bold",
  "announcement-clean": "announcement-clean",
  "photo-overlay": "photo-overlay",
};

function headlineFor(postType: PostType, params: {
  scriptureRef?: string | null;
  sermonTitle?: string | null;
}): string {
  if (postType === "VERSE_GRAPHIC") return params.scriptureRef?.trim() || "This Week's Verse";
  if (postType === "ANNOUNCEMENT") return params.sermonTitle?.trim() || "Join Us This Sunday";
  return "Behind the Scenes";
}

function bodyTextFor(postType: PostType, params: {
  scriptureRef?: string | null;
  scriptureText?: string | null;
  sermonTitle?: string | null;
  blurb?: string | null;
}): string {
  if (postType === "VERSE_GRAPHIC") {
    return (
      params.scriptureText?.trim() ||
      params.sermonTitle?.trim() ||
      params.blurb?.trim() ||
      (params.scriptureRef ? `Join us as we read ${params.scriptureRef} together this week.` : "")
    );
  }
  return params.blurb?.trim() || params.sermonTitle?.trim() || "We can't wait to see you.";
}

export async function generateContentWeekPosts(contentWeekId: string) {
  const contentWeek = await prisma.contentWeek.findUniqueOrThrow({
    where: { id: contentWeekId },
    include: { church: { include: { photoLibrary: true } } },
  });

  const church = contentWeek.church;
  const isFree = church.subscriptionTier === "FREE";

  const captions = generateCaptions({
    churchName: church.name,
    sermonTitle: contentWeek.sermonTitle,
    scriptureRef: contentWeek.scriptureRef,
    scriptureText: contentWeek.scriptureText,
    blurb: contentWeek.blurb,
    serviceDate: contentWeek.date,
  });
  const schedule = suggestSchedule(contentWeek.date);

  const logoDataUri = church.logoUrl ? await fileToDataUri(church.logoUrl) : undefined;
  const photoDataUri = church.photoLibrary[0]
    ? await fileToDataUri(church.photoLibrary[0].url)
    : undefined;

  const templates = await prisma.template.findMany();
  const templateByStructure = new Map(templates.map((t) => [t.structure, t]));

  await prisma.generatedPost.deleteMany({ where: { contentWeekId } });

  const postTypes: PostType[] = ["ANNOUNCEMENT", "VERSE_GRAPHIC", "BEHIND_THE_SCENES"];

  for (const postType of postTypes) {
    const templateKey = TEMPLATE_FOR_POST_TYPE[postType];
    const structure = STRUCTURE_FOR_TEMPLATE_KEY[templateKey];
    const template = templateByStructure.get(structure);
    if (!template) {
      throw new Error(`Template with structure "${structure}" not seeded. Run prisma:seed.`);
    }

    const headline = headlineFor(postType, contentWeek);
    const bodyText = bodyTextFor(postType, contentWeek);

    for (const platform of ALL_PLATFORMS) {
      const size = PLATFORM_SIZES[platform];

      const png = await renderTemplateToPng({
        templateKey,
        width: size.width,
        height: size.height,
        props: {
          brandPrimary: church.brandColorPrimary,
          brandSecondary: church.brandColorSecondary,
          logoDataUri,
          photoDataUri: templateKey === "photo-overlay" ? photoDataUri : undefined,
          churchName: church.name,
          headline,
          bodyText,
          watermark: isFree,
        },
      });

      const filename = `${randomUUID()}.png`;
      const imageUrl = await saveRender(png, filename);

      await prisma.generatedPost.create({
        data: {
          contentWeekId,
          templateId: template.id,
          postType,
          platform,
          captionText: captions[postType],
          imageUrl,
          suggestedAt: schedule[postType],
          status: "DRAFT",
        },
      });
    }
  }

  return prisma.generatedPost.findMany({ where: { contentWeekId } });
}
