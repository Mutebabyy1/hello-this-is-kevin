// Shared types between server actions and the client. Type-only module.

export type Jurisdiction = "caymans" | "panama" | "dubai" | "okafor";

export interface Profile {
  name: string;
  gender: string;
  skin: string;
  bankId: string;
  hometown: string;
}

export interface MarketAsset {
  sym: string;
  name: string;
  kind: "crypto" | "stock" | "coin";
  price: number;
  open: number;
  high: number;
  low: number;
  history: number[];
  vol: number; // volatility per tick
  drift: number;
  hype?: number; // player coins
  hypeDay?: number; // day index the hypeGain counter belongs to
  hypeGain?: number; // hype gained from shilling that day (SP sanitizer: +30/day cap)
  pool?: number; // player coin liquidity pool
  ownerId?: number;
  dead?: boolean;
}

export interface CorpState {
  id: string;
  security: number; // 0..100, shared
  hardenedDays: number;
  lastHitDay: number;
  stockSym: string;
  earningsDay: number; // day index of this season's earnings print
  flipped: boolean; // an insider was bribed into a permanent asset
}

export interface PersonaPoolState {
  busyBy: number | null;
  busyUntil: number; // clockMin
  cooldownUntil: number; // clockMin
  grudge: number; // shared suspicion memory (#36)
  workedCount: number;
}

export interface CoworkerState {
  todayEarned: number;
  seasonEarned: number;
  rate: number; // $ per game hour
  mood: string;
}

export interface PlanNote {
  id: number;
  author: string;
  text: string;
  day: number;
}

export interface Bet {
  id: number;
  creatorId: number;
  creatorName: string;
  desc: string;
  kind: "firstCapture" | "manual";
  stake: number;
  entries: { playerId: number; name: string; pick: string }[];
  settled: boolean;
  winnerName?: string;
}

export interface ServiceListing {
  id: number;
  sellerId: number;
  sellerName: string;
  kind: "leads" | "laundry" | "fixer";
  desc: string;
  price: number;
}

export interface Bounty {
  id: number;
  posterId: number;
  posterName: string;
  targetId: number;
  targetName: string;
  amount: number;
  kind: "sabotage" | "expose";
  claimedBy?: string;
}

export interface Plaque {
  id: number;
  title: string;
  holder: string;
  detail: string;
  season: number;
}

export interface LegacyCard {
  playerName: string;
  season: number;
  earned: number;
  biggestBag: number;
  captures: number;
  ending: string;
}

export interface Syndicate {
  owners: number[];
  formerOwners?: number[]; // withdrew their share and left; cannot rejoin to drain the treasury
  stage: number;
  pieces: string[];
  staff: string[];
  balance: number;
  name: string;
}

