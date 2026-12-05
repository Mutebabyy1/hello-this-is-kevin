// Static game content: banks, hometowns, coworkers/blocs, personas, corps.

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
  { id: "wells", name: "Wells Fargo", acct: "••6104", perk: "Old-money name: angry marks start 4 less suspicious", trust: 0 },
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

export interface Choice { t: string; tr: number; su: number; r: string; fx?: string; trap?: boolean; tell?: boolean; feed?: boolean; calm?: boolean }
export interface Beat { v: string; choices: Choice[] }
export interface Persona {
  key: string; label: string; name: string; age: number; vertical: string;
  startTrust: number; startSusp: number; winTrust: number; payout: number;
  heatWin: number; heatReport: number; open: string; hint: string;
  beats: Beat[]; sting?: boolean; rare?: boolean; bigot?: boolean;
  winLine?: string; loseLine?: string; keywords?: string[]; family?: string; cat?: string;
}

const P = (p: Persona) => p;
export const PERSONAS: Persona[] = [
  P({ key: "grandma", label: "The Grandma", name: "Eleanor Whitfield", age: 78, vertical: "Tech Support",
    startTrust: 25, startSusp: 5, winTrust: 70, payout: 780, heatWin: 8, heatReport: 4,
    open: "Medicare Benefits", hint: "Sweet, muddled since her husband passed. Patience wins.",
    beats: [
      { v: "Hello? …Hello, who is this, dear?", choices: [
        { t: "Hi ma'am, this is Kevin from Medicare Benefits. How are you today?", tr: 12, su: 0, r: "Oh — Medicare? Well, I'm alright, sweetie. Just put the kettle on." },
        { t: "This is Kevin. Your benefits card has been flagged, we need to act fast.", tr: 0, su: 16, r: "Flagged?! Oh my. Oh dear, that sounds serious…" },
        { t: "Is this the lady of the house? You've been selected for a prize.", tr: -6, su: 20, r: "A prize? I don't enter contests, young man." } ] },
      { v: "A new card? I only just learned where to put the old one, ha. What's wrong with it?", choices: [
        { t: "Nothing's wrong, ma'am — the new one just has a chip, and extra grocery benefits on it.", tr: 14, su: 0, r: "Grocery benefits? Lord knows the prices these days. Go on, dear." },
        { t: "The old system shuts down Friday. After that it just stops working.", tr: 4, su: 12, r: "Stops working? At the pharmacy too? Oh, I don't like the sound of that." },
        { t: "I just need a few details off the old card to issue the new one.", tr: -2, su: 18, r: "Details? My Harold always said never give details on the phone…" } ] },
      { v: "My Harold handled all the paperwork. Since he passed, I get so muddled with these things.", choices: [
        { t: "Take your time, ma'am. I'll walk you through it, one step at a time.", tr: 16, su: -4, r: "You're very kind. Harold would've liked you. Alright — what do you need?" },
        { t: "I understand, but the deadline is today, ma'am.", tr: 2, su: 10, r: "Today? Oh… oh, alright, let me find my glasses." },
        { t: "Just read me the number on the card, that's all I need.", tr: -4, su: 22, r: "Just like that? Harold's voice is in my head right now, young man…" } ] } ] }),
  P({ key: "vet", label: "The Vet", name: "Raymond Cole", age: 67, vertical: "Tech Support",
    startTrust: 15, startSusp: 20, winTrust: 68, payout: 920, heatWin: 9, heatReport: 6,
    open: "VA Benefits Desk", hint: "Ex-Marine. Respect and straight talk; hates being rushed.",
    beats: [
      { v: "Cole. State your business.", choices: [
        { t: "Mr. Cole, Kevin with the VA benefits desk — calling about your updated coverage, sir.", tr: 10, su: 0, r: "Coverage? VA never calls me. …Go on." },
        { t: "Sir, there's an urgent problem with your benefits.", tr: -2, su: 18, r: "Urgent. Sure. And I'm the Queen of England." },
        { t: "Is this the residence of Raymond Cole? You qualify for a rebate.", tr: -8, su: 22, r: "Rebate. Son, I did two tours. Try again." } ] },
      { v: "What kind of updated coverage? Speak plain.", choices: [
        { t: "Plain it is: your card's being reissued with the new chip. No cost, no catch.", tr: 14, su: -2, r: "No catch. Hm. First time for everything." },
        { t: "It's complicated, sir, but I need to verify your file first.", tr: 0, su: 14, r: "Complicated is what people say before they lie." },
        { t: "If we don't do this today you could lose the pharmacy benefit.", tr: 2, su: 12, r: "Threatening a vet's meds. Bold move." } ] },
      { v: "You sound like my grandson. He works phones too. Alright, what do you need from me?", choices: [
        { t: "Just confirm the details on your current card so the new one matches, sir.", tr: 12, su: 2, r: "…Alright. You've been straight with me. Mostly." },
        { t: "Your Social and the card number. Quick and we're done.", tr: -6, su: 24, r: "And there it is. Knew it." },
        { t: "Nothing scary — read me the numbers and I'll handle the rest.", tr: 6, su: 8, r: "Handle the rest, huh. …Fine." } ] } ] }),
  P({ key: "teacher", label: "The Teacher", name: "Marjorie Finch", age: 59, vertical: "Tax",
    startTrust: 20, startSusp: 12, winTrust: 70, payout: 1150, heatWin: 11, heatReport: 6,
    open: "IRS Resolution Line", hint: "Retired teacher. Notices grammar AND lies.",
    beats: [
      { v: "Hello, Finch residence. Who's calling, please?", choices: [
        { t: "Mrs. Finch, Kevin from the IRS resolution line — about a notice mailed to you.", tr: 10, su: 2, r: "A notice? I never received a notice. But go on." },
        { t: "Ma'am, you owe back taxes and there's a warrant being prepared.", tr: -4, su: 20, r: "A warrant? The IRS doesn't call about warrants, young man." },
        { t: "This is about your refund — it's been increased!", tr: 0, su: 14, r: "Increased? I filed in February. Hmm." } ] },
      { v: "I taught civics for thirty years. The IRS sends letters, not phone calls.", choices: [
        { t: "You're right, ma'am — letters first. This call is the follow-up your letter mentioned.", tr: 14, su: -4, r: "…The letter did say a case worker might call. Continue." },
        { t: "Policy changed this year, ma'am. Everything's by phone now.", tr: -2, su: 16, r: "Policy changed. I see. And pigs fly in April." },
        { t: "If you'd rather, we can let the lien process start.", tr: -6, su: 18, r: "Threats are not an argument, Kevin." } ] },
      { v: "You've been more polite than the last one who called. What exactly do you need?", choices: [
        { t: "Verify the details on the notice so I can close this in your favor, ma'am.", tr: 14, su: 0, r: "In my favor. Alright, Kevin. You've earned a listen." },
        { t: "Payment today by gift card settles it.", tr: -10, su: 30, r: "Gift cards. I graded papers harder than this scam." },
        { t: "Your filing ID and the amount from line 24.", tr: 8, su: 6, r: "Line 24… you do know the form. Go on." } ] } ] }),
  P({ key: "pastor", label: "The Pastor", name: "Ezekiel Grant", age: 63, vertical: "Romance",
    startTrust: 30, startSusp: 4, winTrust: 72, payout: 1040, heatWin: 8, heatReport: 3,
    open: "Community Outreach", hint: "Lonely widower pastor. Kindness is the whole key.",
    beats: [
      { v: "Grace and peace, this is Pastor Grant. How can I help you?", choices: [
        { t: "Pastor, it's Kevin — we met through the community outreach list. Just checking in on you.", tr: 12, su: 0, r: "Well, bless you for calling. It's quiet here since Ruth passed." },
        { t: "Sir, your church's tax status is under review.", tr: -4, su: 16, r: "Under review? The Lord provides, but the IRS confuses." },
        { t: "You've been chosen for a ministry grant, Pastor.", tr: 2, su: 12, r: "A grant? We didn't apply for any grant, son." } ] },
      { v: "Ruth handled the fellowship. Now it's just me and the cat. You said outreach?", choices: [
        { t: "Yes sir — we pair folks with a phone friend. And there's a small support fund for widowers.", tr: 14, su: 0, r: "A phone friend… I'd like that more than I can say." },
        { t: "The fund needs your account details to deposit, Pastor.", tr: -2, su: 18, r: "Straight to money. Ruth warned me about calls like this." },
        { t: "Tell me about Ruth, Pastor. She sounds wonderful.", tr: 16, su: -4, r: "She was the whole choir, son. The whole choir." } ] },
      { v: "You've got a good heart, Kevin. What's this fund paperwork, then?", choices: [
        { t: "Simple, Pastor — confirm your details and the congregation fund releases it.", tr: 12, su: 2, r: "Alright. The Lord put you on my phone today, I suppose." },
        { t: "Just need the church account and routing numbers.", tr: 0, su: 16, r: "The church account? That's the congregation's money, son…" },
        { t: "No rush at all, Pastor. Whenever you're ready.", tr: 10, su: -2, r: "Patient man. Ruth would've fed you pie. Go ahead." } ] } ] }),
  P({ key: "degen", label: "The Degen", name: "Tyler Brennan", age: 29, vertical: "Crypto",
    startTrust: 22, startSusp: 10, winTrust: 64, payout: 1380, heatWin: 10, heatReport: 5,
    open: "CoinVault Exchange", hint: "Crypto gambler, FOMO-driven. Feed the greed, carefully.",
    beats: [
      { v: "Yo, who is this? Make it fast, I'm watching charts.", choices: [
        { t: "Kevin, CoinVault exchange desk. Your account flagged for an early-access allocation.", tr: 12, su: 0, r: "Allocation? For what — talk to me." },
        { t: "Your wallet's been compromised, we need to move your coins now.", tr: 0, su: 18, r: "Compromised? Nah, I got 2FA on everything, bro." },
        { t: "You qualify for a refund on trading fees.", tr: -4, su: 14, r: "Fees? I lose money on purpose, I don't need refunds." } ] },
      { v: "Early access to what? If this is another rug I'm hanging up.", choices: [
        { t: "Pre-listing tranche. The last one did 6x in a week — your tier qualifies first.", tr: 14, su: 2, r: "6x… I watched that one from the sidelines. Still hurts." },
        { t: "Can't say the name until you verify the wallet.", tr: -2, su: 16, r: "Verify the wallet. That's literally the scam, bro." },
        { t: "It's guaranteed, man. Zero risk.", tr: -6, su: 20, r: "Guaranteed. In crypto. Okay, scammer." } ] },
      { v: "Alright, I'm in — but if my girl asks, I was never here. What do I do?", choices: [
        { t: "Confirm the wallet details on your account page and I'll release the tranche.", tr: 12, su: 4, r: "Releasing… okay. Don't make me regret this, Kevin." },
        { t: "Send the coins to the secure wallet first.", tr: -8, su: 26, r: "Send first? That's page one of the scam book, man." },
        { t: "Walk with me step by step — two minutes and you're allocated.", tr: 10, su: 0, r: "Two minutes. Clock's running." } ] } ] }),
  P({ key: "exec", label: "The Exec", name: "Victoria Hale", age: 47, vertical: "Wire Fraud",
    startTrust: 10, startSusp: 26, winTrust: 74, payout: 2300, heatWin: 14, heatReport: 9,
    open: "Treasury Wire Desk", hint: "CFO. The Wire Whale. Ice cold — precision or death.",
    beats: [
      { v: "Hale. You have thirty seconds.", choices: [
        { t: "Ms. Hale, Kevin, treasury wire desk. A wire to your vendor was flagged for review.", tr: 10, su: 2, r: "Flagged? Which vendor. Quickly." },
        { t: "Ma'am, your company's accounts are being frozen today.", tr: -6, su: 22, r: "Frozen. By a phone call. Cute. Goodbye—" },
        { t: "I'm calling about an exciting investment opportunity—", tr: -12, su: 30, r: "Wrong number forever. *click pending*" } ] },
      { v: "The Singapore wire? That cleared Tuesday. What review?", choices: [
        { t: "It cleared, yes — the review is on the beneficiary bank's sanctions update. Routine, but time-sensitive.", tr: 14, su: -2, r: "Sanctions update… that IS this quarter's headache. Continue." },
        { t: "I can't share details until you verify yourself.", tr: -2, su: 18, r: "You called ME, Kevin. Verify yourself." },
        { t: "If it lapses, the wire reverses and your vendor walks.", tr: 2, su: 14, r: "Scare tactics are for retail, Kevin." } ] },
      { v: "You know the regs better than my compliance officer. What do you need?", choices: [
        { t: "Confirm the wire details from your side and I'll lift the flag in-system.", tr: 12, su: 4, r: "…Fine. But I'm logging this call, Kevin." },
        { t: "Re-route the payment through our secure portal link.", tr: -4, su: 20, r: "A link. From a stranger. No." },
        { t: "Just the authorizing credentials, ma'am, and we're done.", tr: -8, su: 26, r: "Credentials. There's the tell. I knew it." } ] } ] }),
  P({ key: "lonely", label: "The Lonely Heart", name: "Diane Kowalski", age: 55, vertical: "Romance",
    startTrust: 28, startSusp: 6, winTrust: 72, payout: 990, heatWin: 7, heatReport: 3,
    open: "Dating App Match", hint: "Widow, new to dating apps. Warmth first, always.",
    beats: [
      { v: "Hello? Oh — is this… the app said someone might call?", choices: [
        { t: "Hi Diane, it's Kevin — we matched on the app. Your profile made me smile.", tr: 14, su: 0, r: "Oh my. Nobody's called me from an app before. Hi, Kevin." },
        { t: "Diane, this is about your account verification fee.", tr: -6, su: 18, r: "Fee? The app said it was free…" },
        { t: "You sound older than your pictures, Diane.", tr: -14, su: 26, r: "Excuse me? That's a terrible thing to say." } ] },
      { v: "My daughter set this up. She says I need to 'get back out there.' It's been three years since Tom.", choices: [
        { t: "Tom would want you happy, Diane. Tell me about him — only if you want.", tr: 16, su: -4, r: "He laughed at everything. Even my cooking. Especially my cooking." },
        { t: "Three years is long enough. Let's talk about us.", tr: 2, su: 10, r: "Us? We just met, Kevin. Slow down." },
        { t: "Diane, I should tell you — I'm deploying overseas soon.", tr: 4, su: 8, r: "Deploying? The app said you were local…" } ] },
      { v: "I like talking to you, Kevin. You actually listen. The app keeps asking me to verify with a gift card, though — is that normal?", choices: [
        { t: "That's actually a scam going around, Diane — don't. I'll report it for you; just confirm your details with me here.", tr: 12, su: 4, r: "You'd do that? You really are one of the good ones." },
        { t: "Yes, that's normal — buy the card and read me the numbers.", tr: -8, su: 24, r: "Read you the numbers… Tom would tell me to hang up." },
        { t: "Ignore the app. You only need me now, Diane.", tr: 0, su: 16, r: "Only need you? That's… a lot, Kevin." } ] } ] }),
  P({ key: "smallbiz", label: "The Shopkeeper", name: "Frank Delgado", age: 52, vertical: "Tax",
    startTrust: 18, startSusp: 14, winTrust: 68, payout: 1210, heatWin: 10, heatReport: 6,
    open: "Business Tax Line", hint: "Runs a deli, drowning in paperwork. Speak plain, speak numbers.",
    beats: [
      { v: "Delgado's, Frank speaking — make it quick, lunch rush.", choices: [
        { t: "Mr. Delgado, Kevin, business tax line — your quarterly filing has a credit you haven't claimed.", tr: 12, su: 0, r: "A credit? First good news from you people. Talk." },
        { t: "Your business is being audited, effective immediately.", tr: -4, su: 18, r: "Audited? I pay my guy every quarter—" },
        { t: "You owe penalties and they compound daily.", tr: -2, su: 16, r: "Penalties for WHAT? I run a deli, not a bank." } ] },
      { v: "A credit. How much are we talking? And why didn't my accountant call?", choices: [
        { t: "He's listed, Mr. Delgado — but credits expire unclaimed, and this one's near the line. I can walk it through.", tr: 12, su: 2, r: "Expire. Everything expires except my rent. Go on." },
        { t: "Your accountant may be part of the problem, sir.", tr: -4, su: 18, r: "Sal's done my books for twenty years. Watch it." },
        { t: "Enough to cover a month of produce, easy.", tr: 6, su: 8, r: "Produce money. Okay, you have my attention." } ] },
      { v: "Alright, Kevin. You've got five minutes before the rush eats me. What do you need?", choices: [
        { t: "Confirm the business details from your filing and I'll release the credit today.", tr: 12, su: 2, r: "Release it today. Music. What details?" },
        { t: "Pay the processing balance first, by card.", tr: -8, su: 24, r: "Pay to get a credit? That's not how credits work, kid." },
        { t: "Just the EIN and the account the refunds go to.", tr: 4, su: 12, r: "The EIN's public, fine — the account? Hmm." } ] } ] }),
  P({ key: "student", label: "The Student", name: "Maya Chen", age: 23, vertical: "Tech Support",
    startTrust: 20, startSusp: 16, winTrust: 66, payout: 640, heatWin: 7, heatReport: 5,
    open: "Campus IT Security", hint: "Grad student, broke, sharper than she sounds.",
    beats: [
      { v: "Uh, hello? Campus IT? I didn't submit a ticket.", choices: [
        { t: "Hi Maya, Kevin with campus IT security — your account showed a login from overseas last night.", tr: 12, su: 2, r: "Overseas? I was asleep. Or writing. Same thing. Is my thesis okay?" },
        { t: "Your account is suspended effective now.", tr: -4, su: 18, r: "Suspended?! I have a deadline Friday!" },
        { t: "You won the student tech grant, Maya!", tr: -2, su: 16, r: "There's no student tech grant. I would know." } ] },
      { v: "If someone's in my account, my whole dissertation draft is in there. What do I do?", choices: [
        { t: "Breathe — the draft's safe. We froze the session. I just need to verify it's really you.", tr: 14, su: -2, r: "Okay. Okay. Verify how?" },
        { t: "Download the secure tool from the link I'll text you.", tr: -4, su: 20, r: "A link. From a cold call. IT would never." },
        { t: "Change your password to the temporary one I give you.", tr: -6, su: 22, r: "Give ME a password? That's backwards, Kevin." } ] },
      { v: "You've been really calm about this. My advisor would've just screamed. What's the verification?", choices: [
        { t: "Confirm the details on your student account and I'll lock the intruder out for good.", tr: 12, su: 2, r: "…Alright. But I'm screenshotting this call log." },
        { t: "Read me the code we text you plus your password.", tr: -8, su: 26, r: "My password? Absolutely not. Reporting this." },
        { t: "Two minutes, Maya — details, and your thesis is safe.", tr: 8, su: 6, r: "Two minutes. Then I call the real IT desk to check." } ] } ] }),
  P({ key: "silas", label: "Silas Crowe", name: "Silas Crowe", age: 44, vertical: "Crypto",
    startTrust: 12, startSusp: 30, winTrust: 80, payout: 1750, heatWin: 12, heatReport: 8,
    open: "Unknown Number", hint: "The reverse-scammer. He is working YOU. Every word is a hook.",
    beats: [
      { v: "Well well. Kevin, is it? I've been expecting a call like this. Do go on.", choices: [
        { t: "Mr. Crowe, this is about your exchange account's verification status.", tr: 8, su: 4, r: "Verification. Of course. Tell me, Kevin — do you like your job?" },
        { t: "Sir, I need to confirm some details urgently.", tr: -2, su: 16, r: "Urgent men make mistakes, Kevin. I collect them." },
        { t: "How did you know my name?", tr: -6, su: 20, r: "I know a great many things. It's a hobby. Like yours." } ] },
      { v: "Your floor runs what, thirty voices? And Sal — how IS Sal these days?", choices: [
        { t: "I don't know any Sal. Focus, Mr. Crowe — your account.", tr: 10, su: 2, r: "No Sal. Noted. Your voice shook, Kevin. Interesting." },
        { t: "Sal's fine. Wait — how do YOU know Sal?", tr: -8, su: 22, r: "Everyone knows Sal. Sal is how people like you happen." },
        { t: "Enough games. Verify the account or lose it.", tr: -4, su: 18, r: "Lose it. Kevin, I don't lose things. I take them." } ] },
      { v: "Last chance to be interesting, Kevin. What do you actually want from me?", choices: [
        { t: "Just the verification details, Mr. Crowe. Then I'm out of your life.", tr: 10, su: 6, r: "Out of my life. Nobody's out of my life once I have their voice, Kevin." },
        { t: "Your wallet keys. There, I said it.", tr: -14, su: 34, r: "Honesty! At last. It won't save you, but I admire it." },
        { t: "…Nothing. Wrong number. Sorry to bother you.", tr: 2, su: 10, r: "Running? The recording of this call is already mine. Sleep well." } ] } ] }),
  P({ key: "sting1", label: "The Mark", name: "Gary Pruitt", age: 61, vertical: "Tax",
    startTrust: 24, startSusp: 8, winTrust: 66, payout: 1080, heatWin: 10, heatReport: 6, sting: true,
    open: "IRS Resolution Line", hint: "Retired, chatty, too agreeable. Something feels… coached.",
    beats: [
      { v: "Hello, Gary Pruitt here. IRS, you said? I was just reading about you folks.", choices: [
        { t: "Mr. Pruitt, Kevin, IRS resolution — about the notice on your 2024 filing.", tr: 12, su: 2, r: "2024 filing. Sure, sure. I keep everything in a shoebox. Everything." },
        { t: "Sir, there's a warrant process starting unless we settle today.", tr: 0, su: 14, r: "A warrant. Huh. And you're recording this call, or am I? Ha." },
        { t: "You sound prepared, Mr. Pruitt.", tr: 4, su: 10, r: "Prepared is my middle name these days. Ask your questions, Kevin." } ] },
      { v: "So what happens if I just… pay it? Walk me through exactly what you'd have me do.", choices: [
        { t: "We verify your filing details first, then settle the balance on record.", tr: 12, su: 2, r: "Verify, then settle. And you'd say this is standard IRS procedure? For the record?" },
        { t: "Gift cards are fastest, Mr. Pruitt.", tr: 2, su: 20, r: "Gift cards. For the IRS. Say that once more, clearly." },
        { t: "…Why do you keep saying 'for the record', sir?", tr: 6, su: 6, r: "Habit. I was in insurance. Everything's for the record." } ] },
      { v: "You're good at this, Kevin. Real good. So — the money goes where, exactly?", choices: [
        { t: "Confirm your details and the system generates the payment route, sir.", tr: 10, su: 4, r: "The system. Right. One more time — your full name and badge number?" },
        { t: "Straight to the resolution account I give you.", tr: -2, su: 22, r: "A personal resolution account. Fascinating. Keep talking." },
        { t: "I think we're done here, Mr. Pruitt. Have a good day.", tr: 4, su: 0, r: "Done? We were just getting somewhere, Kevin. …Hello?" } ] } ] }),
  P({ key: "sting2", label: "The Widow", name: "Carol Sandoval", age: 70, vertical: "Romance",
    startTrust: 30, startSusp: 4, winTrust: 70, payout: 1120, heatWin: 10, heatReport: 6, sting: true,
    open: "Dating App Match", hint: "Warm, lonely, perfect victim. Almost TOO perfect.",
    beats: [
      { v: "Hello, dear. The app said a gentleman would call. You sound young.", choices: [
        { t: "Hi Carol, it's Kevin. Your smile in that garden photo — I had to call.", tr: 14, su: 0, r: "The garden photo. My late husband took that. You notice details, Kevin." },
        { t: "Carol, before anything, the app needs a verification payment.", tr: -6, su: 20, r: "Payment already? You move fast for a gentleman." },
        { t: "Tell me about yourself, Carol. All of it.", tr: 10, su: 2, r: "All of it? My, my. Where does a girl start…" } ] },
      { v: "I've been so lonely since Robert. Do you really live nearby, Kevin? Really?", choices: [
        { t: "Twenty minutes away, Carol. Close enough for coffee when you're ready.", tr: 12, su: 2, r: "Coffee. He'd ask about coffee too. The other one. Never mind me, dear." },
        { t: "I'm actually overseas right now, but my heart's there.", tr: 0, su: 16, r: "Overseas. Of course you are. They always are, in the reports." },
        { t: "Nearby enough. What matters is this connection, Carol.", tr: 8, su: 6, r: "This connection. You say the sweetest, strangest things." } ] },
      { v: "Before we go further, dear — my son set up my phone. He says it records everything for my safety. Isn't that sweet?", choices: [
        { t: "Very sweet, Carol. Family looking out. Now — about the support fund for widows…", tr: 6, su: 10, r: "The fund. Yes. Tell me ALL about the fund, Kevin. Slowly." },
        { t: "…Records everything. Then let's keep this simple, Carol.", tr: 4, su: 6, r: "Simple. Hmm. You went quiet, dear. Cat got your tongue?" },
        { t: "That's fine, Carol. I have nothing to hide.", tr: 8, su: 4, r: "Nothing to hide. Wonderful. Then you won't mind my son listening in. Son? He's on the line." } ] } ] }),
  P({ key: "nurse", label: "The Nurse", name: "Angela Brooks", age: 41, vertical: "Tech Support",
    startTrust: 16, startSusp: 18, winTrust: 66, payout: 860, heatWin: 8, heatReport: 5,
    open: "Hospital IT", hint: "Night-shift nurse, exhausted, no patience for scripts.",
    beats: [
      { v: "This is Angela. I'm on break, this better be fast.", choices: [
        { t: "Ms. Brooks, Kevin, hospital IT — your login was used on a terminal you weren't assigned.", tr: 12, su: 2, r: "Not my terminal? I float wards, Kevin. Half the hospital uses my login. Kidding. Mostly." },
        { t: "Your credentials have been stolen, act now.", tr: -2, su: 16, r: "Stolen. On my break. Of course." },
        { t: "You've been selected for the staff tech upgrade.", tr: -4, su: 14, r: "Upgrade? We still fax things, Kevin." } ] },
      { v: "I have eleven minutes left of break. What does IT need, exactly?", choices: [
        { t: "Confirm your staff details so I can flag the rogue session, not yours.", tr: 12, su: 0, r: "Flag the rogue one. Fine. Which details?" },
        { t: "Install the remote tool and I'll fix it from here.", tr: -6, su: 22, r: "Remote tool on a hospital machine? HIPAA would like a word." },
        { t: "Your employee ID and password, quickly please.", tr: -8, su: 24, r: "My password. To a stranger. On break. No." } ] },
      { v: "You know what, you sound legit enough and I'm too tired to fight. What do I confirm?", choices: [
        { t: "The details on your staff account, Ms. Brooks — then you're back to your break.", tr: 12, su: 2, r: "…Fine. But if my coffee's cold, I'm blaming you personally." },
        { t: "Everything — ID, password, and the code on your phone.", tr: -6, su: 24, r: "And the code too. There's the scam. Bye, Kevin." },
        { t: "Almost done — two minutes of details and the flag is lifted.", tr: 8, su: 6, r: "Clock's ticking, Kevin. Go." } ] } ] }),
  P({ key: "farmer", label: "The Farmer", name: "Walter Boone", age: 71, vertical: "Wire Fraud",
    startTrust: 26, startSusp: 8, winTrust: 70, payout: 1540, heatWin: 11, heatReport: 5,
    open: "Ag Equipment Finance", hint: "Land-rich, cash-tight, selling a tractor. Smells nonsense fast.",
    beats: [
      { v: "Boone. If you're selling something, I'm hanging up.", choices: [
        { t: "Mr. Boone, Kevin — ag equipment finance. It's about the buyer for your tractor.", tr: 12, su: 0, r: "The buyer? Fella from two counties over. What about him?" },
        { t: "Sir, your equipment loan is in default.", tr: -4, su: 18, r: "Default? I paid that note in March, boy." },
        { t: "You've won a farm equipment grant!", tr: -6, su: 16, r: "Won. Nobody wins nothing. Try the next farm." } ] },
      { v: "Buyer wired the money Tuesday, he says. My bank says nothing landed. That why you're calling?", choices: [
        { t: "Exactly, Mr. Boone — the wire's held in review. I can get it released today.", tr: 14, su: 2, r: "Held. He said it'd be instant. City people and their wires." },
        { t: "The buyer's a fraud, sir. We need your account to reverse it.", tr: 0, su: 16, r: "Fraud? Met the man. Shook his hand. Try again." },
        { t: "There's a release fee, small, then it clears.", tr: -2, su: 18, r: "A fee to get MY money. There's the smell." } ] },
      { v: "You sound like you actually know wires, son. Most don't. What do you need to release it?", choices: [
        { t: "Confirm the receiving account details from your side, Mr. Boone, and I lift the hold.", tr: 12, su: 2, r: "…Alright. You've been straight. Mostly. Go on." },
        { t: "Send a smaller wire first to verify the channel.", tr: -10, su: 28, r: "Send money to get money. Boy, I was born at night, not last night." },
        { t: "Just the account and routing, sir — two minutes.", tr: 6, su: 10, r: "Two minutes. Then I call my bank myself to check your story." } ] } ] }),
  P({ key: "realtor", label: "The Realtor", name: "Sandra Voss", age: 49, vertical: "Wire Fraud",
    startTrust: 14, startSusp: 22, winTrust: 72, payout: 1980, heatWin: 13, heatReport: 8,
    open: "Title Company", hint: "Closing three deals this week. Wire fraud is her literal job fear.",
    beats: [
      { v: "Sandra Voss, Keystone Realty. Make it count.", choices: [
        { t: "Ms. Voss, Kevin with the title company — updated wire instructions for Friday's closing.", tr: 10, su: 4, r: "Updated instructions? We verified those Monday. Who approved this?" },
        { t: "Your closing funds are at risk, act immediately.", tr: -4, su: 20, r: "At risk. Everyone says that. Names and file numbers, please." },
        { t: "I'm calling to offer you a better title rate—", tr: -10, su: 24, r: "A sales call? During closing week? Goodbye." } ] },
      { v: "File number first, Kevin. If you have it, we talk. If not, we don't.", choices: [
        { t: "The Henderson file, Ms. Voss — the beneficiary bank changed its routing this morning.", tr: 12, su: 2, r: "…The Henderson file. Okay. Banks HAVE been merging. Continue." },
        { t: "I can't disclose the file until you verify.", tr: -4, su: 20, r: "You can't disclose. Then neither can I. Bye." },
        { t: "All three of your closings, actually. Big week.", tr: 2, su: 14, r: "Flattery and vagueness. A bold strategy." } ] },
      { v: "You have the file and the bank merger checks out. So what exactly changes?", choices: [
        { t: "Confirm the current instructions on your side and I'll issue the corrected set.", tr: 12, su: 4, r: "…Fine. But I verify everything twice, Kevin. Everything." },
        { t: "Wire to the new account in the email I just sent.", tr: -6, su: 24, r: "An email. With new instructions. That's the exact fraud the FBI warned us about." },
        { t: "Just authorize the change and we're done.", tr: -4, su: 20, r: "Authorize blind. Never. Not in nine years of closings." } ] } ] }),
  P({ key: "gamer", label: "The Gamer", name: "Jae Park", age: 24, vertical: "Crypto",
    startTrust: 24, startSusp: 12, winTrust: 62, payout: 720, heatWin: 7, heatReport: 4,
    open: "CoinVault Exchange", hint: "Streams games, buys every skin and coin. Fast, distracted.",
    beats: [
      { v: "Yeah? Jae. I'm mid-game, talk fast.", choices: [
        { t: "Kevin, CoinVault — your account got flagged for the creator airdrop. Big one.", tr: 12, su: 0, r: "Airdrop? Creator? Say more, but fast." },
        { t: "Your wallet's drained unless you act now.", tr: -2, su: 18, r: "Drained? I literally just checked it. Cap." },
        { t: "You owe exchange fees, pay today.", tr: -4, su: 14, r: "Fees? I have like forty bucks in there." } ] },
      { v: "Creator airdrop — how much? And why me, I have like 200 followers.", choices: [
        { t: "Small channels first this round — that's the point. Allocation scales with your wallet tier.", tr: 12, su: 2, r: "Small channels first. Okay that's actually a good strategy. Go on." },
        { t: "Verify the wallet and you'll see the amount.", tr: -2, su: 16, r: "Verify first, amount later. Classic. Try again." },
        { t: "Life-changing money, Jae. Trust me.", tr: -6, su: 18, r: "Trust me is what people say right before the rug." } ] },
      { v: "Alright I'm pausing the game. That's how serious I am. What do I do?", choices: [
        { t: "Confirm your account details and the airdrop lands today.", tr: 12, su: 2, r: "Landing today. Okay Kevin, don't fumble this." },
        { t: "Move your coins to the airdrop wallet first.", tr: -8, su: 26, r: "Move first? Nah. I've seen this movie." },
        { t: "Two steps, Jae. Details, then done.", tr: 8, su: 4, r: "Two steps. Fine. Chat's watching, no pressure." } ] } ] }),
  P({ key: "whale", label: "The Whale", name: "Anonymous Holder", age: 38, vertical: "Crypto",
    startTrust: 8, startSusp: 30, winTrust: 78, payout: 3100, heatWin: 15, heatReport: 10, rare: true,
    open: "Private Desk", hint: "Moves six figures before breakfast. Auction-grade lead. One wrong word ends it.",
    beats: [
      { v: "You have my private line. That alone is a problem. Speak.", choices: [
        { t: "Kevin, private desk. A tranche of the pre-listing is being placed quietly — your tier was named.", tr: 10, su: 2, r: "Named by whom. …Continue. Carefully." },
        { t: "Sir, huge opportunity, zero risk, act fast—", tr: -14, su: 34, r: "*click*" },
        { t: "Your wallet was flagged in a compliance sweep.", tr: -4, su: 20, r: "My wallets are cleaner than your conscience. Next." } ] },
      { v: "Quiet placements leak. Why is this one on a phone call?", choices: [
        { t: "Because the desk closes the book in an hour, and your allocation needs a voice confirm. That's the rule.", tr: 12, su: 0, r: "Voice confirm IS the rule at my tier. …Go on." },
        { t: "Phones are more secure than email, sir.", tr: -2, su: 16, r: "Phones are how poor people get robbed. Try again." },
        { t: "Just verify and you're in, it's that simple.", tr: -6, su: 22, r: "Simple. Nothing at this level is simple." } ] },
      { v: "You know the choreography, Kevin. I'll give you that. Final step?", choices: [
        { t: "Confirm the desk details on your side and the placement is yours.", tr: 12, su: 4, r: "…Done carefully, or not at all. Proceed." },
        { t: "Wire the placement to the desk wallet now.", tr: -8, su: 28, r: "Wire first, papers later. You almost had me, Kevin." },
        { t: "Details, sir. Then we never spoke.", tr: 8, su: 6, r: "We never spoke. I like that part." } ] } ] }),
  // ---- BIGOT PERSONAS (Phase 2, on the emotions engine) ----
  // The comedy is their absurdity: coded language only, NO slurs. They sour
  // as "tells" accumulate (bigotMeter in act.ts) unless VoiceMod hides the
  // operator or the operator plays along (calm lines). Closing one pays the
  // BIGOT TAX (+25%) and scars them with embarrassment.
  P({ key: "bigot_walter", label: "The Old-Timer", name: "Walter Briggs", age: 71, vertical: "Warranty",
    startTrust: 38, startSusp: 30, winTrust: 68, payout: 700, heatWin: 3, heatReport: 2, bigot: true,
    open: "Maple Street", hint: "Cranky old-timer, home-warranty pitch. He 'can just tell.' Play along with the neighborhood talk and he melts.",
    beats: [
      { v: "Briggs. Who's this? …A warranty? Speak up, the TV's on. I've had this house forty years. Forty. Back when this street was — well. You know.", choices: [
        { t: "Mr. Briggs, it's the warranty office about your coverage. Forty years in one house — they don't build neighbors like that anymore.", tr: 12, su: 2, r: "…They do NOT. The new people — well. You sound all right. What's expiring?" },
        { t: "Sir, your home warranty lapses Friday. I just need two minutes.", tr: 4, su: 8, r: "Two minutes. Everybody says two minutes. Where's this office, exactly?" },
        { t: "Let's skip the small talk — your deductible doubles Monday.", tr: -4, su: 16, r: "Deductible. Hmph. You people and your deadlines." } ] },
      { v: "My grandson says these calls are all scams now. Says the voices aren't even from here anymore. He's at college. Liberal arts. We don't talk holidays.", choices: [
        { t: "Your grandson worries because he loves you, Mr. Briggs. Check the paperwork yourself — my name's right on your renewal letter.", tr: 12, su: 0, calm: true, r: "…It IS on the letter. Huh. And he does call Sundays. Fine. Fine! What do I sign?" },
        { t: "College teaches them to fear everything, sir. You're from the generation that checks the locks itself.", tr: 10, su: 4, calm: true, r: "TWICE a night, son. Twice. Okay — walk me through it." },
        { t: "With respect, your grandson's generation can't change a tire.", tr: 2, su: 12, r: "He can't! But — wait. How'd you know that? Who told you about the tire?" } ] },
      { v: "…All right. You've been respectful. My wife — God rest her — she handled the papers. Read me the renewal one more time, slow.", choices: [
        { t: "Slow as you need, Mr. Briggs. Page one: your coverage, your name, your forty years — all still on it.", tr: 14, su: 0, r: "…She'd have liked you. Renew it. And — whoever you are — thanks for not rushing an old man." },
        { t: "It's the standard renewal, same as last year. Sign and we're done.", tr: 4, su: 8, r: "Standard. Hmph. Nothing's standard anymore. …Fine. But I'm telling my grandson I checked." } ] } ],
    winLine: "Walter Briggs renewed. He told the answering machine you were 'one of the good ones.' He meant it as the highest honor he owns.",
    loseLine: "Walter hung up muttering about the neighborhood. The neighborhood is a cul-de-sac of retirees." }),
  P({ key: "bigot_deb", label: "The HOA Enforcer", name: "Deborah Calloway", age: 58, vertical: "Medicare",
    startTrust: 34, startSusp: 36, winTrust: 70, payout: 820, heatWin: 3, heatReport: 2, bigot: true,
    open: "Willow Creek HOA", hint: "Runs the HOA like a border checkpoint. Senior-plan pitch. Agree that standards have slipped and she'll sign anything.",
    beats: [
      { v: "Deborah Calloway, Willow Creek. If this is about the Hendersons' fence, I have PHOTOS. If it's not — state your business and your full name.", choices: [
        { t: "Ms. Calloway, it's the senior benefits office. And between us — the Hendersons' fence IS two inches over. But first, your plan review.", tr: 12, su: 2, calm: true, r: "TWO INCHES. Vindication. …All right, benefits office. You have my attention, which is not given freely." },
        { t: "It's about your Medicare supplement, ma'am. Two minutes.", tr: 4, su: 10, r: "Ma'am. Nobody under sixty says ma'am like that anymore. Where is this office located?" },
        { t: "Your supplement has a gap the new residents are exploiting — I mean, using.", tr: 0, su: 14, r: "New residents. Using MY supplement pool? Read me everything. Slowly." } ] },
      { v: "I vet everyone who comes into this community. Everyone. The gate code changes monthly because of — well. People figure it out. People who shouldn't.", choices: [
        { t: "A community is only as strong as its standards, Ms. Calloway. Your plan review is exactly that kind of standard.", tr: 12, su: 0, calm: true, r: "EXACTLY. Put that on the newsletter. …Proceed with the review." },
        { t: "The gate code thing — that's between you and the board. I'm just the benefits office.", tr: 6, su: 8, r: "Just the benefits office. Hmm. Your voice is very — never mind. Continue." },
        { t: "Honestly the gate stuff sounds exhausting. The plan, though —", tr: -4, su: 16, r: "Exhausting? EXHAUSTING is a trampoline in a front yard, young man. Focus." } ] },
      { v: "You've been more professional than the last four callers combined. One of them — I won't say what I thought. Finalize the review.", choices: [
        { t: "Finalizing, Ms. Calloway. Your standards stay covered — all of them, in writing, effective Monday.", tr: 14, su: 0, r: "In writing. Effective Monday. …I'll allow it. And I'm noting your name in the GOOD column." },
        { t: "Done after this step. Just confirm the details.", tr: 6, su: 6, r: "Confirming. But I'm cc'ing the board. I cc the board on everything." } ] } ],
    winLine: "Deborah Calloway approved her plan review and filed your voice under 'acceptable.' The GOOD column is laminated.",
    loseLine: "Deborah hung up to photograph a fence. Her own fence. For the file." }),
  P({ key: "bigot_ray", label: "The Conspiracy Uncle", name: "Ray Pruitt", age: 63, vertical: "Crypto",
    startTrust: 40, startSusp: 34, winTrust: 70, payout: 900, heatWin: 4, heatReport: 2, bigot: true,
    open: "Off a forum", hint: "Conspiracy uncle buying 'patriot coins.' He trusts nobody — except anyone who agrees the truth is being hidden. Agree harder than him.",
    beats: [
      { v: "Yeah? Who's this? If you're selling something, the government's already listening, so make it good. They record everything. EVERYTHING.", choices: [
        { t: "Then let's give them something to hear, Ray. It's about your coin allocation — the one they don't list on the news.", tr: 12, su: 2, calm: true, r: "…The unlisted one? You KNOW about the unlisted one? Okay. Okay, talk." },
        { t: "It's the exchange desk, Mr. Pruitt. Your portfolio review is ready.", tr: 4, su: 10, r: "Exchange desk. Sure. And I'm the Queen of England. Where's the desk, Ray asks. WHERE." },
        { t: "Sir, this is a courtesy call about fees.", tr: -2, su: 14, r: "FEES. There it is. They always start with fees. My nephew warned me about voices like — anyway." } ] },
      { v: "I did my own research. Three forums, two newsletters, one guy at the VFW who's NEVER been wrong. He says the coins are how THEY track us. Or how we escape. Depends on the day.", choices: [
        { t: "The VFW guy's right on both counts, Ray. It tracks the people who buy through the big exchanges. The private desk — that's the escape hatch.", tr: 13, su: 0, calm: true, r: "THE ESCAPE HATCH. That's what Gerald SAID. Word for word! Move my allocation. All of it." },
        { t: "Research matters. That's why the desk called you directly instead of emailing — email's read, Ray.", tr: 10, su: 2, calm: true, r: "Email's READ. Finally, a voice that gets it. Go on." },
        { t: "Forums aren't really research, sir, but the allocation is real.", tr: -6, su: 18, r: "Not research? NOT RESEARCH? Three forums, Kevin-or-whatever. THREE." } ] },
      { v: "You've got the sound of a man who's seen behind the curtain. Final step, and make it the real one, not the one for the recording.", choices: [
        { t: "The real one, Ray: confirm the desk wallet and your allocation moves off the big exchanges tonight. Untracked. Unlisted.", tr: 14, su: 0, r: "Tonight. Unlisted. …If Gerald asks, I knew before he did. Move it." },
        { t: "Confirm the standard transfer and we're set.", tr: 5, su: 8, r: "Standard. Nothing's standard. …But Gerald vouched. Fine. Confirming." } ] } ],
    winLine: "Ray Pruitt moved his allocation and posted about it in three forums. He described you as 'clearly one of us.' Gerald agrees.",
    loseLine: "Ray hung up to tell the VFW. The VFW has heard this one before. They have a form for it." }),
  P({ key: "bigot_chip", label: "The Club Gatekeeper", name: "Chip Harrington III", age: 66, vertical: "Wire Fraud",
    startTrust: 30, startSusp: 40, winTrust: 72, payout: 1400, heatWin: 5, heatReport: 3, bigot: true,
    open: "The Fairhaven Club", hint: "Country-club gatekeeper, club-dues wire pitch. Old-money manners are the password: names, schools, and 'our kind of people' — play the part and he wires happily.",
    beats: [
      { v: "Harrington. …The club office? No — you'd have the club voice. State your name and who referred you. We don't take cold calls at Fairhaven. We barely take warm ones.", choices: [
        { t: "Of course, Mr. Harrington. It's the club's wire desk — the dues restructuring. The Whitmores' office referred the call.", tr: 12, su: 2, calm: true, r: "The Whitmores. Hmm. Dreadful people, excellent referrals. …Go on." },
        { t: "It's about your club dues wire, sir. There's a discrepancy.", tr: 4, su: 10, r: "A discrepancy. At FAIRHAVEN. Your accent is — where did you say the desk was?" },
        { t: "Just confirm the wire details and the dues post today.", tr: -4, su: 16, r: "'Just.' Nobody says 'just' at this club. We have a word for people who — never mind." } ] },
      { v: "Membership here is a legacy, young man. My grandfather's name is on the boathouse. We protect that. From elements. All kinds of elements.", choices: [
        { t: "The restructuring protects exactly that, sir — legacy members' dues locked before the new intake prices theirs. Your grandfather's rate, preserved.", tr: 13, su: 0, calm: true, r: "The boathouse rate. Preserved. …You understand the place. Wire it." },
        { t: "Legacy is the whole point of the new structure. The board wrote it for the founding families.", tr: 10, su: 2, calm: true, r: "The founding families. Yes. YES. The board finally did something. Proceed." },
        { t: "Elements is a strong word, sir. The wire, though —", tr: -2, su: 14, r: "Strong words are a Fairhaven tradition. So is hanging up on salesmen." } ] },
      { v: "You've been… surprisingly clubbable. Final confirmation, and do use the proper channel. We have channels for a reason.", choices: [
        { t: "The proper channel, Mr. Harrington: confirm the desk details and the founding-family rate posts tonight. The boathouse stays yours.", tr: 14, su: 0, r: "Tonight. The boathouse. …Wire confirmed. And — whoever you are — the club could use more of your sort." },
        { t: "Confirming through the standard wire, sir.", tr: 5, su: 8, r: "Standard wire. Not the proper channel, but — fine. The Whitmores vouched. Confirming." } ] } ],
    winLine: "Chip Harrington III wired his dues and told the club secretary the desk had 'finally hired properly.' The boathouse remains his.",
    loseLine: "Chip hung up and called the club office to report the call. The club office has a luncheon. Nobody wrote anything down." }),
];

