export type Platform = "INSTAGRAM_FEED" | "STORY_REEL" | "TWITTER" | "SQUARE";

export interface Size {
  width: number;
  height: number;
}

export const PLATFORM_SIZES: Record<Platform, Size> = {
  INSTAGRAM_FEED: { width: 1080, height: 1350 },
  STORY_REEL: { width: 1080, height: 1920 },
  TWITTER: { width: 1600, height: 900 },
  SQUARE: { width: 1080, height: 1080 },
};

export const ALL_PLATFORMS: Platform[] = ["INSTAGRAM_FEED", "STORY_REEL", "TWITTER", "SQUARE"];