export interface WorldState {
  v: 1;
  clockMin: number;
  lastTickMs: number;
  market: Record<string, MarketAsset>;
  corps: Record<string, CorpState>;
  fedPressure: number;
  quietDays: number;
  floorRep: number;
  informantId: string;
  informantKnownBy: number[];
  informantFed: boolean;
  journalist: number;
  blacklist: { personaKey: string; label: string; by: string }[];
  plans: PlanNote[];
  scriptDay: number;
  scriptOptions: number[];
  scriptVotes: Record<string, number>;
  scriptWinner: number;
  scriptLive: number;
  tableGoal: { desc: string; target: number; progress: number; done: boolean; reward: string } | null;
  insurancePool: number;
  insuranceMembers: number[];
  safehouseFund: number;
  safehouseLevel: number;
  bailRotation: number[];
  bets: Bet[];
  pool: Record<string, PersonaPoolState>;
  coworkers: Record<string, CoworkerState>;
  plaques: Plaque[];
  legacyCards: LegacyCard[];
  syndicate: Syndicate | null;
  services: ServiceListing[];
  bounties: Bounty[];
  auction: { personaKey: string; label: string; bids: Record<string, number>; endsAtMin: number } | null;
  raid: { active: boolean; day: number; shreds: Record<string, number>; resolved: boolean } | null;
  huddle: { untilMin: number; reason: string } | null;
  draft: { season: number; order: number[]; turnIdx: number; picked: Record<string, string[]> } | null;
  pot: { season: number; contributions: Record<string, number>; total: number; done: boolean } | null;
  seasonPlaquesGiven: number;
  // Season anchor (SEASON LENGTH LAW: every season runs 14–30 days). The
  // world carries the CURRENT season's number, the day index it started on,
  // and its length in days, so season math survives a length change without
  // renumbering seasons already played. seasonLen for the NEXT season comes
  // from the room's configured length (clamped 14–30) at rollover.
  seasonNo: number;
  seasonStartDay: number;
  seasonLen: number;
  pressConfDay: number;
  holidayDay: number;
  firstCaptureSeason: number;
  pleaNamer: string;
  // --- unification port: SP depth systems ---
  weather: { id: string; label: string; day: number };
  salMood: { kind: "generous" | "standard" | "sour"; day: number };
  // Emotional layer (post-Grand-Pass Phase 1): every NPC carries a live
  // emotional state + a short emotional memory. Keyed by coworker id,
  // persona key, "sal", "mom", "silas". Fondness decays fast; grief and
  // humiliation decay slowest; scar memories never fully heal.
  emotions: Record<string, { e: string; i: number; mem: { text: string; e: string; day: number; scar?: boolean }[] }>;
  stickyIdx: number;
  challenge: { desc: string; target: number; kind: string; reward: number; day: number } | null;
  contracts: { id: number; client: string; desc: string; kind: string; n: number; reward: number }[];
  favors: { id: number; fromId: string; text: string; reward: string; day: number; heat?: number; cred?: number; stance?: number }[];
  rivalName: string;
  rivalNetWorth: number;
  rivalSal: boolean; // Sal himself is the rival after someone quits him
  startedAtMs: number;
  agentName: string; // current federal lead (fatigue rotates in greener agents)
  ciLeakDone: boolean;
  leadVote: { season: number; votes: Record<string, string>; winner: string } | null;
}

export interface ActiveCall {
  personaKey: string;
  name: string;
  kind: string; // vertical or 'corp' or 'sting'
  beat: number;
  trust: number;
  susp: number;
  log: { who: string; text: string }[];
  sting: boolean;
  corpId?: string;
  corpStage?: number;
  duoWith?: number;
  duoSplit?: number;
  handoffBonus?: boolean;
  lookoutBy?: string;
  startedMin: number;
  freeUsed: number;
  recoverUsed?: boolean;
  traps?: number;
  fxDone?: boolean;
  nameOverride?: string;
  maxSusp?: number;
  usedFreeTextFinal?: boolean;
  stanceFlavor?: string;
  bigotMeter?: number; bigotRanted?: boolean;
  freeTrustGained?: number; // trust bought with free text on this call (capped; see callText)
  freeReplies?: string[]; // free-text reply lines this persona has already used on THIS call (never-repeat)
}

// Per-NPC conversation memory for Messages threads: every line the NPC has
// sent this player (hard dedup — an NPC never repeats a line in a thread),
// the topic of a question the NPC asked that the player hasn't answered yet,
// and the topics the conversation has already covered.
export interface ChatMem {
  used: string[];
  pending: string;
  covered: string[];
}

export interface QueueItem {
  id: string;
  personaKey: string;
  name: string;
  hint: string;
  kind: string;
  nameOverride?: string;
  callbackAt?: number; // game-minute the persona asked to be called back
  premium?: boolean;
  quick?: string; // SP quick-call flavor: noanswer | wrong | voicemail
  inbound?: boolean;
  expiresDay?: number; // bought/inbound leads survive rollover until this day
}