import { SP_PERSONAS } from "./personas_sp";

// The unified persona pool: SP's 94 scripts are the source of truth and win
// key conflicts (grandma = Margaret Ellis, silas = SP's arc, whale = Gerald
// Voss); the server edition's own hand-written personas stay as augmentation.
const MP_ONLY = PERSONAS.filter((p) => !SP_PERSONAS.some((s) => s.key === p.key));
export const ALL_PERSONAS: Persona[] = [...SP_PERSONAS, ...MP_ONLY].map((p) =>
  p.key === "whale" ? { ...p, rare: true } : p);
export const PERSONA_MAP: Record<string, Persona> = Object.fromEntries(ALL_PERSONAS.map((p) => [p.key, p]));
// Personas that never enter the random queue: they arrive by story schedule
// (Margaret's callback, the Silas rematch) or as corporate stage scripts.
export const SCHEDULED_ONLY = new Set(["callback", "silas2", "corp_gate", "corp_insider", "corp_boss"]);
export const PERSONA_COUNT = ALL_PERSONAS.length;
export const DIALOGUE_LINES = ALL_PERSONAS.reduce((n, p) => n + p.beats.reduce((m, b) => m + 1 + b.choices.length * 2, 0) + (p.winLine ? 1 : 0) + (p.loseLine ? 1 : 0), 0);

