// Athlete stats shown on the site. This is a hand-updated snapshot, not a live
// feed: after a race, add the result here and bump SNAPSHOT_DATE.
// Sources: Strava (results, bests, session counts) and TrainingPeaks (race calendar).

export const SNAPSHOT_DATE = "2026-12-31";

export type Race = {
  /** Local race day, YYYY-MM-DD */
  date: string;
  name: string;
  detail: string;
  /** Leave out until the race has been run */
  result?: string;
};

export const races: Race[] = [
  { date: "2026-02-01", name: "Tuffman Half Marathon", detail: "Bengaluru", result: "2:15" },
  { date: "2026-04-12", name: "HYROX Bengaluru", detail: "Watch time", result: "1:39:46" },
  { date: "2026-07-25", name: "HYROX Delhi", detail: "Solo, Open Men", result: "1:32:09" },
  { date: "2026-07-26", name: "HYROX Delhi", detail: "Doubles, the day after solo", result: "1:33:14" },
  { date: "2026-09-18", name: "HYROX Mumbai", detail: "Doubles, under 90 for the first time", result: "1:26:29" },
  { date: "2026-10-18", name: "Vedanta Delhi Half Marathon", detail: "Half marathon best", result: "1:44:05" },
  { date: "2026-11-01", name: "Ironman 70.3 Goa", detail: "Relay, 90 km bike leg", result: "3:42" },
  { date: "2026-12-20", name: "Tata Steel World 25K", detail: "Kolkata, run as marathon training", result: "2:06:56" },
  { date: "2027-01-17", name: "Tata Mumbai Marathon", detail: "First full marathon" },
  { date: "2027-01-31", name: "Den Den Ocean Swim", detail: "1 km in open water" },
  { date: "2027-03-07", name: "5150 Chennai", detail: "First full triathlon" },
  { date: "2027-05-09", name: "Ironman 70.3 Da Nang", detail: "1.9 km swim, 90 km bike, 21.1 km run" },
];

export const bests = [
  { distance: "5 km", time: "21:04", pace: "4:13 per km", where: "Time trial, September 2026" },
  { distance: "10 km", time: "46:17", pace: "4:38 per km", where: "During the Delhi half, October 2026" },
  { distance: "Half marathon", time: "1:44:05", pace: "4:56 per km", where: "Delhi, October 2026" },
  { distance: "HYROX solo", time: "1:32:09", pace: "Open Men", where: "Delhi, July 2026" },
  { distance: "HYROX doubles", time: "1:26:29", pace: "Doubles Men", where: "Mumbai, September 2026" },
];

/**
 * Sessions logged on Strava in 2026. HYROX Mumbai is on Strava three times, so
 * its two duplicates (one run, one workout) are left out of these counts.
 */
export const sessions = {
  year: 2026,
  total: 515,
  bySport: [
    { sport: "Run", count: 136, longest: "Longest 32 km" },
    { sport: "Strength", count: 132 },
    { sport: "Swim", count: 108, longest: "Longest 4.2 km" },
    { sport: "Ride", count: 70, longest: "Longest 100 km" },
    { sport: "HYROX, conditioning and other", count: 69 },
  ] as { sport: string; count: number; longest?: string }[],
};

/** HYROX station splits, in the order they are raced */
export const hyroxStations = [
  { station: "Ski erg", solo: "4:38", doubles: "4:26" },
  { station: "Sled push", solo: "3:37", doubles: "2:23" },
  { station: "Sled pull", solo: "5:35", doubles: "4:29" },
  { station: "Burpee broad jump", solo: "6:23", doubles: "3:21" },
  { station: "Row erg", solo: "5:17", doubles: "4:54" },
  { station: "Farmers carry", solo: "1:49", doubles: "1:34" },
  { station: "Sandbag lunge", solo: "5:48", doubles: "3:59" },
  { station: "Wall balls", solo: "7:15", doubles: "4:15" },
];

export const targets = [
  "Finish a full marathon",
  "Finish an Ironman 70.3 on my own",
  "Take HYROX solo under 90 minutes",
  "Complete a full Ironman",
  "Grow to an audience of 100K",
];
