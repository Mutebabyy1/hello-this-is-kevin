// Client-safe static definitions: banks, hometowns, coworkers, center
// pieces, call lines, and store catalogs. This module is split out of
// content.ts on purpose — the client imports these definitions directly,
// and content.ts also carries every persona script. When the client
// imported from content.ts, the bundler kept the whole module (persona
// dialogue included) in the phone bundle. Nothing here may depend on
// persona/dialogue data. content.ts re-exports everything below so server
// imports are unchanged.

export interface Bank {
  id: string; name: string; acct: string; perk: string;
  trust?: number;    // Chase: +trust at call start
  pay?: number;      // Capital One: payout fraction bonus
  flat?: number;     // Cash App: flat $ per close
  daily?: number;    // SoFi: $ at day start
  credStart?: number; // BoA: starting cred
  upCut?: number;    // Navy Federal: store discount fraction
}
export const BANKS: Bank[] = [
  { id: "chime", name: "Chime", acct: "••4821", perk: "No-fee cushion: +$25 lands every Day 1 — but idle days get it clawed back" },
  { id: "chase", name: "Chase", acct: "••7392", perk: "Big-bank trust: +2 Trust at the start of every call", trust: 2 },
  { id: "wells", name: "Wells Fargo", acct: "••6104", perk: "Old-money name: dad marks start 4 less suspicious", trust: 0 },
  { id: "bofa", name: "Bank of America", acct: "••2287", perk: "Branch network: Street Cred starts at 55 instead of 50", credStart: 55 },
  { id: "capone", name: "Capital One", acct: "••9154", perk: "Cashback habit: +3% on every score, fugitive costs -20%", pay: 0.03 },
  { id: "cashapp", name: "Cash App", acct: "••0443", perk: "Instant transfers: scores land +$15 flat, player transfers free", flat: 15 },
  { id: "navyfed", name: "Navy Federal", acct: "••8316", perk: "Discipline discount: phone upgrades cost 10% less", upCut: 0.10 },
  { id: "sofi", name: "SoFi", acct: "••5570", perk: "Interest trickle: +$10 at every day start", daily: 10 },
];
export function bankById(id: string): Bank { return BANKS.find((b) => b.id === id) ?? BANKS[0]!; }

export const HOMETOWNS = [
  "Connellsville, PA", "Uniontown, PA", "Athens, GA", "Pittsburgh, PA",
  "Morgantown, WV", "Johnstown, PA", "Sparta, GA", "Erie, PA",
  "Scranton, PA", "Altoona, PA", "Youngstown, OH",
];

export const SKINS = ["#f6d7b8", "#eebd93", "#d69a63", "#a96b3f", "#7c4a26", "#54331a"];
export const GENDERS = ["Male", "Female", "Nonbinary"];

export interface Coworker { id: string; name: string; skill: number; bloc: string; trait: string }
export const BLOCS = [
  { id: "closers", name: "Closers' Circle", desc: "Top earners. Protect their own, bury complaints." },
  { id: "owls", name: "Night Owls", desc: "Late-shift ghosts. Hear everything, say nothing." },
  { id: "guard", name: "Old Guard", desc: "Sal's loyalists. Respect the quota, fear the feds." },
  { id: "guns", name: "Young Guns", desc: "Loud, fast, reckless. Heat follows them." },
];
export const COWORKERS: Coworker[] = [
  { id: "denise", name: "Denise 'Big Close' Carter", skill: 9, bloc: "closers", trait: "Closes hard, hates snitches" },
  { id: "marcus", name: "Marcus 'Smooth' Webb", skill: 8, bloc: "closers", trait: "Velvet voice, ice cold" },
  { id: "ray", name: "Ray Delgado", skill: 6, bloc: "owls", trait: "Quiet. Too quiet lately" },
  { id: "priya", name: "Priya Nair", skill: 8, bloc: "owls", trait: "Reads people like scripts" },
  { id: "tommy", name: "Tommy Kowalski", skill: 5, bloc: "guard", trait: "Sal's nephew. Protected" },
  { id: "bigsal2", name: "Frankie Moretti", skill: 6, bloc: "guard", trait: "Twenty years on phones" },
  { id: "wanda", name: "Wanda Pierce", skill: 7, bloc: "guard", trait: "Keeps the floor's secrets" },
  { id: "jaylen", name: "Jaylen Brooks", skill: 7, bloc: "guns", trait: "Fast talker, faster spender" },
  { id: "kiki", name: "Kiki Alvarez", skill: 6, bloc: "guns", trait: "Rug-pull royalty" },
  { id: "deshawn", name: "DeShawn Cole", skill: 5, bloc: "guns", trait: "Always one scheme deep" },
  { id: "greta", name: "Greta Lindqvist", skill: 7, bloc: "owls", trait: "Ice-queen closer, romance vertical" },
  { id: "omar", name: "Omar Haddad", skill: 8, bloc: "closers", trait: "Wire fraud whisperer" },
  { id: "betsy", name: "Betsy Tran", skill: 6, bloc: "guns", trait: "Crypto degen, lovable chaos" },
  { id: "hank", name: "Hank Beaumont", skill: 4, bloc: "guard", trait: "Slow, steady, nosy" },
  { id: "rosa", name: "Rosa Jimenez", skill: 7, bloc: "closers", trait: "Tax vertical queen" },
  { id: "vince", name: "Vince Callahan", skill: 5, bloc: "owls", trait: "Owes everybody money" },
  { id: "nadia", name: "Nadia Volkov", skill: 8, bloc: "guns", trait: "New. Hungry. Watching" },
];