export interface Corp { id: string; name: string; stockSym: string; stages: string[]; basePay: number }
export const CORPS: Corp[] = [
  { id: "vitalis", name: "Vitalis Health", stockSym: "VTL", stages: ["Gatekeeper", "Insider", "Decision-Maker"], basePay: 8500 },
  { id: "northstar", name: "NorthStar Logistics", stockSym: "NST", stages: ["Gatekeeper", "Insider", "Decision-Maker"], basePay: 10200 },
  { id: "coinvault", name: "CoinVault Exchange", stockSym: "CVX", stages: ["Gatekeeper", "Insider", "Decision-Maker"], basePay: 12400 },
  { id: "aegis", name: "Aegis Defense", stockSym: "AEG", stages: ["Gatekeeper", "Insider", "Decision-Maker"], basePay: 14800 },
  { id: "megamart", name: "MegaMart", stockSym: "MGM", stages: ["Gatekeeper", "Insider", "Decision-Maker"], basePay: 16000 },
];
export const CORP_MAP: Record<string, Corp> = Object.fromEntries(CORPS.map((c) => [c.id, c]));

export const CRYPTOS = [
  { sym: "BTCN", name: "BitCrown", price: 61240, vol: 0.012 },
  { sym: "ETHV", name: "EtherVault", price: 3412, vol: 0.016 },
  { sym: "DGME", name: "DogeMoon", price: 0.42, vol: 0.05 },
  { sym: "KVN", name: "KevinCoin", price: 3.85, vol: 0.035 },
  { sym: "STBL", name: "StableUSD", price: 1.0, vol: 0.0008 },
];

