import type { TemplateKey, TemplateProps } from "./types";
import { VerseClassic } from "./templates/verse-classic";
import { VerseBold } from "./templates/verse-bold";
import { AnnouncementClean } from "./templates/announcement-clean";
import { PhotoOverlay } from "./templates/photo-overlay";

export const TEMPLATE_REGISTRY: Record<TemplateKey, (props: TemplateProps) => JSX.Element> = {
  "verse-classic": VerseClassic,
  "verse-bold": VerseBold,
  "announcement-clean": AnnouncementClean,
  "photo-overlay": PhotoOverlay,
};
