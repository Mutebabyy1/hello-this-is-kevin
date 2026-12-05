// Client-side snapshot types (mirror of the getState payload).
import type { PlayerState } from "../../server/src/types";
export type { PlayerState } from "../../server/src/types";
export type { MarketAsset, CorpState, WorldState } from "../../server/src/types";

export interface PubPlayer {
  id: number; name: string; isHost: boolean; status: string; tier: number;
  todayEarned: number; netWorth: number; titles: string[]; blocId: string | null;
  online: boolean; captures: number; hometown: string; fedCase: number;
  centerStage: number; coinSym: string | null; stanceToMe: number; holdsMyCoin: number;
}

export interface NewsItem {
  id: number; seq: number; kind: string; actorId: number | null;
  text: string; label: string; data: Record<string, unknown> & { reactions?: Record<string, string[]> };
}

export interface ChatMsg {
  id: number; seq: number; thread: string; senderId: number | null;
  senderName: string; body: string; reactions: Record<string, string[]>;
}

export interface CallView {
  name: string; kind: string; trust: number; susp: number; winTrust: number;
  log: { who: string; text: string }[];
  beatText: string | null; choices: string[]; sting: boolean; duoWith: number | null;
  recoverAvailable: boolean; bestChoice: number;
}

export interface Snap {
  room: { code: string; phase: string; pace: number; seasonLength: number; hostId: number | null };
  world: {
    clockMin: number; day: number; season: number; seasonDay: number; seasonLen: number;
    dateLabel: string; timeLabel: string; weekend: boolean;
    fedPressure: number; floorRep: number; journalist: number;
    market: Record<string, import("../../server/src/types").MarketAsset>;
    corps: Record<string, import("../../server/src/types").CorpState>;
    blacklist: { personaKey: string; label: string; by: string }[];
    plans: { id: number; author: string; text: string; day: number }[];
    script: { options: number[]; winner: number; votes: Record<string, number>; live: number };
    tableGoal: { desc: string; target: number; progress: number; done: boolean; reward: string } | null;
    insurancePool: number; insuranceMembers: number[];
    safehouse: { fund: number; level: number }; bailRotation: number[];
    bets: import("../../server/src/types").Bet[];
    plaques: import("../../server/src/types").Plaque[];
    legacyCards: import("../../server/src/types").LegacyCard[];
    syndicate: import("../../server/src/types").Syndicate | null;
    services: import("../../server/src/types").ServiceListing[];
    bounties: import("../../server/src/types").Bounty[];
    auction: { personaKey: string; label: string; bids: Record<string, number>; endsAtMin: number } | null;
    raid: { active: boolean; day: number; shreds: Record<string, number>; resolved: boolean } | null;
    huddle: { untilMin: number; reason: string } | null;
    draft: { season: number; order: number[]; turnIdx: number; picked: Record<string, string[]> } | null;
    pot: { season: number; contributions: Record<string, number>; total: number; done: boolean } | null;
    coworkers: Record<string, { todayEarned: number; seasonEarned: number; rate: number; mood: string }>;
    informantKnown: boolean; informantFed: boolean; seq: number;
    weather: { id: string; label: string; icon: string };
    salMood: { kind: string; day: number };
    stickyNote: string;
    challenge: { desc: string; target: number; kind: string; reward: number; day: number } | null;
    contracts: { id: number; client: string; desc: string; kind: string; n: number; reward: number }[];
    favors: { id: number; fromId: string; text: string; reward: string; day: number }[];
    rival: { name: string; netWorth: number; sal: boolean };
    agentName: string; startedAtMs: number;
    leadVote: { season: number; votes: Record<string, string>; winner: string } | null;
    moods: { coworkers: Record<string, string>; sal: string; climate: string; personas: Record<string, string> };
  };
  me: { id: number; isHost: boolean; state: PlayerState; netWorth: number; quota: number; quotaBase: number; payoutMult: number; callView: CallView | null };
  players: PubPlayer[];
  news: NewsItem[];
  catchup: { seq: number; text: string; label: string }[];
  chat: ChatMsg[];
  meta: {
    banks: { id: string; name: string; perk: string }[];
    hometowns: string[];
    blocs: { id: string; name: string; desc: string }[];
    coworkers: { id: string; name: string; skill: number; bloc: string; trait: string }[];
    jurisdictions: Record<string, { name: string; fee: number; scrutiny: number; speed: string }>;
    lifestyle: { id: string; name: string; price: number; stress: number }[];
    corps: { id: string; name: string; stockSym: string; stages: string[]; basePay: number }[];
    personas: { key: string; label: string; name: string; vertical: string; hint: string; payout: number; sting: boolean; rare: boolean }[];
    scripts: { id: string; name: string; bonus: string; vertical: string }[];
    counts: { personas: number; lines: number };
  };
}