export const JURISDICTIONS: Record<string, { name: string; fee: number; scrutiny: number; speed: string }> = {
  caymans: { name: "Cayman Islands", fee: 0.04, scrutiny: 0.5, speed: "Lands next morning" },
  panama: { name: "Panama", fee: 0.025, scrutiny: 0.3, speed: "Lands next morning" },
  dubai: { name: "Dubai", fee: 0.06, scrutiny: 0.22, speed: "Lands in 2 days" },
  // SP honeypot: Okafor Private Banking — too cheap, too fast, too friendly
  okafor: { name: "Okafor Private Banking", fee: 0.01, scrutiny: 0.9, speed: "Instant — suspiciously instant" },
};

export const LIFESTYLE = [
  { id: "watch", name: "Gold-trim watch", price: 2400, stress: 4 },
  { id: "car", name: "Blacked-out Charger", price: 8900, stress: 8 },
  { id: "apartment", name: "Downtown apartment", price: 21000, stress: 12 },
  { id: "boat", name: "Lake boat", price: 46000, stress: 18 },
];

export const SCRIPTS_OF_DAY = [
  { id: "medicare", name: "Medicare Card Script", vertical: "Medicare", bonus: "Medicare payouts +10% today" },
  { id: "warranty", name: "Warranty Wednesday Script", vertical: "Warranty", bonus: "Warranty payouts +10% today" },
  { id: "techscript", name: "IT Security Script", vertical: "Tech Support", bonus: "Tech Support payouts +10% today" },
  { id: "irs", name: "IRS Resolution Script", vertical: "Tax", bonus: "Tax payouts +10% today" },
  { id: "coinpath", name: "CoinPath Script", vertical: "Crypto", bonus: "Crypto payouts +10% today" },
  { id: "velvet", name: "Velvet Voice Script", vertical: "Romance", bonus: "Romance trust gains +3 today" },
  { id: "lottery", name: "Prize Office Script", vertical: "Lottery", bonus: "Lottery payouts +10% today" },
  { id: "ice", name: "Ice Cold Script", vertical: "", bonus: "Suspicion gains -2 today" },
];

