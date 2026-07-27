import type { PostType } from "./captions";

const DAY_MS = 24 * 60 * 60 * 1000;

function atTime(date: Date, hour: number, minute = 0): Date {
  const d = new Date(date);
  d.setHours(hour, minute, 0, 0);
  return d;
}

/**
 * Suggests when each post type should go out relative to the service date,
 * building anticipation mid-week and reminding right before/on the day.
 */
export function suggestSchedule(serviceDate: Date): Record<PostType, Date> {
  const wednesdayBefore = atTime(new Date(serviceDate.getTime() - 4 * DAY_MS), 17, 0);
  const fridayBefore = atTime(new Date(serviceDate.getTime() - 2 * DAY_MS), 9, 0);
  const dayOf = atTime(serviceDate, 8, 0);

  return {
    BEHIND_THE_SCENES: wednesdayBefore,
    VERSE_GRAPHIC: fridayBefore,
    ANNOUNCEMENT: dayOf,
  };
}