export interface PlayerState {
  v: 1;
  profile: Profile;
  status: "free" | "jailed" | "fugitive" | "lifer";
  jailReleaseDay: number;
  captures: number;
  hostedBy: number | null;
  balance: number;
  offshore: Record<Jurisdiction, number>;
  movedDay: number;
  movedToday: number;
  portfolio: Record<string, { qty: number; avg: number }>;
  shorts: Record<string, { qty: number; entry: number; margin: number }>;
  alerts: { id: number; sym: string; dir: "above" | "below"; price: number }[];
  limitOrders: { id: number; sym: string; side: "buy" | "sell"; qty: number; price: number }[];
  coinSym: string | null;
  heat: number;
  fedCase: number;
  stress: number;
  cred: number;
  tier: number;
  daysMet: number;
  strikes: number;
  todayEarned: number;
  todayCalls: number;
  todayReports: number;
  lastDayProcessed: number;
  queue: QueueItem[];
  activeCall: ActiveCall | null;
  regulars: Record<string, { trust: number; closes: number; lastDay: number; lastPay?: number }>;
  crew: { coworkerId: string; loyalty: number; wage: number }[];
  blocId: string | null;
  center: { stage: number; pieces: string[]; staff: string[]; name: string; independent: boolean };
  lifestyle: string[];
  titles: string[];
  lawyerTier: number;
  fixerAccess: boolean;
  hasInsurance: boolean;
  confiscated: string[];
  graceDays: number;
  whisperLeft: number;
  duoInvite: { fromId: number; fromName: string; split: number; day?: number } | null;
  loans: { id: number; otherId: number; otherName: string; amount: number; dueDay: number; dir: "owe" | "owed" | "pending" }[];
  stance: Record<string, number>;
  receipts: { text: string; day: number }[];
  stats: {
    earned: number; callsWon: number; callsLost: number; reports: number;
    biggestBag: number; coinsLaunched: number; rugPulls: number;
    transfers: number; corpCloses: number; shreds: number; daysPlayed: number;
  };
  seasonEarned: number;
  seasonCaptures?: number; // captures THIS season (Last Free / Ghost Start); absent on older saves
  seasonRugPulls?: number; // rug pulls THIS season (Rug King / Rug Royalty)
  endedSeason: number;
  momThreadDay: number;
  journalistTalked: number;
  appealFund: number;
  // --- unification port: SP depth systems ---
  evidence: string[]; // the evidence locker: itemized exhibits against you
  notes: Record<string, string>; // pinned notes on persona contact cards
  pendingOffshore: { jur: string; amount: number; landDay: number }[];
  difficulty: "casual" | "standard" | "shark";
  pendingDifficulty: "casual" | "standard" | "shark" | null;
  skills: Record<string, number>;
  skillPoints: number;
  upgrades: Record<string, number>;
  utils: string[];
  voiceModOn: boolean;
  ringtones: string[];
  ringtone: string;
  burnersSeason: number;
  burnerSeason: number;
  burnerStock: number; // stocked burners (tutorial starter bundle) — spent free via burnerUse, same shed ladder + season cap as bought ones
  tutorialDone: boolean; // starter-bundle reward already granted to this operator (server-side, once ever)
  chimeCushionSeason: number; // season the Chime Day-1 cushion landed
  lastRecap: { earned: number; calls: number; heatDelta: number; marketMove: string; day: number } | null;
  legacyPerks: string[];
  silasState: string; // "" | caught | robbed | reclaimed | half
  silasStolen: number;
  margaret: string; // "" | closed | refunded | doubled | hungup
  callbackDue: number; // day Margaret's callback lands (0 = none)
  danDue: number; // day Dan Ellis calls (0 = none)
  ricoUnlocked: boolean;
  decoySeason: number;
  pleaRounds: number;
  pleaOffer: number; // % of sentence the feds currently offer off
  subpoenaDay: number; // day a subpoena is waiting (0 = none)
  poach: { coworkerId: string; offer: number; day: number } | null;
  openHouse: { name: string; trait: string; plant: boolean; wage: number } | null;
  staffVerticals: Record<string, string>;
  contractActive: { desc: string; kind: string; n: number; progress: number; reward: number; client: string } | null;
  yogurt: number;
  endedKind: string; // "" | retired | legit | disappeared | sold
  insiderFlips: string[];
  insiderShorted: string[];
  vex: { called: number; right: number; lastTipDay: number; pendingSym: string; pendingDir: number; pendingDay: number; pendingPrice: number };
  momTopics: string[];
  chatMem: Record<string, ChatMem>; // keyed "mom" | "sal" | coworker id
  restChoice: string; // tonight's wind-down: "" | sleep | oil | mom
  challengeProgress: number;
  challengeDoneDay: number;
  leadVotes: number;
}