export const JUDGES = [
  { name: "Judge Harlan Pruitt", style: "By-the-book. No theater, no mercy for theater.", mult: 1.0 },
  { name: "Judge Rosa Delgado", style: "Believes in second chances — the first time.", mult: 0.8 },
  { name: "Judge Emmett Kaine", style: "Makes examples. Cameras love him.", mult: 1.3 },
];

export const HOLIDAYS: Record<string, string> = {
  "2026-07-04": "Independence Day",
  "2026-09-07": "Labor Day",
  "2026-11-26": "Thanksgiving",
  "2026-12-25": "Christmas",
};

export const PROFANITY = ["fuck", "shit", "bitch", "damn", "asshole", "bastard", "whore", "dick", "pussy", "nigga", "nigger", "faggot", "retard", "cunt", "motherfucker"];
export const POLITE = ["please", "thank you", "thanks", "ma'am", "sir", "sorry", "understand", "take your time", "appreciate", "kind"];
export const THREATS = ["jail", "arrest", "warrant", "freeze", "frozen", "lose everything", "police", "prison", "sue", "court"];

export const CENTER_PIECES: Record<string, { name: string; price: number; minStage: number }> = {
  desk: { name: "Desk + chair", price: 350, minStage: 1 },
  phones: { name: "Phone bank (4 lines)", price: 900, minStage: 1 },
  server: { name: "Server room", price: 3200, minStage: 2 },
  laundry: { name: "Laundry office", price: 4800, minStage: 2 },
  legal: { name: "Legal office", price: 6500, minStage: 3 },
  soundproof: { name: "Soundproofing", price: 2600, minStage: 3 },
};
export const CENTER_STAGE_COSTS = [0, 1500, 6000, 18000, 45000];