export const CENTER_PIECES: Record<string, { name: string; price: number; minStage: number }> = {
  desk: { name: "Desk + chair", price: 350, minStage: 1 },
  phones: { name: "Phone bank (4 lines)", price: 900, minStage: 1 },
  server: { name: "Server room", price: 3200, minStage: 2 },
  laundry: { name: "Laundry office", price: 4800, minStage: 2 },
  legal: { name: "Legal office", price: 6500, minStage: 3 },
  soundproof: { name: "Soundproofing", price: 2600, minStage: 3 },
};
export const CENTER_STAGE_COSTS = [0, 1500, 6000, 18000, 45000];

export const RECOVER_LINES = [
  { t: "“Hold on — let me start over. I think we got crossed wires, and that's on me.”", su: -22, tr: 2 },
  { t: "“You know what? Forget the script. Let me just be straight with you.”", su: -18, tr: 5 },
  { t: "“I hear you. If I were you, I'd be suspicious too. Ask me anything.”", su: -15, tr: 8 },
];

export const FLAVOR_LINES = [
  { id: "joke", t: "Crack a small joke", tr: 4, su: 2, r: "…Okay, that one was pretty good. Go on." },
  { id: "weather", t: "Talk about the weather", tr: 3, su: 0, r: "Right? This weather. Anyway — you were saying?" },
  { id: "compliment", t: "Compliment their home/voice/garden", tr: 5, su: 3, r: "Well. Thank you. Nobody says that anymore. Continue." },
  { id: "silence", t: "Let the silence sit", tr: 2, su: -3, r: "…Hello? Oh — you're still there. Thoughtful pause. Go ahead." },
];

export const SKILL_DEFS = [
  { id: "speech", name: "🗣 Speech", desc: "+1 Trust after every line you pick, per level." },
  { id: "charm", name: "😏 Charm", desc: "−1 Suspicion after every line, per level." },
  { id: "tech", name: "💻 Tech Talk", desc: "+4% payout per level." },
  { id: "nerve", name: "🧊 Nerve", desc: "−2 Heat per level on every close." },
];
export const UPGRADE_DEFS = [
  { id: "battery", name: "🔋 Battery+", desc: "Per level: calls cost 3 fewer minutes of floor time.", base: 120 },
  { id: "signal", name: "📶 Signal Booster", desc: "Per level: −4% starting Suspicion on every call.", base: 150 },
  { id: "voice", name: "🎙 Voice Module", desc: "Per level: +1 Trust after every line.", base: 180 },
  { id: "cpu", name: "⚡ Processor", desc: "Per level: +3% payout on closes.", base: 200 },
];
export const UTIL_APPS = [
  { id: "voicechanger", name: "VoiceMod", price: 200, desc: "Voice changer. Suspicion gains cut 20% while ON — toggle in Store." },
  { id: "recorder", name: "Call Recorder", price: 150, desc: "Wins build Street Cred (+2/close). BUT a reported recorded call adds +6 heat." },
  { id: "personakit", name: "Persona Kit", price: 250, desc: "Fake identities: +3 starting Trust on Romance and Medicare calls." },
  { id: "leadscan", name: "Lead Scanner", price: 180, desc: "The strongest line on each beat gets a ◆ marker in the Phone app." },
];
export const RINGTONES: { id: string; name: string; price: number; note: string }[] = [
  { id: "default", name: "Default Beep", price: 0, note: "It beeps. Phones have done this since forever." },
  { id: "siren", name: "Federal Siren (joke)", price: 25, note: "Your coworkers will have opinions. Sal already does." },
  { id: "cash", name: "Cha-Ching", price: 40, note: "For operators who need the sound of the thing." },
  { id: "nokia", name: "Gran Vals (the classic)", price: 60, note: "Instantly dates you and disarms grandmothers." },
  { id: "smooth", name: "Smooth Operator", price: 90, note: "No need to ask. He's a smooth operator." },
];
