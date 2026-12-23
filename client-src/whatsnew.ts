// What's New — plain-language summaries of updates that actually shipped,
// newest first. To announce a new update, add one entry at the TOP of this
// list with a fresh id; players who have not seen it will find it on the
// main menu, and once they have opened it, it vanishes from their list for
// good (seen ids live in this browser, next to the operator key).
export interface GameUpdate {
  id: string;
  date: string;
  title: string;
  summary: string;
}

export const UPDATES: GameUpdate[] = [
  {
    id: "2026-12-16-taxonomy-qa",
    date: "Dec 16, 2026",
    title: "Steadier books, fairer imports",
    summary:
      "A full quality pass across the game. Imported single-player saves now cross over once per operator with a bounded veteran start, so a forged code can't mint a fortune in a shared room. Bets, bounties, plans, and listings can no longer collide and vanish when operators post at the same instant, boards and alert lists have sane caps so rooms stay fast, buttons got bigger tap targets, and a few lines of wording got corrected.",
  },
  {
    id: "2026-12-10-polish-pass",
    date: "Dec 10, 2026",
    title: "The big polish pass — faster and steadier",
    summary:
      "The whole game got a deep tune-up. Every app is grouped into labeled sections so nothing takes endless scrolling to find, the money math was re-checked to the dollar (fees, quotas, payouts, and burners all print exactly what they charge), and rooms now stay steady when all four operators act at the same moment — no lost transfers, no duplicated messages. Loading and the live sync are noticeably faster, and a corporate insider who's ready to flip can now actually be flipped from the Leads screen.",
  },
  {
    id: "2026-12-10-organization",
    date: "Dec 10, 2026",
    title: "Everything's easier to find",
    summary:
      "Every app on the phone is now organized into labeled groups — tap a label at the top to switch, instead of scrolling one long column to hunt for something. Long lists (the news wire, leads, the store, your messages) got search boxes and show-more buttons, so the first screen of every app is the part you actually use. Wording across the game got a grammar and clarity pass, too.",
  },
  {
    id: "2026-12-09-menu-tutorial",
    date: "Dec 9, 2026",
    title: "Main menu + optional tutorial",
    summary:
      "The game now opens on a main menu: Continue back to your operator, start or join a room, or run the new tutorial. The tutorial is seven short steps, skippable at any point and replayable from Settings — finish it once and a starter bundle lands on your operator: $250 plus a stocked burner. It pays once, ever; replays are for the knowledge.",
  },
  {
    id: "2026-12-05-player-counter",
    date: "Dec 5, 2026",
    title: "The owner can count the floor",
    summary:
      "A private player counter now lets the game's owner see how many operators and rooms exist, how many joined today or this week, and how many have been active in the last day — counted from the game's own saved operators, never from page views. It shows totals only: no names, no room codes, nothing about your run.",
  },
  {
    id: "2026-12-04-multiplayer-launch",
    date: "Dec 4, 2026",
    title: "Multiplayer launch — one world, up to 4 operators",
    summary:
      "Hello, This Is Kevin went multiplayer: up to four operators share one living world in a room, with a shared news wire, shared markets, a shared federal investigation, and a persona pool that remembers what any of you did. Seasons run 14–30 days, the quota law is printed on the Floor (quotas +10% a tier, payouts +15%), and single-player saves can cross over with a KEVIN1 code.",
  },
];

const SEEN_KEY = "kevin-whatsnew-seen";

export function loadSeenUpdates(): string[] {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    const arr = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : [];
  } catch { return []; }
}

export function markUpdateSeen(id: string) {
  try {
    const seen = loadSeenUpdates();
    if (!seen.includes(id)) localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, id]));
  } catch { /* storage blocked — the update simply stays listed */ }
}