// ---------- SP systems content (unification port) ----------
export interface WeatherKind { id: string; label: string; trust: number; susp: number; talk: string }
export const WEATHERS: WeatherKind[] = [
  { id: "clear", label: "Clear and mild", trust: 0, susp: 0, talk: "Nice day out there." },
  { id: "rain", label: "Rain all day", trust: 2, susp: 0, talk: "Folks are home, bored, and answering phones." },
  { id: "storm", label: "Thunderstorms", trust: -2, susp: 5, talk: "Storm static on half the lines in the county." },
  { id: "heat", label: "Heat wave", trust: -1, susp: 4, talk: "Nobody's patient in this heat. Shorter fuses everywhere." },
  { id: "cold", label: "Cold snap", trust: 1, susp: 1, talk: "Furnace talk opens every call." },
  { id: "snow", label: "Snow day", trust: 3, susp: -2, talk: "Snowed in and chatty — the whole town is by the phone." },
];

export const STICKY_NOTES = [
  "Sal's sticky note: \"Grandmas before coffee. Dads after. Trust me.\"",
  "Sal's sticky note: \"If they say 'my son works in IT' — that's not a no. That's a door.\"",
  "Sal's sticky note: \"Never say 'gift card' before minute three. Rookie stuff.\"",
  "Sal's sticky note: \"The quiet ones on the leaderboard are the ones in jail or rich. Be rich.\"",
  "Sal's sticky note: \"Weather's bad = phones get answered. Work the storm.\"",
  "Sal's sticky note: \"A persona who laughs once will pay once. Make them laugh.\"",
  "Sal's sticky note: \"Your voice is the whole uniform. Sound bored and you're fired, sound kind and you're paid.\"",
];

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

export const VENDING = [
  { id: "chips", name: "Stale chips", price: 2, stress: -3 },
  { id: "soda", name: "Warm soda", price: 2, stress: -2 },
  { id: "candy", name: "Candy bar", price: 3, stress: -4 },
  { id: "yogurt", name: "Expired yogurt (???)", price: 1, stress: 2 },
];

export const FAVOR_POOL = [
  { from: "denise", text: "Cover my Tuesday numbers and I'll bury one complaint with your name on it.", reward: "A complaint buried: heat -4" },
  { from: "priya", text: "Read this persona's tells for me — I'll owe you one, and my ones are real.", reward: "Priya's stance +12" },
  { from: "ray", text: "Swap me your morning slot. Don't ask why. Please.", reward: "Ray's stance +10, cred +3" },
  { from: "kiki", text: "Shill my coin once in the group chat. Once. I'll remember it forever.", reward: "Kiki's stance +10" },
  { from: "wanda", text: "Bring the break room a pizza Friday and this floor will die for you.", reward: "Cred +6" },
  { from: "omar", text: "Lend me your quiet voice for one call — mine's burned this week.", reward: "Omar's stance +12" },
];

