import type { Size } from "./sizes";

export interface TemplateProps extends Size {
  brandPrimary: string;
  brandSecondary: string;
  logoDataUri?: string;
  photoDataUri?: string;
  churchName: string;
  headline: string;
  bodyText: string;
  watermark: boolean;
}

export type TemplateKey = "verse-classic" | "verse-bold" | "announcement-clean" | "photo-overlay";