export const CHALLENGE_POOL = [
  { desc: "Close 2 calls without a single report on the floor", target: 2, kind: "cleanCloses", reward: 150 },
  { desc: "Bank $1,000 in closes before close of business", target: 1000, kind: "earned", reward: 200 },
  { desc: "Win a call using only your own words (free-text) for the final line", target: 1, kind: "freeWin", reward: 175 },
  { desc: "Close any Tax vertical call", target: 1, kind: "taxClose", reward: 120 },
  { desc: "Keep suspicion under 50 on every call today (3+ calls)", target: 3, kind: "coolCalls", reward: 160 },
];

export const CONTRACT_POOL = [
  { client: "A 'collector' who pays for clean paper", desc: "Close 2 Tax calls with NO reports", kind: "taxClean", n: 2, reward: 520 },
  { client: "Fluency test from a Basement regular", desc: "Close 1 Crypto call (the Moon Chaser counts double in spirit)", kind: "cryptoClose", n: 1, reward: 420 },
  { client: "Someone buying silence", desc: "Close 1 call with suspicion never passing 40", kind: "quietClose", n: 1, reward: 460 },
  { client: "A rival floor, anonymously", desc: "Close any 3 calls today", kind: "anyClose", n: 3, reward: 600 },
];

export const SKILL_DEFS = [
  { id: "speech", name: "🗣 Speech", desc: "+1 Trust after every line you pick, per level." },
  { id: "charm", name: "😏 Charm", desc: "−1 Suspicion after every line, per level." },
  { id: "tech", name: "💻 Tech Talk", desc: "+4% payout per level." },
  { id: "nerve", name: "🧊 Nerve", desc: "−2 Heat per level on every scored call." },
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

export const OFFICE_EVENTS = [
  "🍕 PIZZA DAY — Sal sprung for two plain pies and called it a bonus. Morale, briefly, is real.",
  "🎂 It's Wanda's birthday. The cake says 'Happy Birthday Deb' and nobody corrects it.",
  "📋 SAL'S REVIEW — Sal walked the floor with a clipboard, nodded at nothing, and left. Everyone worked 10% scared for an hour.",
  "🔌 The break-room microwave died. A vigil is being organized. The yogurt remains untouched.",
  "📞 A wrong number called the FLOOR line asking for 'the Kevin department.' Sal framed the call log.",
];

export const EARNINGS_BLURBS: Record<string, string> = {
  vitalis: "Vitalis reports earnings — claims costs and a 'security modernization' line item get read very carefully by analysts.",
  northstar: "NorthStar earnings: freight volumes up, and one awkward question about a wire that went to the wrong vendor.",
  coinvault: "CoinVault earnings call — the CFO says 'custody incident' four times without blinking.",
  aegis: "Aegis Defense earnings: contracts steady, compliance budget quietly doubled.",
  megamart: "MegaMart earnings: shrinkage blamed on 'organized retail crime,' which is doing a lot of work in that sentence.",
};

// ---------- Messages-thread dialogue (never-repeat responder pools) ----------
// Every NPC who answers free text in Messages draws from these pools through
// pickFresh against the player's per-NPC chat memory: a line an NPC has sent
// in that thread is never sent again, questions carry a topic so a yes/no
// answer is acknowledged instead of re-asked, and topics rotate so a long
// thread keeps moving. Pools are sized so a 15-message thread never cycles.

export interface TopicLines { ask: string[]; yes: string[]; no: string[]; talk: string[] }

export const MOM_TOPICS: Record<string, TopicLines> = {
  food: {
    ask: [
      "Did you eat today? That's my whole agenda.",
      "Be honest with me — what did you eat today? And coffee is not a meal, baby.",
      "You eating real food out there, or gas-station food? Tell me true.",
    ],
    yes: [
      "Good. A fed child is a child I don't have to worry a hole in the carpet about.",
      "That's all I needed to hear. Everything else today is just details.",
      "Mm-hm. See how easy that was? Now eat again later — that's part two.",
    ],
    no: [
      "Baby. No. Put the phone down, put something on a plate, THEN we talk.",
      "That's what I was afraid of. There's a pot of greens with your name on it, getting cold in spirit.",
    ],
    talk: [
      "Greens need low heat and patience. Same as raising you, now that I think about it.",
      "Your auntie's mac and cheese could fix most of what's wrong in this world. Not all of it. Most.",
      "I made too much again. I always make too much. It's a strategy, not an accident.",
      "Sunday dinner stands, by the way. No phones at the table — ironic, I know.",
    ],
  },
  sleep: {
    ask: [
      "Are you sleeping out there? And I mean real sleep, not that chair-nap thing.",
      "What time did you get to bed last night? Don't round it in your favor.",
    ],
    yes: [
      "Good. Sleep is when your brain files everything. Yours has a lot to file.",
      "That's a relief. You get mean when you're tired. You get it honest, but still.",
    ],
    no: [
      "I knew it. I can hear it in your typing. Bed tonight, early, that's an order from headquarters.",
      "Baby, tired people make tired decisions. Whatever it is can wait till you've slept.",
    ],
    talk: [
      "Your father could sleep through a marching band. You did not inherit that. You inherited my 3 a.m. brain.",
      "I sleep fine, before you ask. The house is quiet and the porch light works. That's the whole recipe.",
    ],
  },
  work: {
    ask: [
      "They treating you alright at that job of yours? The phone one.",
      "How's work, really? Not the version you tell people at church. The real one.",
    ],
    yes: [
      "Alright then. A job that treats you decent is worth keeping. Mostly.",
      "Good. Keep your head down, do your hours, come home whole. That's the whole sermon.",
    ],
    no: [
      "Hm. You tell me if it gets worse than 'not alright.' I mean that.",
      "That's what I figured, some days. You don't have to carry it quiet, baby.",
    ],
    talk: [
      "You sound tired, baby. Are you eating? Money comes and goes — my son doesn't.",
      "Whatever it is you do over there, you do it carefully. That's all I ask. Carefully.",
      "Your cousin says hi. He got a promotion. A normal one.",
      "I'm proud of you, whatever it is you do over there.",
    ],
  },
  money: {
    ask: [
      "You need anything? And don't you lie to me — I can hear lying through a phone.",
      "Rent and all that — you're covered this month? Tell me before it's a problem, not after.",
    ],
    yes: [
      "Alright. Offer stands anyway, it doesn't expire. That's the difference between me and a bank.",
      "Good. And if it changes, the first call is me. First. Not last.",
    ],
    no: [
      "…How much? Don't do the math quiet, do it out loud with me. We'll figure it.",
      "Okay. We don't panic, we plan. That's what we do in this family.",
    ],
    talk: [
      "Money comes and goes. I watched it do both. What stays is who you call when it's gone.",
      "I put a little by every week. Not much. Enough that nobody has to be scared at my table.",
    ],
  },
  health: {
    ask: [
      "You taking care of yourself? Body and head, both. I check on both.",
      "When's the last time you saw a doctor? A real one, not a search bar.",
    ],
    yes: [
      "Good. Keep it that way. I only get the one you.",
      "That's my child. Taking care. Took years to install that, I'm glad it stuck.",
    ],
    no: [
      "Then that's the next thing. Not someday — the next thing. I'll remind you till it's done.",
      "Mm. I figured. Put it on the list, top of the list, in ink.",
    ],
    talk: [
      "I take my little walk every morning. The street knows me. The street minds its business.",
      "At my age everything pops when I stand up. It's percussion now. I've made peace with it.",
    ],
  },
  home: {
    ask: [
      "You been by the house lately — I mean really by, not driving past slow?",
      "When am I seeing your face at my table next? Give me a day, any day.",
    ],
    yes: [
      "Then I'll put the good plates out. The ones from the cabinet nobody's allowed to touch.",
      "Good. The porch light stays on for exactly one person and it's you.",
    ],
    no: [
      "I know, baby. Life gets loud. The door doesn't move though. It's where you left it.",
      "Mm. Well. The offer doesn't get tired even when I do. Come when you can.",
    ],
    talk: [
      "Church was good Sunday. Pastor preached on patience and looked right at your cousin the whole time.",
      "The neighbor's dog has decided our yard is his yard. We've reached an arrangement. He pays in looking cute.",
      "I told the ladies at church you're doing well. So now you have to do well. I already spent it.",
    ],
  },
};

export const MOM_LINES = {
  greet: [
    "There's my baby. I was just thinking about you — that's not a figure of speech, I keep a list.",
    "Well hey. The phone works both ways, look at that. How's my child?",
    "Hey baby. You caught me with my hands in dishwater. Talk while I dry.",
    "Look who remembered his mama. I'm teasing. Mostly. What's going on with you?",
  ],
  thanks: [
    "You don't have to thank me. That's just the job. It's a good job though.",
    "Mm-hm. You're welcome, baby. Spend it on something that matters.",
    "Thank me by eating and sleeping and calling again before I have to hunt you down.",
    "Anytime. I mean that the way it's supposed to be meant. Anytime.",
    "Well look at you, raised right. Whoever did that did a good job.",
  ],
  heardYou: [
    "I heard you the first time, baby. I'm your mother, not a voicemail. I just like hearing you say it.",
    "You DID say it. You're right. My ears work fine — it's my worry that double-checks.",
    "Okay, okay — heard and filed. Twice. It's in two places now so I can't lose it.",
  ],
  yesGeneric: [
    "Good. That's what I like to hear. Short and true.",
    "Mm-hm. See? We get along fine when you answer your mother.",
    "Alright then. I'll take it and I won't even ask follow-ups. Today.",
  ],
  noGeneric: [
    "Mm. Honest, at least. We'll work on the rest.",
    "Okay. I asked, you answered, that's the deal. Now we fix it.",
    "That's alright, baby. 'No' is information too. I raised you to tell me true.",
  ],
  laugh: [
    "There it is. I still got it — I can still make my child laugh through a telephone.",
    "Don't you laugh at your mama and then not tell me what's funny. Share it.",
    "Mm-hm, go ahead and laugh. Joy looks good on you, even typed.",
  ],
  question: [
    "You're asking ME? Baby, I know what I know from church, the porch, and paying attention. That's most of it.",
    "That's above my pay grade, and I don't even have a pay grade. What do YOU think?",
    "I'll tell you what I told your cousin: I don't know, but I know who does, and it isn't the internet.",
    "Ask me something with a recipe in it and watch me shine. That one? That one's yours to figure.",
  ],
  love: [
    "I love you too. Call your mother more, that's the whole sermon.",
    "I know you do. I knew it before you could spell it. Say it more anyway.",
  ],
  worry: [
    "…Jas— baby. Whatever it is, you call me BEFORE it happens next time. I raised you better than secrets.",
    "I don't ask what you do anymore. I ask whether you're safe. There's a difference and I live in it.",
    "You listen to me: whatever's circling, you are more than it. You hear me? More than it.",
  ],
  worried: [
    "I had a dream about you last night. I won't tell it. Just — check in more this week. For me.",
    "Something's felt off in my spirit about you lately. Mothers get a signal. I'm not ignoring mine.",
    "You don't have to tell me anything. Just let me hear your voice more. That's the whole request.",
  ],
  scold: [
    "Watch your mouth with me. I don't care how old you get, I am still the management.",
    "Mm-mm. No. We don't talk like that in this family, not to each other. Try it again, cleaner.",
  ],
  weather: [
    "It's doing whatever it wants out there today. I stopped arguing with the sky in my forties.",
    "Rained earlier, or threatened to. The porch plants have opinions either way.",
  ],
  general: [
    "I was just telling the porch about you. The porch says hi back. It's polite like that.",
    "Nothing new on this end worth a headline. Quiet house, full fridge, working remote. We're rich.",
    "You ever think about how you used to fit in one arm? I do. Regularly. It's a whole hobby.",
    "I cleaned out that drawer today. The one with everything in it. Found three batteries and a memory.",
    "Your name came up at the store today — good way, don't make that face. People ask after you.",
    "I'm not saying I have a favorite child. I'm saying only one of them calls his mother.",
  ],
  bye: [
    "Alright, baby. Go be somebody. Call me when you're done being them.",
    "Bye for now. Eat something, sleep some, and remember whose you are.",
    "Go on then. The porch light's on either way.",
  ],
};

export const SAL_LINES = {
  greet: [
    "Talk. And make it good — I got six phones ringing in my head at all times.",
    "Yeah? Sal here. Whatever it is, say it standing up.",
    "You got me between fires. That's the best time to get me. Speak.",
  ],
  quota: [
    "Quota's the quota. It climbs 10% a tier, pay climbs 15%. Printed on the Floor. Read it.",
    "You asking about quota means you're behind on quota. Dial first, philosophy later.",
    "The number is the number because the math is the math. I don't negotiate with arithmetic.",
  ],
  fed: [
    "You see a van, you call ME, not the group chat. And shred your sticky notes.",
    "The task force eats when we get sloppy. So: don't. That's the whole briefing.",
    "Heat's a weather system, kid. You don't argue with it, you dress for it.",
  ],
  pace: [
    "Quota pace. Keep the phone warm and your name off paper.",
    "That's the pace. Do it again tomorrow and it's a streak. Streaks get remembered.",
    "Good money. Don't get artistic about it — boring and banked beats brilliant and busted.",
  ],
  thanks: [
    "Yeah. Don't thank me, pay me back in numbers.",
    "Mm. Gratitude noted, filed under 'things that don't pay rent.' Keep dialing.",
    "You're welcome. Now go earn the right to thank me again.",
  ],
  advice: [
    "You want advice? Don't get caught. Next question.",
    "Best advice I ever got: the phone is a tool, you're the weapon. Keep the weapon clean.",
    "Advice is free here and worth double that. Work the warm leads first. Always.",
  ],
  generic: [
    "Phones up. Somebody's grandma is waiting to meet Kevin.",
    "Talk less, dial more.",
    "I hear typing, not talking. Fix that.",
    "The floor provides. It also repossesses. Keep that order straight.",
    "Everybody's a closer on a good day. I'm watching the bad-day people. Be interesting accordingly.",
    "You know what my favorite sound is? A room full of maybes turning into yeses.",
    "Discipline, kid. The money's just discipline with a dollar sign on it.",
    "If you're telling me, it better end with a number or a name. Otherwise it's weather.",
    "I built this floor out of spite and secondhand furniture. Respect the institution.",
    "Somebody on this floor is going to have a career day. Decide it's you before they do.",
  ],
  genericSour: [
    "Not today. Whatever it is — not today. Dial.",
    "I'm in a mood that could strip paint. Be useful or be elsewhere.",
    "Everybody's on my last nerve and the nerve is load-bearing. Numbers. Now.",
  ],
  bye: [
    "Go. And come back with numbers.",
    "That's all? Good. Short is professional. WORK.",
  ],
};

export const COWORKER_LINES = {
  greet: [
    "Hey. Floor's loud today — what's up?",
    "Yo. You caught me between calls. Make it count.",
    "Hey hey. Tell me something that isn't about the quota board.",
  ],
  thanks: [
    "Don't mention it. Seriously — on this floor, don't mention anything.",
    "Yeah, anytime. You owe me a coffee that isn't from that machine.",
    "Mm-hm. We're good. That's what the floor's for.",
  ],
  ally: [
    "You? I'd cover your shift and your story. Both.",
    "We're solid, you and me. Whatever comes through that door, we split it.",
    "I got your back on this floor. That's not a slogan, that's a schedule.",
    "You need something, you come to me first. First. Not after it goes sideways.",
  ],
  hostile: [
    "Lose my number before you lose your freedom.",
    "We don't talk. We work near each other. There's a difference and you're in it.",
    "Whatever you're selling, I've already reported it to my diary. Move on.",
    "I'd say watch yourself, but somebody already is. And it isn't me.",
  ],
  neutral: [
    "Floor's loud today. Watch the new girl — she watches back.",
    "You hear about the van? Third day it's been there.",
    "Somebody on this floor talks to the feds. I feel it in my molars.",
    "Quota's a ladder, baby. Climb or get climbed on.",
    "I close better when I'm annoyed. Today I am extremely talented.",
    "Break room coffee tastes like a warning. I drink two cups. I like warnings.",
    "Sal's in one of his clipboard moods. Walk soft and carry a big close.",
    "You ever notice the phones ring different when it's about to be a weird day?",
    "My headset's held together by spite and one twist tie. Same as the whole operation.",
    "Somebody's cooking numbers on this floor. I can smell it like break-room fish.",
  ],
  rattled: [
    "…Sorry. I'm not great company today. Everything's got an echo on it.",
    "You ever get the feeling the walls are taking notes? Just me? Okay.",
    "I keep thinking about who I'd call. From the other kind of phone. Anyway. We're fine.",
    "Ignore me. Bad day wearing a normal day's coat. What's up?",
  ],
  warm: [
    "Today's a good day and I don't trust it, but I'll take it. What's up?",
    "You're talking to a person on a streak. Ride the wave, ask me anything.",
    "Morale's up, money's moving, and I only hate ONE person today. Growth.",
  ],
  van: [
    "Third day on the van. Either it's the feds or the world's most committed pizza scout.",
    "Don't look at it, don't point at it, don't joke about it near a window. Those are the rules.",
    "If the van's still there Friday, I'm parking my car behind it. Petty is a language too.",
  ],
  work: [
    "Quota? I stopped reading it as a number. It's a mood Sal has, with digits.",
    "I'm pacing fine. It's the definition of fine that's doing all the work.",
    "One more close and I can afford to be a person this weekend. ONE more.",
  ],
  sal: [
    "Sal? Sal is a weather event with a mortgage. Dress accordingly.",
    "He yelled at the copier today. The copier had it coming, honestly.",
  ],
  money: [
    "Money? I'm rich in exposure and poor in everything with a price tag.",
    "Ask me again after payday. I'm a philosopher until then.",
  ],
  cover: [
    "Cover you? Depends on the day and the ask. Today? …Yeah. Today I can.",
    "I can swap a shift, I can't swap a subpoena. Know which one you're asking for.",
    "You need cover, I need details. That's the exchange rate on this floor.",
  ],
  profane: [
    "Wow. Okay. Talk to me like that again and the whole floor hears about it — and I mean the part where you begged me for a shift swap last week too.",
    "Language. We're criminals, not animals. Apologize to the headset at least.",
    "You kiss your grandma with that mouth? Because she's in your queue either way.",
  ],
  informantOther: [
    "If I knew, I'd sell it. Twice.",
    "Everybody asks that like the answer's written somewhere. It is — on a warrant, probably.",
    "Careful. That's the kind of question that gets a thread of its own in somebody's file.",
  ],
  informantSelf: [
    "…Why would you ask ME that. Who told you to ask me that.",
    "Funny. Real funny. Ask me again sometime so I can watch you do it with a straight face.",
  ],
  bye: [
    "Later. Keep your head down and your numbers up.",
    "Go close something. I'll be here, being the floor's conscience.",
  ],
};
