// SP persona library, ported verbatim from the single-player edition's
// SCRIPTS table (94 call scripts: the hand-written story scripts, the Silas
// arc, the vertical exclusives, the corporate stage scripts, and the 80
// generated personas). Generated from the SP source by the unification port —
// dialogue, meter deltas, payouts and heat numbers are SP's own.
import type { Persona } from "./content";

export const SP_PERSONAS: Persona[] = [
 {
  "key": "grandma",
  "label": "The Grandma",
  "name": "Margaret Ellis",
  "age": 78,
  "vertical": "Medicare",
  "startTrust": 25,
  "startSusp": 5,
  "winTrust": 70,
  "payout": 780,
  "heatWin": 8,
  "heatReport": 4,
  "open": "mobile — Kevin from Medicare Benefits",
  "hint": "Lives alone, answers the landline. Go slow. Be kind. It works — and you'll feel it.",
  "beats": [
   {
    "v": "Hello? …Hello, who is this, dear?",
    "choices": [
     {
      "t": "Hi ma'am, this is Kevin from Medicare Benefits. How are you today?",
      "tr": 12,
      "su": 0,
      "r": "Oh — Medicare? Well, I'm alright, sweetie. Just put the kettle on."
     },
     {
      "t": "This is Kevin. Your benefits card has been flagged, we need to act fast.",
      "tr": 0,
      "su": 16,
      "r": "Flagged?! Oh my. Oh dear, that sounds serious…"
     },
     {
      "t": "Is this the lady of the house? You've been selected for a prize.",
      "tr": -6,
      "su": 20,
      "r": "A prize? I don't enter contests, young man."
     }
    ]
   },
   {
    "v": "A new card? I only just learned where to put the old one, ha. What's wrong with it?",
    "choices": [
     {
      "t": "Nothing's wrong, ma'am — the new one just has a chip, and extra grocery benefits on it.",
      "tr": 14,
      "su": 0,
      "r": "Grocery benefits? Lord knows the prices these days. Go on, dear."
     },
     {
      "t": "The old system is shutting down Friday. After that it just stops working.",
      "tr": 4,
      "su": 12,
      "r": "Stops working? At the pharmacy too? Oh, I don't like the sound of that."
     },
     {
      "t": "I just need a few details off the old card to issue the new one.",
      "tr": -2,
      "su": 18,
      "r": "Details? My Harold always said never give details on the phone…"
     }
    ]
   },
   {
    "v": "My husband Harold handled all the paperwork. Since he passed, I get so muddled with these things.",
    "choices": [
     {
      "t": "I'm real sorry for your loss, ma'am. Take your time — I'm not going anywhere.",
      "tr": 16,
      "su": -4,
      "r": "…You're very kind. Most people rush me. Harold would've liked you."
     },
     {
      "t": "I understand. That's exactly why I'm here to handle it all for you.",
      "tr": 10,
      "su": 2,
      "r": "Well. That's a comfort, I suppose."
     },
     {
      "t": "That's why you need to do this today, before there's a problem.",
      "tr": -4,
      "su": 14,
      "r": "You sound awful pushy for a nice young man."
     }
    ]
   },
   {
    "v": "Alright, dear. What do you need from me to send this new card?",
    "choices": [
     {
      "t": "Just the number on your current card so I can link the new one to it. Nice and simple.",
      "tr": 12,
      "su": 4,
      "r": "The number? Let me get my reading glasses…"
     },
     {
      "t": "Your Social Security number and date of birth. Right now, please.",
      "tr": -6,
      "su": 24,
      "r": "My Social?! The man at the bank said NEVER give that out…"
     },
     {
      "t": "Nothing scary — and if anything ever looks off, you call us right back, okay?",
      "tr": 13,
      "su": -2,
      "r": "Okay… okay. You do sound like a good boy."
     }
    ]
   },
   {
    "v": "I've got the card here. My hands are shaking a little, ha. Read it slow when I say it?",
    "choices": [
     {
      "t": "Of course, ma'am. Nice and slow — I'm writing every digit down careful.",
      "tr": 14,
      "su": 0,
      "r": "You're a patient one. Alright, it's 4-0-1-2…"
     },
     {
      "t": "Quickly, please, the system times out in thirty seconds.",
      "tr": 0,
      "su": 18,
      "r": "Times out?! You didn't say anything about— hold on, this doesn't feel right."
     },
     {
      "t": "And after the card, I'll need the three numbers on the back too.",
      "tr": 2,
      "su": 14,
      "r": "The back too? …Harold's voice is in my head right now, dear."
     }
    ]
   }
  ],
  "winLine": "Alright, dear… 4-0-1-2… did you get all that? You take care now.",
  "loseLine": "I think… I think I'm going to call my son first, dear. He knows about these things. Goodbye."
 },
 {
  "key": "dad",
  "label": "The Angry Dad",
  "name": "Mike Torres",
  "age": 45,
  "vertical": "Warranty",
  "startTrust": 6,
  "startSusp": 55,
  "winTrust": 62,
  "payout": 540,
  "heatWin": 6,
  "heatReport": 13,
  "open": "mobile — Kevin from AutoShield Warranty",
  "hint": "Truck guy. Hates scripts, hates 'just'. Confidence only. Never, ever argue with him.",
  "beats": [
   {
    "v": "Yeah? Who's this? Make it quick, game's on.",
    "choices": [
     {
      "t": "Kevin, AutoShield. Your truck's coverage just lapsed — give me two minutes to fix it.",
      "tr": 8,
      "su": 4,
      "r": "Lapsed? I never got a letter. …Two minutes. Clock's running."
     },
     {
      "t": "GREAT NEWS! You've been pre-approved for extended coverage—",
      "tr": -8,
      "su": 18,
      "r": "Oh, you're one of THOSE. Buddy, I swear—"
     },
     {
      "t": "Uh, hi, sir, I'm calling about, um, your vehicle warranty situation…",
      "tr": -4,
      "su": 10,
      "r": "You sound twelve. Is this a prank?"
     }
    ]
   },
   {
    "v": "My truck runs fine. 2019, never missed an oil change. Why would I pay for a warranty?",
    "choices": [
     {
      "t": "Because a transmission on that model runs $4,800. Your year is the one that goes.",
      "tr": 14,
      "su": -4,
      "r": "…The transmission thing is real, my brother-in-law's went at 90k. Keep talking."
     },
     {
      "t": "Statistically, sir, most breakdowns happen right after factory coverage ends.",
      "tr": 5,
      "su": 8,
      "r": "'Statistically.' You reading that off a card?"
     },
     {
      "t": "With respect, that's what everyone says — right before it breaks.",
      "tr": -2,
      "su": 16,
      "r": "With respect? Don't get smart with me, Kevin."
     }
    ]
   },
   {
    "v": "Hold on. This smells like one of those scams they warn about on the news.",
    "choices": [
     {
      "t": "Fair question. Check the envelope we mailed — claim code's on it. I'm just the follow-up call.",
      "tr": 13,
      "su": -10,
      "r": "…There WAS an envelope. Thought it was junk. Huh."
     },
     {
      "t": "Sir, scams don't give you a claims department. Ours settles in 48 hours.",
      "tr": 8,
      "su": 2,
      "r": "48 hours? Put that in writing and maybe."
     },
     {
      "t": "If this was a scam, would I still be on the phone with you?",
      "tr": -6,
      "su": 20,
      "r": "That's EXACTLY what a scammer would say. Wow."
     }
    ]
   },
   {
    "v": "Alright, say I'm listening. What's it cost me? And don't say 'just'.",
    "choices": [
     {
      "t": "$89 a month, cancel anytime, first month's on us. No games.",
      "tr": 12,
      "su": -2,
      "r": "Cancel anytime — in writing? …That's less than my streaming crap, honestly."
     },
     {
      "t": "Just a small deposit today, and we'll figure the rest out.",
      "tr": -4,
      "su": 18,
      "r": "'Figure the rest out.' There it is. There's the smell."
     },
     {
      "t": "For you, today only, I can do a special rate — but I need a card now.",
      "tr": 0,
      "su": 16,
      "r": "'Today only.' Kevin. Come on."
     }
    ]
   },
   {
    "v": "My kid's yelling for dinner. Last chance — why shouldn't I hang up?",
    "choices": [
     {
      "t": "Because if that transmission goes in March, you're out five grand before payday. This is the cheap version of that day.",
      "tr": 14,
      "su": 0,
      "r": "…Damn it. That's the first true thing anyone's sold me. Fine. FINE. Where do I sign?"
     },
     {
      "t": "Because you'd be making a huge mistake, sir.",
      "tr": -6,
      "su": 16,
      "r": "A mistake? Nah. Hanging up feels GREAT actually—"
     },
     {
      "t": "I'll throw in roadside assistance if you decide in the next minute.",
      "tr": 4,
      "su": 10,
      "r": "A countdown clock? Really, Kevin?"
     }
    ]
   }
  ],
  "winLine": "Alright, alright. Card ends in 7-3-1-9, use that one. And Kevin — this better be real.",
  "loseLine": "Yeah, no. I'm reporting this number, and I'm telling my whole group chat. Lose it."
 },
 {
  "key": "worker",
  "label": "The Busy Worker",
  "name": "Alex Kim",
  "age": 32,
  "vertical": "Tech Support",
  "startTrust": 15,
  "startSusp": 25,
  "winTrust": 58,
  "payout": 640,
  "heatWin": 5,
  "heatReport": 6,
  "open": "mobile — Kevin from IT Security",
  "hint": "On calls all day, zero attention. Fast talk wins. Details kill. Don't explain — move.",
  "beats": [
   {
    "v": "Yeah hi, I've got a meeting in literally two minutes, who is this?",
    "choices": [
     {
      "t": "Kevin, IT security. Thirty seconds: your laptop's flagged, I just need you to confirm one thing.",
      "tr": 12,
      "su": 2,
      "r": "Flagged?? Okay. Thirty seconds. Go."
     },
     {
      "t": "Hello, I'm calling from the department of systems administration regarding your—",
      "tr": -4,
      "su": 10,
      "r": "Department of— sorry, I'm already lost, can you email me?"
     },
     {
      "t": "This is urgent, your account will be locked and your manager notified.",
      "tr": 4,
      "su": 14,
      "r": "My MANAGER? For what? …Okay wait, slow down."
     }
    ]
   },
   {
    "v": "Can you just — sorry — can you just send this in an email like everyone else?",
    "choices": [
     {
      "t": "Already did, it bounced — that's part of the flag. This call IS the fix, promise, two steps.",
      "tr": 12,
      "su": 0,
      "r": "It bounced? Ugh, our IT is a mess. Fine, two steps, go go go."
     },
     {
      "t": "Email isn't secure for this, that's policy, section four.",
      "tr": 2,
      "su": 10,
      "r": "Section four of what? Do we even HAVE a policy doc?"
     },
     {
      "t": "If we hang up, the lock starts automatically. I don't make the rules.",
      "tr": 5,
      "su": 12,
      "r": "Automatically?? That's insane. …Is it really automatic?"
     }
    ]
   },
   {
    "v": "Wait — which company are you with again? Your number's not our office code.",
    "choices": [
     {
      "t": "We're the outside security vendor — that's why the number looks weird. Check your onboarding packet, page nine.",
      "tr": 11,
      "su": -6,
      "r": "Page nine… I never read that packet. Okay, plausible. Continue."
     },
     {
      "t": "I already told you, IT security. Please focus.",
      "tr": -6,
      "su": 16,
      "r": "'Please focus'?? I'm sorry, are YOU in back-to-backs since seven?"
     },
     {
      "t": "Does it matter? Your files are what's at stake here.",
      "tr": 0,
      "su": 14,
      "r": "It kind of matters, Kevin. It kind of super matters."
     }
    ]
   },
   {
    "v": "Okay okay. I have four minutes now, the meeting moved. What do you actually need?",
    "choices": [
     {
      "t": "Just read me the six-digit code that just texted to your phone — that clears the flag, done.",
      "tr": 13,
      "su": 4,
      "r": "A code did just come in… 'Never share this code.' Huh. It literally says that."
     },
     {
      "t": "Your full password, so I can reset it from my end.",
      "tr": -8,
      "su": 22,
      "r": "My PASSWORD? No training on Earth says give that out. Hard no."
     },
     {
      "t": "Confirm your employee ID and the card your expenses run through — standard verification.",
      "tr": 7,
      "su": 8,
      "r": "Employee ID sure, but the card? For a laptop flag?"
     }
    ]
   },
   {
    "v": "I'm typing it… no wait. My coworker just Slacked me 'is this the phishing thing??'",
    "choices": [
     {
      "t": "That's the OLD alert from March — this is the real fix, that's why I'm on the phone and not a link.",
      "tr": 12,
      "su": -2,
      "r": "…March. Yeah, there WAS a whole thing in March. Okay. Sending it. God, I need coffee."
     },
     {
      "t": "Your coworker isn't IT, I am. Code. Now.",
      "tr": -6,
      "su": 18,
      "r": "And now you sound like a movie villain, so… no."
     },
     {
      "t": "If you don't, it's your name on the incident report, not mine.",
      "tr": 3,
      "su": 12,
      "r": "Incident report?! …You know what, maybe I WANT my name on it."
     }
    ]
   }
  ],
  "winLine": "Sent. 8-4-1-1-9-0. If this bricks my laptop I'm blaming you, Kevin. Bye.",
  "loseLine": "Yeah, I'm gonna loop in actual IT. If you're real, they'll know you. Bye."
 },
 {
  "key": "callback",
  "label": "The Callback",
  "name": "Margaret Ellis",
  "age": 78,
  "vertical": "Medicare",
  "startTrust": 30,
  "startSusp": 20,
  "winTrust": 999,
  "payout": 0,
  "heatWin": 0,
  "heatReport": 8,
  "open": "INCOMING — Margaret Ellis is calling YOU",
  "hint": "It's Margaret. From Day 1. She remembers you.",
  "beats": [
   {
    "v": "Kevin? Dear? It's Margaret. From the Medicare call? My son was just here…",
    "choices": [
     {
      "t": "Hi, Mrs. Ellis. …Is everything okay?",
      "tr": 0,
      "su": 0,
      "r": "He saw a charge, dear. $780. He used a word I won't repeat about you."
     },
     {
      "t": "This line is for new customers only, ma'am.",
      "tr": 0,
      "su": 15,
      "r": "Kevin. I know your voice. Don't you do that."
     },
     {
      "t": "Mrs. Ellis! Great news, your new card is already—",
      "tr": 0,
      "su": 10,
      "r": "There IS no new card, is there, dear? My son explained it all."
     }
    ]
   },
   {
    "v": "He says there is no new card. He says I should call the police. But you were so kind to me…",
    "choices": [
     {
      "t": "…You don't have to decide anything right now, ma'am.",
      "tr": 0,
      "su": 0,
      "r": "I'm deciding about YOU, Kevin. That's the thing."
     },
     {
      "t": "Your son doesn't understand how benefits work, ma'am.",
      "tr": 0,
      "su": 14,
      "r": "He works at a bank, dear. He understands fine."
     },
     {
      "t": "If you report it, the whole account gets frozen. Even the real one.",
      "tr": 0,
      "su": 8,
      "r": "Frozen? …Oh. Oh, that's a frightening thought."
     }
    ]
   },
   {
    "v": "So I'm asking you plain, because Harold taught me to ask plain: was it real?",
    "choices": [
     {
      "t": "[Make it right] No, ma'am. It wasn't. I'll reverse the charge today — all of it. I'm sorry.",
      "tr": 0,
      "su": 0,
      "r": "…There it is. There's the good boy I talked to. Do it, then. Today.",
      "fx": "refund"
     },
     {
      "t": "[Double down] It was real, and there's a second charge to complete it — I can stop it if you—",
      "tr": 0,
      "su": 6,
      "r": "A second— no. No, Kevin. My son was right about you.",
      "fx": "double"
     },
     {
      "t": "[Hang up] …",
      "tr": 0,
      "su": 10,
      "r": "Kevin? Kevin?? …Oh. Oh, I see.",
      "fx": "hangup"
     }
    ]
   }
  ]
 },
 {
  "key": "gen0",
  "label": "The Hilarious One (Medicare)",
  "name": "Harold Barnes",
  "age": 34,
  "vertical": "Medicare",
  "startTrust": 30,
  "startSusp": 10,
  "winTrust": 55,
  "payout": 520,
  "heatWin": 6,
  "heatReport": 3,
  "open": "mobile — Kevin from Medicare Benefits",
  "hint": "Will laugh at anything — ride the jokes, close soft. Pitch angle: Medicare.",
  "beats": [
   {
    "v": "Hello? This is Harold Barnes. If this is about the electric bill, I already cried about it once today.",
    "choices": [
     {
      "t": "Harold, I hear you — the electric bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Harold is still here. Go on."
     },
     {
      "t": "It's a standard program, Harold — thousands in Connellsville are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Harold has heard smooth before."
     },
     {
      "t": "Look, Harold, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Harold's retired teacher ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Harold is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Harold. I'm Kevin with Medicare Benefits, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Harold like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Harold, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Harold. Word for word, almost."
     },
     {
      "t": "If you hang up, Harold, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Harold knew the push was coming."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Harold can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Harold. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Harold is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Harold. Everyone in Connellsville says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Harold's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Harold. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Harold IS the whole room."
     }
    ]
   },
   {
    "v": "Fine. Walk Harold through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Take your time, Harold. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Harold of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Harold, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Harold is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Harold, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Harold's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Harold Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at bingo night about this number.",
  "keywords": [
   "medicare",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "hilarious"
 },
 {
  "key": "gen1",
  "label": "The Sad One (Warranty)",
  "name": "Wanda Barnes",
  "age": 47,
  "vertical": "Warranty",
  "startTrust": 22,
  "startSusp": 15,
  "winTrust": 50,
  "payout": 480,
  "heatWin": 6,
  "heatReport": 2,
  "open": "mobile — Kevin from AutoShield Warranty",
  "hint": "Lonely and low. Kindness opens every door — and you'll feel every one. Pitch angle: Warranty.",
  "beats": [
   {
    "v": "Yeah, Wanda here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "Fair question, Wanda. I'm Kevin with AutoShield Warranty, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Wanda like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Wanda, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Wanda. Word for word, almost."
     },
     {
      "t": "If you hang up, Wanda, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Wanda knew the push was coming."
     }
    ]
   },
   {
    "v": "I don't know. the roof leak has Wanda stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Wanda. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Wanda of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Wanda, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Wanda is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Wanda, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Wanda's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Wanda writes everything down.",
    "choices": [
     {
      "t": "Wanda, I hear you — the roof leak is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Wanda is still here. Go on."
     },
     {
      "t": "It's a standard program, Wanda — thousands in Altoona are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Wanda has heard smooth before."
     },
     {
      "t": "Look, Wanda, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Wanda's HVAC tech ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Wanda. What do you actually need?",
    "choices": [
     {
      "t": "That's smart of you to ask, Wanda. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Wanda is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Wanda. Everyone in Altoona says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Wanda's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Wanda. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Wanda IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Wanda Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at yard sales about this number.",
  "keywords": [
   "warranty",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "sad"
 },
 {
  "key": "gen2",
  "label": "The Angry One (Tech Support)",
  "name": "Chester Barnes",
  "age": 60,
  "vertical": "Tech Support",
  "startTrust": 8,
  "startSusp": 52,
  "winTrust": 60,
  "payout": 560,
  "heatWin": 6,
  "heatReport": 12,
  "open": "mobile — Kevin from IT Security",
  "hint": "Starts hot. Never argue, never rush. Confidence only. Pitch angle: Tech Support.",
  "beats": [
   {
    "v": "Hello…? Chester speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Take your time, Chester. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Chester of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Chester, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Chester is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Chester, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Chester's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Chester can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Chester. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Chester is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Chester. Everyone in York says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Chester's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Chester. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Chester IS the whole room."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with old westerns, exactly? Nothing? Continue. Chester's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Chester. I'm Kevin with IT Security, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Chester like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Chester, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Chester. Word for word, almost."
     },
     {
      "t": "If you hang up, Chester, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Chester knew the push was coming."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Chester is writing it down.",
    "choices": [
     {
      "t": "Chester, I hear you — his bad knee is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Chester is still here. Go on."
     },
     {
      "t": "It's a standard program, Chester — thousands in York are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Chester has heard smooth before."
     },
     {
      "t": "Look, Chester, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Chester's school bus driver ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Chester Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at old westerns about this number.",
  "keywords": [
   "tech",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "angry"
 },
 {
  "key": "gen3",
  "label": "The Cautious One (Tax)",
  "name": "Loretta Barnes",
  "age": 73,
  "vertical": "Tax",
  "startTrust": 14,
  "startSusp": 38,
  "winTrust": 62,
  "payout": 610,
  "heatWin": 6,
  "heatReport": 7,
  "open": "mobile — Kevin from the Tax Relief Center",
  "hint": "Checks everything twice. Slow, documented, no pressure — ever. Pitch angle: Tax.",
  "beats": [
   {
    "v": "This is Loretta. If you're selling something, my antique dealer salary says no.",
    "choices": [
     {
      "t": "That's smart of you to ask, Loretta. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Loretta is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Loretta. Everyone in Indiana, PA says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Loretta's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Loretta. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Loretta IS the whole room."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Loretta writes everything down.",
    "choices": [
     {
      "t": "Loretta, I hear you — the furnace making that noise is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Loretta is still here. Go on."
     },
     {
      "t": "It's a standard program, Loretta — thousands in Indiana, PA are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Loretta has heard smooth before."
     },
     {
      "t": "Look, Loretta, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Loretta's antique dealer ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Tax Relief Center call Loretta about that?",
    "choices": [
     {
      "t": "Take your time, Loretta. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Loretta of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Loretta, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Loretta is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Loretta, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Loretta's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at crossword puzzles.",
    "choices": [
     {
      "t": "Fair question, Loretta. I'm Kevin with the Tax Relief Center, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Loretta like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Loretta, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Loretta. Word for word, almost."
     },
     {
      "t": "If you hang up, Loretta, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Loretta knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Loretta Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at crossword puzzles about this number.",
  "keywords": [
   "tax",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "cautious"
 },
 {
  "key": "gen4",
  "label": "The Curious One (Crypto)",
  "name": "Eugene Barnes",
  "age": 86,
  "vertical": "Crypto",
  "startTrust": 26,
  "startSusp": 22,
  "winTrust": 58,
  "payout": 540,
  "heatWin": 6,
  "heatReport": 4,
  "open": "mobile — Kevin from CoinPath Investments",
  "hint": "Asks a hundred questions. Answer them all and they melt. Pitch angle: Crypto.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and an oxygen tank named 'Buddy' is right next to me.",
    "choices": [
     {
      "t": "Eugene, I hear you — his truck payment is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Eugene is still here. Go on."
     },
     {
      "t": "It's a standard program, Eugene — thousands in Erie are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Eugene has heard smooth before."
     },
     {
      "t": "Look, Eugene, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Eugene's bakery manager ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with polka records, exactly? Nothing? Continue. Eugene's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Eugene. I'm Kevin with CoinPath Investments, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Eugene like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Eugene, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Eugene. Word for word, almost."
     },
     {
      "t": "If you hang up, Eugene, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Eugene knew the push was coming."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Eugene is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Eugene. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Eugene is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Eugene. Everyone in Erie says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Eugene's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Eugene. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Eugene IS the whole room."
     }
    ]
   },
   {
    "v": "Alright, Eugene is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Take your time, Eugene. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Eugene of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Eugene, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Eugene is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Eugene, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Eugene's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Eugene Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at polka records about this number.",
  "keywords": [
   "crypto",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "curious"
 },
 {
  "key": "gen5",
  "label": "The Smart One (Romance)",
  "name": "Marlene Barnes",
  "age": 43,
  "vertical": "Romance",
  "startTrust": 12,
  "startSusp": 45,
  "winTrust": 68,
  "payout": 730,
  "heatWin": 6,
  "heatReport": 10,
  "open": "mobile — Kevin from the Companionship Line",
  "hint": "Sharp. Will catch sloppy lines. Precision or nothing. Pitch angle: Romance.",
  "beats": [
   {
    "v": "You caught Marlene between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "Fair question, Marlene. I'm Kevin with the Companionship Line, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Marlene like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Marlene, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Marlene. Word for word, almost."
     },
     {
      "t": "If you hang up, Marlene, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Marlene knew the push was coming."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Companionship Line call Marlene about that?",
    "choices": [
     {
      "t": "Take your time, Marlene. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Marlene of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Marlene, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Marlene is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Marlene, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Marlene's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I don't know. the church fundraiser has Marlene stretched thin as it is.",
    "choices": [
     {
      "t": "Marlene, I hear you — the church fundraiser is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Marlene is still here. Go on."
     },
     {
      "t": "It's a standard program, Marlene — thousands in Scranton are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Marlene has heard smooth before."
     },
     {
      "t": "Look, Marlene, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Marlene's retired cop ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Marlene money before, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Marlene. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Marlene is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Marlene. Everyone in Scranton says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Marlene's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Marlene. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Marlene IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Marlene Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at church choir about this number.",
  "keywords": [
   "romance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "smart"
 },
 {
  "key": "gen6",
  "label": "The Mixed One (Lottery)",
  "name": "Otis Barnes",
  "age": 56,
  "vertical": "Lottery",
  "startTrust": 20,
  "startSusp": 28,
  "winTrust": 60,
  "payout": 580,
  "heatWin": 6,
  "heatReport": 6,
  "open": "mobile — Kevin from the State Prize Office",
  "hint": "A little of everything. Read the room beat by beat. Pitch angle: Lottery.",
  "beats": [
   {
    "v": "Hello? This is Otis Barnes. If this is about her cat's vet bill, I already cried about it once today.",
    "choices": [
     {
      "t": "Take your time, Otis. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Otis of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Otis, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Otis is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Otis, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Otis's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Otis is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Otis. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Otis is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Otis. Everyone in Butler says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Otis's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Otis. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Otis IS the whole room."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Otis can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Otis. I'm Kevin with the State Prize Office, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Otis like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Otis, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Otis. Word for word, almost."
     },
     {
      "t": "If you hang up, Otis, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Otis knew the push was coming."
     }
    ]
   },
   {
    "v": "Fine. Walk Otis through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Otis, I hear you — her cat's vet bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Otis is still here. Go on."
     },
     {
      "t": "It's a standard program, Otis — thousands in Butler are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Otis has heard smooth before."
     },
     {
      "t": "Look, Otis, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Otis's crossing guard ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Otis Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at fishing at the Yough about this number.",
  "keywords": [
   "lottery",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "mixed"
 },
 {
  "key": "gen7",
  "label": "The Reporter One (Insurance)",
  "name": "Gladys Barnes",
  "age": 69,
  "vertical": "Insurance",
  "startTrust": 16,
  "startSusp": 34,
  "winTrust": 64,
  "payout": 590,
  "heatWin": 6,
  "heatReport": 16,
  "open": "mobile — Kevin from Keystone Insurance",
  "hint": "⚠ Reports numbers for fun. One bad line and you're on a list. Pitch angle: Insurance.",
  "beats": [
   {
    "v": "Yeah, Gladys here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "That's smart of you to ask, Gladys. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Gladys is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Gladys. Everyone in Uniontown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Gladys's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Gladys. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Gladys IS the whole room."
     }
    ]
   },
   {
    "v": "I don't know. her blood pressure pills has Gladys stretched thin as it is.",
    "choices": [
     {
      "t": "Gladys, I hear you — her blood pressure pills is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Gladys is still here. Go on."
     },
     {
      "t": "It's a standard program, Gladys — thousands in Uniontown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Gladys has heard smooth before."
     },
     {
      "t": "Look, Gladys, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Gladys's retired postman ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Gladys writes everything down.",
    "choices": [
     {
      "t": "Take your time, Gladys. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Gladys of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Gladys, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Gladys is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Gladys, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Gladys's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Gladys. What do you actually need?",
    "choices": [
     {
      "t": "Fair question, Gladys. I'm Kevin with Keystone Insurance, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Gladys like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Gladys, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Gladys. Word for word, almost."
     },
     {
      "t": "If you hang up, Gladys, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Gladys knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Gladys Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at feeding stray cats about this number.",
  "keywords": [
   "insurance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "reporter"
 },
 {
  "key": "gen8",
  "label": "The Hilarious One (Medicare)",
  "name": "Vernon Barnes",
  "age": 82,
  "vertical": "Medicare",
  "startTrust": 30,
  "startSusp": 10,
  "winTrust": 55,
  "payout": 520,
  "heatWin": 6,
  "heatReport": 3,
  "open": "mobile — Kevin from Medicare Benefits",
  "hint": "Will laugh at anything — ride the jokes, close soft. Pitch angle: Medicare.",
  "beats": [
   {
    "v": "Hello…? Vernon speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Vernon, I hear you — a grandson's tuition is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Vernon is still here. Go on."
     },
     {
      "t": "It's a standard program, Vernon — thousands in Johnstown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Vernon has heard smooth before."
     },
     {
      "t": "Look, Vernon, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Vernon's diner owner ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Vernon can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Vernon. I'm Kevin with Medicare Benefits, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Vernon like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Vernon, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Vernon. Word for word, almost."
     },
     {
      "t": "If you hang up, Vernon, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Vernon knew the push was coming."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with model trains, exactly? Nothing? Continue. Vernon's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Vernon. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Vernon is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Vernon. Everyone in Johnstown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Vernon's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Vernon. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Vernon IS the whole room."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Vernon is writing it down.",
    "choices": [
     {
      "t": "Take your time, Vernon. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Vernon of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Vernon, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Vernon is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Vernon, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Vernon's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Vernon Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at model trains about this number.",
  "keywords": [
   "medicare",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "hilarious"
 },
 {
  "key": "gen9",
  "label": "The Sad One (Warranty)",
  "name": "Pearl Barnes",
  "age": 39,
  "vertical": "Warranty",
  "startTrust": 22,
  "startSusp": 15,
  "winTrust": 50,
  "payout": 480,
  "heatWin": 6,
  "heatReport": 2,
  "open": "mobile — Kevin from AutoShield Warranty",
  "hint": "Lonely and low. Kindness opens every door — and you'll feel every one. Pitch angle: Warranty.",
  "beats": [
   {
    "v": "This is Pearl. If you're selling something, my ex-boxer salary says no.",
    "choices": [
     {
      "t": "Fair question, Pearl. I'm Kevin with AutoShield Warranty, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Pearl like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Pearl, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Pearl. Word for word, almost."
     },
     {
      "t": "If you hang up, Pearl, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Pearl knew the push was coming."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Pearl writes everything down.",
    "choices": [
     {
      "t": "Take your time, Pearl. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Pearl of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Pearl, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Pearl is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Pearl, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Pearl's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hold on. Why would AutoShield Warranty call Pearl about that?",
    "choices": [
     {
      "t": "Pearl, I hear you — the property tax letter is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Pearl is still here. Go on."
     },
     {
      "t": "It's a standard program, Pearl — thousands in Lancaster are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Pearl has heard smooth before."
     },
     {
      "t": "Look, Pearl, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Pearl's ex-boxer ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at garden tomatoes.",
    "choices": [
     {
      "t": "That's smart of you to ask, Pearl. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Pearl is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Pearl. Everyone in Lancaster says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Pearl's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Pearl. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Pearl IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Pearl Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at garden tomatoes about this number.",
  "keywords": [
   "warranty",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "sad"
 },
 {
  "key": "gen10",
  "label": "The Angry One (Tech Support)",
  "name": "Amos Barnes",
  "age": 52,
  "vertical": "Tech Support",
  "startTrust": 8,
  "startSusp": 52,
  "winTrust": 60,
  "payout": 560,
  "heatWin": 6,
  "heatReport": 12,
  "open": "mobile — Kevin from IT Security",
  "hint": "Starts hot. Never argue, never rush. Confidence only. Pitch angle: Tech Support.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and a chipped blue mug by the sink is right next to me.",
    "choices": [
     {
      "t": "Take your time, Amos. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Amos of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Amos, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Amos is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Amos, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Amos's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with bingo night, exactly? Nothing? Continue. Amos's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Amos. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Amos is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Amos. Everyone in Connellsville says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Amos's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Amos. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Amos IS the whole room."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Amos is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Amos. I'm Kevin with IT Security, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Amos like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Amos, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Amos. Word for word, almost."
     },
     {
      "t": "If you hang up, Amos, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Amos knew the push was coming."
     }
    ]
   },
   {
    "v": "Alright, Amos is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Amos, I hear you — the electric bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Amos is still here. Go on."
     },
     {
      "t": "It's a standard program, Amos — thousands in Connellsville are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Amos has heard smooth before."
     },
     {
      "t": "Look, Amos, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Amos's car salesman ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Amos Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at bingo night about this number.",
  "keywords": [
   "tech",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "angry"
 },
 {
  "key": "gen11",
  "label": "The Cautious One (Tax)",
  "name": "Doris Barnes",
  "age": 65,
  "vertical": "Tax",
  "startTrust": 14,
  "startSusp": 38,
  "winTrust": 62,
  "payout": 610,
  "heatWin": 6,
  "heatReport": 7,
  "open": "mobile — Kevin from the Tax Relief Center",
  "hint": "Checks everything twice. Slow, documented, no pressure — ever. Pitch angle: Tax.",
  "beats": [
   {
    "v": "You caught Doris between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "That's smart of you to ask, Doris. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Doris is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Doris. Everyone in Altoona says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Doris's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Doris. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Doris IS the whole room."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Tax Relief Center call Doris about that?",
    "choices": [
     {
      "t": "Doris, I hear you — the roof leak is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Doris is still here. Go on."
     },
     {
      "t": "It's a standard program, Doris — thousands in Altoona are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Doris has heard smooth before."
     },
     {
      "t": "Look, Doris, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Doris's night-shift nurse ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I don't know. the roof leak has Doris stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Doris. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Doris of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Doris, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Doris is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Doris, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Doris's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Doris money before, you know.",
    "choices": [
     {
      "t": "Fair question, Doris. I'm Kevin with the Tax Relief Center, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Doris like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Doris, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Doris. Word for word, almost."
     },
     {
      "t": "If you hang up, Doris, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Doris knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Doris Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at yard sales about this number.",
  "keywords": [
   "tax",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "cautious"
 },
 {
  "key": "gen12",
  "label": "The Curious One (Crypto)",
  "name": "Silas Barnes",
  "age": 78,
  "vertical": "Crypto",
  "startTrust": 26,
  "startSusp": 22,
  "winTrust": 58,
  "payout": 540,
  "heatWin": 6,
  "heatReport": 4,
  "open": "mobile — Kevin from CoinPath Investments",
  "hint": "Asks a hundred questions. Answer them all and they melt. Pitch angle: Crypto.",
  "beats": [
   {
    "v": "Hello? This is Silas Barnes. If this is about his bad knee, I already cried about it once today.",
    "choices": [
     {
      "t": "Silas, I hear you — his bad knee is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Silas is still here. Go on."
     },
     {
      "t": "It's a standard program, Silas — thousands in York are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Silas has heard smooth before."
     },
     {
      "t": "Look, Silas, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Silas's grandma of nine ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Silas is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Silas. I'm Kevin with CoinPath Investments, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Silas like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Silas, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Silas. Word for word, almost."
     },
     {
      "t": "If you hang up, Silas, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Silas knew the push was coming."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Silas can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Silas. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Silas is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Silas. Everyone in York says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Silas's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Silas. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Silas IS the whole room."
     }
    ]
   },
   {
    "v": "Fine. Walk Silas through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Take your time, Silas. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Silas of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Silas, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Silas is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Silas, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Silas's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Silas Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at old westerns about this number.",
  "keywords": [
   "crypto",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "curious"
 },
 {
  "key": "gen13",
  "label": "The Smart One (Romance)",
  "name": "Mabel Barnes",
  "age": 35,
  "vertical": "Romance",
  "startTrust": 12,
  "startSusp": 45,
  "winTrust": 68,
  "payout": 730,
  "heatWin": 6,
  "heatReport": 10,
  "open": "mobile — Kevin from the Companionship Line",
  "hint": "Sharp. Will catch sloppy lines. Precision or nothing. Pitch angle: Romance.",
  "beats": [
   {
    "v": "Yeah, Mabel here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "Fair question, Mabel. I'm Kevin with the Companionship Line, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Mabel like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Mabel, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Mabel. Word for word, almost."
     },
     {
      "t": "If you hang up, Mabel, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Mabel knew the push was coming."
     }
    ]
   },
   {
    "v": "I don't know. the furnace making that noise has Mabel stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Mabel. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Mabel of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Mabel, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Mabel is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Mabel, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Mabel's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Mabel writes everything down.",
    "choices": [
     {
      "t": "Mabel, I hear you — the furnace making that noise is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Mabel is still here. Go on."
     },
     {
      "t": "It's a standard program, Mabel — thousands in Indiana, PA are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Mabel has heard smooth before."
     },
     {
      "t": "Look, Mabel, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Mabel's librarian ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Mabel. What do you actually need?",
    "choices": [
     {
      "t": "That's smart of you to ask, Mabel. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Mabel is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Mabel. Everyone in Indiana, PA says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Mabel's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Mabel. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Mabel IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Mabel Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at crossword puzzles about this number.",
  "keywords": [
   "romance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "smart"
 },
 {
  "key": "gen14",
  "label": "The Mixed One (Lottery)",
  "name": "Floyd Barnes",
  "age": 48,
  "vertical": "Lottery",
  "startTrust": 20,
  "startSusp": 28,
  "winTrust": 60,
  "payout": 580,
  "heatWin": 6,
  "heatReport": 6,
  "open": "mobile — Kevin from the State Prize Office",
  "hint": "A little of everything. Read the room beat by beat. Pitch angle: Lottery.",
  "beats": [
   {
    "v": "Hello…? Floyd speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Take your time, Floyd. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Floyd of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Floyd, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Floyd is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Floyd, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Floyd's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Floyd can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Floyd. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Floyd is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Floyd. Everyone in Erie says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Floyd's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Floyd. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Floyd IS the whole room."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with polka records, exactly? Nothing? Continue. Floyd's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Floyd. I'm Kevin with the State Prize Office, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Floyd like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Floyd, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Floyd. Word for word, almost."
     },
     {
      "t": "If you hang up, Floyd, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Floyd knew the push was coming."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Floyd is writing it down.",
    "choices": [
     {
      "t": "Floyd, I hear you — his truck payment is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Floyd is still here. Go on."
     },
     {
      "t": "It's a standard program, Floyd — thousands in Erie are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Floyd has heard smooth before."
     },
     {
      "t": "Look, Floyd, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Floyd's church organist ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Floyd Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at polka records about this number.",
  "keywords": [
   "lottery",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "mixed"
 },
 {
  "key": "gen15",
  "label": "The Reporter One (Insurance)",
  "name": "Ruthie Barnes",
  "age": 61,
  "vertical": "Insurance",
  "startTrust": 16,
  "startSusp": 34,
  "winTrust": 64,
  "payout": 590,
  "heatWin": 6,
  "heatReport": 16,
  "open": "mobile — Kevin from Keystone Insurance",
  "hint": "⚠ Reports numbers for fun. One bad line and you're on a list. Pitch angle: Insurance.",
  "beats": [
   {
    "v": "This is Ruthie. If you're selling something, my bowling league captain salary says no.",
    "choices": [
     {
      "t": "That's smart of you to ask, Ruthie. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Ruthie is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Ruthie. Everyone in Scranton says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Ruthie's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Ruthie. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Ruthie IS the whole room."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Ruthie writes everything down.",
    "choices": [
     {
      "t": "Ruthie, I hear you — the church fundraiser is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Ruthie is still here. Go on."
     },
     {
      "t": "It's a standard program, Ruthie — thousands in Scranton are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Ruthie has heard smooth before."
     },
     {
      "t": "Look, Ruthie, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Ruthie's bowling league captain ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hold on. Why would Keystone Insurance call Ruthie about that?",
    "choices": [
     {
      "t": "Take your time, Ruthie. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Ruthie of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Ruthie, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Ruthie is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Ruthie, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Ruthie's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at church choir.",
    "choices": [
     {
      "t": "Fair question, Ruthie. I'm Kevin with Keystone Insurance, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Ruthie like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Ruthie, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Ruthie. Word for word, almost."
     },
     {
      "t": "If you hang up, Ruthie, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Ruthie knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Ruthie Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at church choir about this number.",
  "keywords": [
   "insurance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "reporter"
 },
 {
  "key": "gen16",
  "label": "The Hilarious One (Medicare)",
  "name": "Clyde Barnes",
  "age": 74,
  "vertical": "Medicare",
  "startTrust": 30,
  "startSusp": 10,
  "winTrust": 55,
  "payout": 520,
  "heatWin": 6,
  "heatReport": 3,
  "open": "mobile — Kevin from Medicare Benefits",
  "hint": "Will laugh at anything — ride the jokes, close soft. Pitch angle: Medicare.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and a cat asleep on the router is right next to me.",
    "choices": [
     {
      "t": "Clyde, I hear you — her cat's vet bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Clyde is still here. Go on."
     },
     {
      "t": "It's a standard program, Clyde — thousands in Butler are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Clyde has heard smooth before."
     },
     {
      "t": "Look, Clyde, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Clyde's ex-marine ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with fishing at the Yough, exactly? Nothing? Continue. Clyde's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Clyde. I'm Kevin with Medicare Benefits, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Clyde like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Clyde, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Clyde. Word for word, almost."
     },
     {
      "t": "If you hang up, Clyde, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Clyde knew the push was coming."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Clyde is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Clyde. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Clyde is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Clyde. Everyone in Butler says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Clyde's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Clyde. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Clyde IS the whole room."
     }
    ]
   },
   {
    "v": "Alright, Clyde is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Take your time, Clyde. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Clyde of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Clyde, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Clyde is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Clyde, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Clyde's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Clyde Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at fishing at the Yough about this number.",
  "keywords": [
   "medicare",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "hilarious"
 },
 {
  "key": "gen17",
  "label": "The Sad One (Warranty)",
  "name": "Opal Barnes",
  "age": 87,
  "vertical": "Warranty",
  "startTrust": 22,
  "startSusp": 15,
  "winTrust": 50,
  "payout": 480,
  "heatWin": 6,
  "heatReport": 2,
  "open": "mobile — Kevin from AutoShield Warranty",
  "hint": "Lonely and low. Kindness opens every door — and you'll feel every one. Pitch angle: Warranty.",
  "beats": [
   {
    "v": "You caught Opal between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "Fair question, Opal. I'm Kevin with AutoShield Warranty, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Opal like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Opal, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Opal. Word for word, almost."
     },
     {
      "t": "If you hang up, Opal, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Opal knew the push was coming."
     }
    ]
   },
   {
    "v": "Hold on. Why would AutoShield Warranty call Opal about that?",
    "choices": [
     {
      "t": "Take your time, Opal. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Opal of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Opal, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Opal is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Opal, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Opal's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I don't know. her blood pressure pills has Opal stretched thin as it is.",
    "choices": [
     {
      "t": "Opal, I hear you — her blood pressure pills is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Opal is still here. Go on."
     },
     {
      "t": "It's a standard program, Opal — thousands in Uniontown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Opal has heard smooth before."
     },
     {
      "t": "Look, Opal, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Opal's ex-trucker ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Opal money before, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Opal. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Opal is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Opal. Everyone in Uniontown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Opal's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Opal. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Opal IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Opal Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at feeding stray cats about this number.",
  "keywords": [
   "warranty",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "sad"
 },
 {
  "key": "gen18",
  "label": "The Angry One (Tech Support)",
  "name": "Hank Barnes",
  "age": 44,
  "vertical": "Tech Support",
  "startTrust": 8,
  "startSusp": 52,
  "winTrust": 60,
  "payout": 560,
  "heatWin": 6,
  "heatReport": 12,
  "open": "mobile — Kevin from IT Security",
  "hint": "Starts hot. Never argue, never rush. Confidence only. Pitch angle: Tech Support.",
  "beats": [
   {
    "v": "Hello? This is Hank Barnes. If this is about a grandson's tuition, I already cried about it once today.",
    "choices": [
     {
      "t": "Take your time, Hank. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Hank of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Hank, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Hank is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Hank, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Hank's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Hank is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Hank. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Hank is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Hank. Everyone in Johnstown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Hank's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Hank. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Hank IS the whole room."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Hank can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Hank. I'm Kevin with IT Security, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Hank like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Hank, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Hank. Word for word, almost."
     },
     {
      "t": "If you hang up, Hank, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Hank knew the push was coming."
     }
    ]
   },
   {
    "v": "Fine. Walk Hank through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Hank, I hear you — a grandson's tuition is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Hank is still here. Go on."
     },
     {
      "t": "It's a standard program, Hank — thousands in Johnstown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Hank has heard smooth before."
     },
     {
      "t": "Look, Hank, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Hank's retired judge ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Hank Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at model trains about this number.",
  "keywords": [
   "tech",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "angry"
 },
 {
  "key": "gen19",
  "label": "The Cautious One (Tax)",
  "name": "Velma Barnes",
  "age": 57,
  "vertical": "Tax",
  "startTrust": 14,
  "startSusp": 38,
  "winTrust": 62,
  "payout": 610,
  "heatWin": 6,
  "heatReport": 7,
  "open": "mobile — Kevin from the Tax Relief Center",
  "hint": "Checks everything twice. Slow, documented, no pressure — ever. Pitch angle: Tax.",
  "beats": [
   {
    "v": "Yeah, Velma here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "That's smart of you to ask, Velma. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Velma is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Velma. Everyone in Lancaster says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Velma's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Velma. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Velma IS the whole room."
     }
    ]
   },
   {
    "v": "I don't know. the property tax letter has Velma stretched thin as it is.",
    "choices": [
     {
      "t": "Velma, I hear you — the property tax letter is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Velma is still here. Go on."
     },
     {
      "t": "It's a standard program, Velma — thousands in Lancaster are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Velma has heard smooth before."
     },
     {
      "t": "Look, Velma, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Velma's florist ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Velma writes everything down.",
    "choices": [
     {
      "t": "Take your time, Velma. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Velma of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Velma, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Velma is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Velma, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Velma's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Velma. What do you actually need?",
    "choices": [
     {
      "t": "Fair question, Velma. I'm Kevin with the Tax Relief Center, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Velma like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Velma, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Velma. Word for word, almost."
     },
     {
      "t": "If you hang up, Velma, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Velma knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Velma Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at garden tomatoes about this number.",
  "keywords": [
   "tax",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "cautious"
 },
 {
  "key": "gen20",
  "label": "The Curious One (Crypto)",
  "name": "Irving Barnes",
  "age": 70,
  "vertical": "Crypto",
  "startTrust": 26,
  "startSusp": 22,
  "winTrust": 58,
  "payout": 540,
  "heatWin": 6,
  "heatReport": 4,
  "open": "mobile — Kevin from CoinPath Investments",
  "hint": "Asks a hundred questions. Answer them all and they melt. Pitch angle: Crypto.",
  "beats": [
   {
    "v": "Hello…? Irving speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Irving, I hear you — the electric bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Irving is still here. Go on."
     },
     {
      "t": "It's a standard program, Irving — thousands in Connellsville are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Irving has heard smooth before."
     },
     {
      "t": "Look, Irving, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Irving's retired teacher ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Irving can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Irving. I'm Kevin with CoinPath Investments, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Irving like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Irving, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Irving. Word for word, almost."
     },
     {
      "t": "If you hang up, Irving, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Irving knew the push was coming."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with bingo night, exactly? Nothing? Continue. Irving's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Irving. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Irving is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Irving. Everyone in Connellsville says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Irving's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Irving. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Irving IS the whole room."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Irving is writing it down.",
    "choices": [
     {
      "t": "Take your time, Irving. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Irving of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Irving, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Irving is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Irving, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Irving's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Irving Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at bingo night about this number.",
  "keywords": [
   "crypto",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "curious"
 },
 {
  "key": "gen21",
  "label": "The Smart One (Romance)",
  "name": "Nettie Barnes",
  "age": 83,
  "vertical": "Romance",
  "startTrust": 12,
  "startSusp": 45,
  "winTrust": 68,
  "payout": 730,
  "heatWin": 6,
  "heatReport": 10,
  "open": "mobile — Kevin from the Companionship Line",
  "hint": "Sharp. Will catch sloppy lines. Precision or nothing. Pitch angle: Romance.",
  "beats": [
   {
    "v": "This is Nettie. If you're selling something, my HVAC tech salary says no.",
    "choices": [
     {
      "t": "Fair question, Nettie. I'm Kevin with the Companionship Line, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Nettie like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Nettie, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Nettie. Word for word, almost."
     },
     {
      "t": "If you hang up, Nettie, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Nettie knew the push was coming."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Nettie writes everything down.",
    "choices": [
     {
      "t": "Take your time, Nettie. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Nettie of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Nettie, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Nettie is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Nettie, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Nettie's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Companionship Line call Nettie about that?",
    "choices": [
     {
      "t": "Nettie, I hear you — the roof leak is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Nettie is still here. Go on."
     },
     {
      "t": "It's a standard program, Nettie — thousands in Altoona are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Nettie has heard smooth before."
     },
     {
      "t": "Look, Nettie, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Nettie's HVAC tech ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at yard sales.",
    "choices": [
     {
      "t": "That's smart of you to ask, Nettie. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Nettie is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Nettie. Everyone in Altoona says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Nettie's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Nettie. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Nettie IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Nettie Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at yard sales about this number.",
  "keywords": [
   "romance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "smart"
 },
 {
  "key": "gen22",
  "label": "The Mixed One (Lottery)",
  "name": "Doyle Barnes",
  "age": 40,
  "vertical": "Lottery",
  "startTrust": 20,
  "startSusp": 28,
  "winTrust": 60,
  "payout": 580,
  "heatWin": 6,
  "heatReport": 6,
  "open": "mobile — Kevin from the State Prize Office",
  "hint": "A little of everything. Read the room beat by beat. Pitch angle: Lottery.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and a parrot that only swears in Polish is right next to me.",
    "choices": [
     {
      "t": "Take your time, Doyle. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Doyle of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Doyle, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Doyle is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Doyle, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Doyle's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with old westerns, exactly? Nothing? Continue. Doyle's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Doyle. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Doyle is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Doyle. Everyone in York says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Doyle's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Doyle. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Doyle IS the whole room."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Doyle is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Doyle. I'm Kevin with the State Prize Office, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Doyle like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Doyle, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Doyle. Word for word, almost."
     },
     {
      "t": "If you hang up, Doyle, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Doyle knew the push was coming."
     }
    ]
   },
   {
    "v": "Alright, Doyle is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Doyle, I hear you — his bad knee is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Doyle is still here. Go on."
     },
     {
      "t": "It's a standard program, Doyle — thousands in York are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Doyle has heard smooth before."
     },
     {
      "t": "Look, Doyle, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Doyle's school bus driver ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Doyle Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at old westerns about this number.",
  "keywords": [
   "lottery",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "mixed"
 },
 {
  "key": "gen23",
  "label": "The Reporter One (Insurance)",
  "name": "Alma Barnes",
  "age": 53,
  "vertical": "Insurance",
  "startTrust": 16,
  "startSusp": 34,
  "winTrust": 64,
  "payout": 590,
  "heatWin": 6,
  "heatReport": 16,
  "open": "mobile — Kevin from Keystone Insurance",
  "hint": "⚠ Reports numbers for fun. One bad line and you're on a list. Pitch angle: Insurance.",
  "beats": [
   {
    "v": "You caught Alma between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "That's smart of you to ask, Alma. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Alma is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Alma. Everyone in Indiana, PA says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Alma's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Alma. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Alma IS the whole room."
     }
    ]
   },
   {
    "v": "Hold on. Why would Keystone Insurance call Alma about that?",
    "choices": [
     {
      "t": "Alma, I hear you — the furnace making that noise is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Alma is still here. Go on."
     },
     {
      "t": "It's a standard program, Alma — thousands in Indiana, PA are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Alma has heard smooth before."
     },
     {
      "t": "Look, Alma, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Alma's antique dealer ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I don't know. the furnace making that noise has Alma stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Alma. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Alma of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Alma, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Alma is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Alma, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Alma's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Alma money before, you know.",
    "choices": [
     {
      "t": "Fair question, Alma. I'm Kevin with Keystone Insurance, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Alma like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Alma, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Alma. Word for word, almost."
     },
     {
      "t": "If you hang up, Alma, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Alma knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Alma Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at crossword puzzles about this number.",
  "keywords": [
   "insurance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "reporter"
 },
 {
  "key": "gen24",
  "label": "The Hilarious One (Medicare)",
  "name": "Rufus Barnes",
  "age": 66,
  "vertical": "Medicare",
  "startTrust": 30,
  "startSusp": 10,
  "winTrust": 55,
  "payout": 520,
  "heatWin": 6,
  "heatReport": 3,
  "open": "mobile — Kevin from Medicare Benefits",
  "hint": "Will laugh at anything — ride the jokes, close soft. Pitch angle: Medicare.",
  "beats": [
   {
    "v": "Hello? This is Rufus Barnes. If this is about his truck payment, I already cried about it once today.",
    "choices": [
     {
      "t": "Rufus, I hear you — his truck payment is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Rufus is still here. Go on."
     },
     {
      "t": "It's a standard program, Rufus — thousands in Erie are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Rufus has heard smooth before."
     },
     {
      "t": "Look, Rufus, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Rufus's bakery manager ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Rufus is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Rufus. I'm Kevin with Medicare Benefits, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Rufus like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Rufus, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Rufus. Word for word, almost."
     },
     {
      "t": "If you hang up, Rufus, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Rufus knew the push was coming."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Rufus can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Rufus. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Rufus is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Rufus. Everyone in Erie says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Rufus's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Rufus. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Rufus IS the whole room."
     }
    ]
   },
   {
    "v": "Fine. Walk Rufus through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Take your time, Rufus. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Rufus of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Rufus, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Rufus is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Rufus, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Rufus's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Rufus Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at polka records about this number.",
  "keywords": [
   "medicare",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "hilarious"
 },
 {
  "key": "gen25",
  "label": "The Sad One (Warranty)",
  "name": "Blanche Barnes",
  "age": 79,
  "vertical": "Warranty",
  "startTrust": 22,
  "startSusp": 15,
  "winTrust": 50,
  "payout": 480,
  "heatWin": 6,
  "heatReport": 2,
  "open": "mobile — Kevin from AutoShield Warranty",
  "hint": "Lonely and low. Kindness opens every door — and you'll feel every one. Pitch angle: Warranty.",
  "beats": [
   {
    "v": "Yeah, Blanche here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "Fair question, Blanche. I'm Kevin with AutoShield Warranty, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Blanche like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Blanche, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Blanche. Word for word, almost."
     },
     {
      "t": "If you hang up, Blanche, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Blanche knew the push was coming."
     }
    ]
   },
   {
    "v": "I don't know. the church fundraiser has Blanche stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Blanche. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Blanche of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Blanche, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Blanche is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Blanche, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Blanche's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Blanche writes everything down.",
    "choices": [
     {
      "t": "Blanche, I hear you — the church fundraiser is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Blanche is still here. Go on."
     },
     {
      "t": "It's a standard program, Blanche — thousands in Scranton are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Blanche has heard smooth before."
     },
     {
      "t": "Look, Blanche, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Blanche's retired cop ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Blanche. What do you actually need?",
    "choices": [
     {
      "t": "That's smart of you to ask, Blanche. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Blanche is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Blanche. Everyone in Scranton says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Blanche's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Blanche. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Blanche IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Blanche Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at church choir about this number.",
  "keywords": [
   "warranty",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "sad"
 },
 {
  "key": "gen26",
  "label": "The Angry One (Tech Support)",
  "name": "Elmer Barnes",
  "age": 36,
  "vertical": "Tech Support",
  "startTrust": 8,
  "startSusp": 52,
  "winTrust": 60,
  "payout": 560,
  "heatWin": 6,
  "heatReport": 12,
  "open": "mobile — Kevin from IT Security",
  "hint": "Starts hot. Never argue, never rush. Confidence only. Pitch angle: Tech Support.",
  "beats": [
   {
    "v": "Hello…? Elmer speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Take your time, Elmer. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Elmer of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Elmer, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Elmer is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Elmer, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Elmer's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Elmer can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Elmer. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Elmer is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Elmer. Everyone in Butler says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Elmer's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Elmer. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Elmer IS the whole room."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with fishing at the Yough, exactly? Nothing? Continue. Elmer's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Elmer. I'm Kevin with IT Security, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Elmer like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Elmer, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Elmer. Word for word, almost."
     },
     {
      "t": "If you hang up, Elmer, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Elmer knew the push was coming."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Elmer is writing it down.",
    "choices": [
     {
      "t": "Elmer, I hear you — her cat's vet bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Elmer is still here. Go on."
     },
     {
      "t": "It's a standard program, Elmer — thousands in Butler are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Elmer has heard smooth before."
     },
     {
      "t": "Look, Elmer, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Elmer's crossing guard ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Elmer Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at fishing at the Yough about this number.",
  "keywords": [
   "tech",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "angry"
 },
 {
  "key": "gen27",
  "label": "The Cautious One (Tax)",
  "name": "Francine Barnes",
  "age": 49,
  "vertical": "Tax",
  "startTrust": 14,
  "startSusp": 38,
  "winTrust": 62,
  "payout": 610,
  "heatWin": 6,
  "heatReport": 7,
  "open": "mobile — Kevin from the Tax Relief Center",
  "hint": "Checks everything twice. Slow, documented, no pressure — ever. Pitch angle: Tax.",
  "beats": [
   {
    "v": "This is Francine. If you're selling something, my retired postman salary says no.",
    "choices": [
     {
      "t": "That's smart of you to ask, Francine. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Francine is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Francine. Everyone in Uniontown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Francine's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Francine. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Francine IS the whole room."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Francine writes everything down.",
    "choices": [
     {
      "t": "Francine, I hear you — her blood pressure pills is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Francine is still here. Go on."
     },
     {
      "t": "It's a standard program, Francine — thousands in Uniontown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Francine has heard smooth before."
     },
     {
      "t": "Look, Francine, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Francine's retired postman ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Tax Relief Center call Francine about that?",
    "choices": [
     {
      "t": "Take your time, Francine. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Francine of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Francine, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Francine is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Francine, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Francine's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at feeding stray cats.",
    "choices": [
     {
      "t": "Fair question, Francine. I'm Kevin with the Tax Relief Center, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Francine like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Francine, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Francine. Word for word, almost."
     },
     {
      "t": "If you hang up, Francine, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Francine knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Francine Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at feeding stray cats about this number.",
  "keywords": [
   "tax",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "cautious"
 },
 {
  "key": "gen28",
  "label": "The Curious One (Crypto)",
  "name": "Lester Barnes",
  "age": 62,
  "vertical": "Crypto",
  "startTrust": 26,
  "startSusp": 22,
  "winTrust": 58,
  "payout": 540,
  "heatWin": 6,
  "heatReport": 4,
  "open": "mobile — Kevin from CoinPath Investments",
  "hint": "Asks a hundred questions. Answer them all and they melt. Pitch angle: Crypto.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and a landline with a 20-foot cord is right next to me.",
    "choices": [
     {
      "t": "Lester, I hear you — a grandson's tuition is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Lester is still here. Go on."
     },
     {
      "t": "It's a standard program, Lester — thousands in Johnstown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Lester has heard smooth before."
     },
     {
      "t": "Look, Lester, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Lester's diner owner ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with model trains, exactly? Nothing? Continue. Lester's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Lester. I'm Kevin with CoinPath Investments, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Lester like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Lester, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Lester. Word for word, almost."
     },
     {
      "t": "If you hang up, Lester, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Lester knew the push was coming."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Lester is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Lester. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Lester is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Lester. Everyone in Johnstown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Lester's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Lester. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Lester IS the whole room."
     }
    ]
   },
   {
    "v": "Alright, Lester is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Take your time, Lester. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Lester of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Lester, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Lester is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Lester, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Lester's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Lester Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at model trains about this number.",
  "keywords": [
   "crypto",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "curious"
 },
 {
  "key": "gen29",
  "label": "The Smart One (Romance)",
  "name": "Goldie Barnes",
  "age": 75,
  "vertical": "Romance",
  "startTrust": 12,
  "startSusp": 45,
  "winTrust": 68,
  "payout": 730,
  "heatWin": 6,
  "heatReport": 10,
  "open": "mobile — Kevin from the Companionship Line",
  "hint": "Sharp. Will catch sloppy lines. Precision or nothing. Pitch angle: Romance.",
  "beats": [
   {
    "v": "You caught Goldie between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "Fair question, Goldie. I'm Kevin with the Companionship Line, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Goldie like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Goldie, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Goldie. Word for word, almost."
     },
     {
      "t": "If you hang up, Goldie, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Goldie knew the push was coming."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Companionship Line call Goldie about that?",
    "choices": [
     {
      "t": "Take your time, Goldie. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Goldie of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Goldie, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Goldie is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Goldie, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Goldie's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I don't know. the property tax letter has Goldie stretched thin as it is.",
    "choices": [
     {
      "t": "Goldie, I hear you — the property tax letter is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Goldie is still here. Go on."
     },
     {
      "t": "It's a standard program, Goldie — thousands in Lancaster are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Goldie has heard smooth before."
     },
     {
      "t": "Look, Goldie, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Goldie's ex-boxer ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Goldie money before, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Goldie. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Goldie is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Goldie. Everyone in Lancaster says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Goldie's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Goldie. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Goldie IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Goldie Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at garden tomatoes about this number.",
  "keywords": [
   "romance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "smart"
 },
 {
  "key": "gen30",
  "label": "The Mixed One (Lottery)",
  "name": "Warren Barnes",
  "age": 88,
  "vertical": "Lottery",
  "startTrust": 20,
  "startSusp": 28,
  "winTrust": 60,
  "payout": 580,
  "heatWin": 6,
  "heatReport": 6,
  "open": "mobile — Kevin from the State Prize Office",
  "hint": "A little of everything. Read the room beat by beat. Pitch angle: Lottery.",
  "beats": [
   {
    "v": "Hello? This is Warren Barnes. If this is about the electric bill, I already cried about it once today.",
    "choices": [
     {
      "t": "Take your time, Warren. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Warren of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Warren, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Warren is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Warren, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Warren's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Warren is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Warren. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Warren is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Warren. Everyone in Connellsville says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Warren's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Warren. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Warren IS the whole room."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Warren can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Warren. I'm Kevin with the State Prize Office, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Warren like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Warren, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Warren. Word for word, almost."
     },
     {
      "t": "If you hang up, Warren, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Warren knew the push was coming."
     }
    ]
   },
   {
    "v": "Fine. Walk Warren through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Warren, I hear you — the electric bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Warren is still here. Go on."
     },
     {
      "t": "It's a standard program, Warren — thousands in Connellsville are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Warren has heard smooth before."
     },
     {
      "t": "Look, Warren, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Warren's car salesman ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Warren Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at bingo night about this number.",
  "keywords": [
   "lottery",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "mixed"
 },
 {
  "key": "gen31",
  "label": "The Reporter One (Insurance)",
  "name": "Hattie Barnes",
  "age": 45,
  "vertical": "Insurance",
  "startTrust": 16,
  "startSusp": 34,
  "winTrust": 64,
  "payout": 590,
  "heatWin": 6,
  "heatReport": 16,
  "open": "mobile — Kevin from Keystone Insurance",
  "hint": "⚠ Reports numbers for fun. One bad line and you're on a list. Pitch angle: Insurance.",
  "beats": [
   {
    "v": "Yeah, Hattie here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "That's smart of you to ask, Hattie. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Hattie is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Hattie. Everyone in Altoona says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Hattie's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Hattie. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Hattie IS the whole room."
     }
    ]
   },
   {
    "v": "I don't know. the roof leak has Hattie stretched thin as it is.",
    "choices": [
     {
      "t": "Hattie, I hear you — the roof leak is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Hattie is still here. Go on."
     },
     {
      "t": "It's a standard program, Hattie — thousands in Altoona are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Hattie has heard smooth before."
     },
     {
      "t": "Look, Hattie, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Hattie's night-shift nurse ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Hattie writes everything down.",
    "choices": [
     {
      "t": "Take your time, Hattie. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Hattie of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Hattie, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Hattie is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Hattie, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Hattie's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Hattie. What do you actually need?",
    "choices": [
     {
      "t": "Fair question, Hattie. I'm Kevin with Keystone Insurance, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Hattie like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Hattie, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Hattie. Word for word, almost."
     },
     {
      "t": "If you hang up, Hattie, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Hattie knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Hattie Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at yard sales about this number.",
  "keywords": [
   "insurance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "reporter"
 },
 {
  "key": "gen32",
  "label": "The Hilarious One (Medicare)",
  "name": "Emmett Barnes",
  "age": 58,
  "vertical": "Medicare",
  "startTrust": 30,
  "startSusp": 10,
  "winTrust": 55,
  "payout": 520,
  "heatWin": 6,
  "heatReport": 3,
  "open": "mobile — Kevin from Medicare Benefits",
  "hint": "Will laugh at anything — ride the jokes, close soft. Pitch angle: Medicare.",
  "beats": [
   {
    "v": "Hello…? Emmett speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Emmett, I hear you — his bad knee is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Emmett is still here. Go on."
     },
     {
      "t": "It's a standard program, Emmett — thousands in York are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Emmett has heard smooth before."
     },
     {
      "t": "Look, Emmett, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Emmett's grandma of nine ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Emmett can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Emmett. I'm Kevin with Medicare Benefits, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Emmett like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Emmett, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Emmett. Word for word, almost."
     },
     {
      "t": "If you hang up, Emmett, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Emmett knew the push was coming."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with old westerns, exactly? Nothing? Continue. Emmett's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Emmett. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Emmett is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Emmett. Everyone in York says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Emmett's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Emmett. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Emmett IS the whole room."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Emmett is writing it down.",
    "choices": [
     {
      "t": "Take your time, Emmett. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Emmett of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Emmett, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Emmett is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Emmett, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Emmett's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Emmett Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at old westerns about this number.",
  "keywords": [
   "medicare",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "hilarious"
 },
 {
  "key": "gen33",
  "label": "The Sad One (Warranty)",
  "name": "Lorraine Barnes",
  "age": 71,
  "vertical": "Warranty",
  "startTrust": 22,
  "startSusp": 15,
  "winTrust": 50,
  "payout": 480,
  "heatWin": 6,
  "heatReport": 2,
  "open": "mobile — Kevin from AutoShield Warranty",
  "hint": "Lonely and low. Kindness opens every door — and you'll feel every one. Pitch angle: Warranty.",
  "beats": [
   {
    "v": "This is Lorraine. If you're selling something, my librarian salary says no.",
    "choices": [
     {
      "t": "Fair question, Lorraine. I'm Kevin with AutoShield Warranty, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Lorraine like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Lorraine, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Lorraine. Word for word, almost."
     },
     {
      "t": "If you hang up, Lorraine, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Lorraine knew the push was coming."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Lorraine writes everything down.",
    "choices": [
     {
      "t": "Take your time, Lorraine. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Lorraine of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Lorraine, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Lorraine is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Lorraine, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Lorraine's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hold on. Why would AutoShield Warranty call Lorraine about that?",
    "choices": [
     {
      "t": "Lorraine, I hear you — the furnace making that noise is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Lorraine is still here. Go on."
     },
     {
      "t": "It's a standard program, Lorraine — thousands in Indiana, PA are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Lorraine has heard smooth before."
     },
     {
      "t": "Look, Lorraine, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Lorraine's librarian ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at crossword puzzles.",
    "choices": [
     {
      "t": "That's smart of you to ask, Lorraine. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Lorraine is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Lorraine. Everyone in Indiana, PA says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Lorraine's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Lorraine. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Lorraine IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Lorraine Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at crossword puzzles about this number.",
  "keywords": [
   "warranty",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "sad"
 },
 {
  "key": "gen34",
  "label": "The Angry One (Tech Support)",
  "name": "Casper Barnes",
  "age": 84,
  "vertical": "Tech Support",
  "startTrust": 8,
  "startSusp": 52,
  "winTrust": 60,
  "payout": 560,
  "heatWin": 6,
  "heatReport": 12,
  "open": "mobile — Kevin from IT Security",
  "hint": "Starts hot. Never argue, never rush. Confidence only. Pitch angle: Tech Support.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and an oxygen tank named 'Buddy' is right next to me.",
    "choices": [
     {
      "t": "Take your time, Casper. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Casper of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Casper, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Casper is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Casper, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Casper's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with polka records, exactly? Nothing? Continue. Casper's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Casper. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Casper is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Casper. Everyone in Erie says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Casper's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Casper. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Casper IS the whole room."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Casper is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Casper. I'm Kevin with IT Security, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Casper like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Casper, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Casper. Word for word, almost."
     },
     {
      "t": "If you hang up, Casper, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Casper knew the push was coming."
     }
    ]
   },
   {
    "v": "Alright, Casper is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Casper, I hear you — his truck payment is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Casper is still here. Go on."
     },
     {
      "t": "It's a standard program, Casper — thousands in Erie are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Casper has heard smooth before."
     },
     {
      "t": "Look, Casper, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Casper's church organist ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Casper Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at polka records about this number.",
  "keywords": [
   "tech",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "angry"
 },
 {
  "key": "gen35",
  "label": "The Cautious One (Tax)",
  "name": "Ida Barnes",
  "age": 41,
  "vertical": "Tax",
  "startTrust": 14,
  "startSusp": 38,
  "winTrust": 62,
  "payout": 610,
  "heatWin": 6,
  "heatReport": 7,
  "open": "mobile — Kevin from the Tax Relief Center",
  "hint": "Checks everything twice. Slow, documented, no pressure — ever. Pitch angle: Tax.",
  "beats": [
   {
    "v": "You caught Ida between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "That's smart of you to ask, Ida. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Ida is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Ida. Everyone in Scranton says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Ida's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Ida. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Ida IS the whole room."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Tax Relief Center call Ida about that?",
    "choices": [
     {
      "t": "Ida, I hear you — the church fundraiser is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Ida is still here. Go on."
     },
     {
      "t": "It's a standard program, Ida — thousands in Scranton are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Ida has heard smooth before."
     },
     {
      "t": "Look, Ida, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Ida's bowling league captain ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I don't know. the church fundraiser has Ida stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Ida. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Ida of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Ida, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Ida is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Ida, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Ida's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Ida money before, you know.",
    "choices": [
     {
      "t": "Fair question, Ida. I'm Kevin with the Tax Relief Center, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Ida like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Ida, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Ida. Word for word, almost."
     },
     {
      "t": "If you hang up, Ida, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Ida knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Ida Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at church choir about this number.",
  "keywords": [
   "tax",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "cautious"
 },
 {
  "key": "gen36",
  "label": "The Curious One (Crypto)",
  "name": "Norman Barnes",
  "age": 54,
  "vertical": "Crypto",
  "startTrust": 26,
  "startSusp": 22,
  "winTrust": 58,
  "payout": 540,
  "heatWin": 6,
  "heatReport": 4,
  "open": "mobile — Kevin from CoinPath Investments",
  "hint": "Asks a hundred questions. Answer them all and they melt. Pitch angle: Crypto.",
  "beats": [
   {
    "v": "Hello? This is Norman Barnes. If this is about her cat's vet bill, I already cried about it once today.",
    "choices": [
     {
      "t": "Norman, I hear you — her cat's vet bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Norman is still here. Go on."
     },
     {
      "t": "It's a standard program, Norman — thousands in Butler are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Norman has heard smooth before."
     },
     {
      "t": "Look, Norman, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Norman's ex-marine ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Norman is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Norman. I'm Kevin with CoinPath Investments, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Norman like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Norman, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Norman. Word for word, almost."
     },
     {
      "t": "If you hang up, Norman, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Norman knew the push was coming."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Norman can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Norman. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Norman is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Norman. Everyone in Butler says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Norman's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Norman. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Norman IS the whole room."
     }
    ]
   },
   {
    "v": "Fine. Walk Norman through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Take your time, Norman. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Norman of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Norman, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Norman is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Norman, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Norman's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Norman Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at fishing at the Yough about this number.",
  "keywords": [
   "crypto",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "curious"
 },
 {
  "key": "gen37",
  "label": "The Smart One (Romance)",
  "name": "Selma Barnes",
  "age": 67,
  "vertical": "Romance",
  "startTrust": 12,
  "startSusp": 45,
  "winTrust": 68,
  "payout": 730,
  "heatWin": 6,
  "heatReport": 10,
  "open": "mobile — Kevin from the Companionship Line",
  "hint": "Sharp. Will catch sloppy lines. Precision or nothing. Pitch angle: Romance.",
  "beats": [
   {
    "v": "Yeah, Selma here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "Fair question, Selma. I'm Kevin with the Companionship Line, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Selma like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Selma, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Selma. Word for word, almost."
     },
     {
      "t": "If you hang up, Selma, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Selma knew the push was coming."
     }
    ]
   },
   {
    "v": "I don't know. her blood pressure pills has Selma stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Selma. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Selma of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Selma, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Selma is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Selma, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Selma's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Selma writes everything down.",
    "choices": [
     {
      "t": "Selma, I hear you — her blood pressure pills is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Selma is still here. Go on."
     },
     {
      "t": "It's a standard program, Selma — thousands in Uniontown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Selma has heard smooth before."
     },
     {
      "t": "Look, Selma, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Selma's ex-trucker ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Selma. What do you actually need?",
    "choices": [
     {
      "t": "That's smart of you to ask, Selma. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Selma is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Selma. Everyone in Uniontown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Selma's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Selma. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Selma IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Selma Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at feeding stray cats about this number.",
  "keywords": [
   "romance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "smart"
 },
 {
  "key": "gen38",
  "label": "The Mixed One (Lottery)",
  "name": "Gilbert Barnes",
  "age": 80,
  "vertical": "Lottery",
  "startTrust": 20,
  "startSusp": 28,
  "winTrust": 60,
  "payout": 580,
  "heatWin": 6,
  "heatReport": 6,
  "open": "mobile — Kevin from the State Prize Office",
  "hint": "A little of everything. Read the room beat by beat. Pitch angle: Lottery.",
  "beats": [
   {
    "v": "Hello…? Gilbert speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Take your time, Gilbert. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Gilbert of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Gilbert, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Gilbert is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Gilbert, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Gilbert's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Gilbert can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Gilbert. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Gilbert is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Gilbert. Everyone in Johnstown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Gilbert's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Gilbert. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Gilbert IS the whole room."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with model trains, exactly? Nothing? Continue. Gilbert's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Gilbert. I'm Kevin with the State Prize Office, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Gilbert like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Gilbert, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Gilbert. Word for word, almost."
     },
     {
      "t": "If you hang up, Gilbert, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Gilbert knew the push was coming."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Gilbert is writing it down.",
    "choices": [
     {
      "t": "Gilbert, I hear you — a grandson's tuition is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Gilbert is still here. Go on."
     },
     {
      "t": "It's a standard program, Gilbert — thousands in Johnstown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Gilbert has heard smooth before."
     },
     {
      "t": "Look, Gilbert, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Gilbert's retired judge ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Gilbert Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at model trains about this number.",
  "keywords": [
   "lottery",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "mixed"
 },
 {
  "key": "gen39",
  "label": "The Reporter One (Insurance)",
  "name": "Tilly Barnes",
  "age": 37,
  "vertical": "Insurance",
  "startTrust": 16,
  "startSusp": 34,
  "winTrust": 64,
  "payout": 590,
  "heatWin": 6,
  "heatReport": 16,
  "open": "mobile — Kevin from Keystone Insurance",
  "hint": "⚠ Reports numbers for fun. One bad line and you're on a list. Pitch angle: Insurance.",
  "beats": [
   {
    "v": "This is Tilly. If you're selling something, my florist salary says no.",
    "choices": [
     {
      "t": "That's smart of you to ask, Tilly. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Tilly is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Tilly. Everyone in Lancaster says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Tilly's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Tilly. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Tilly IS the whole room."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Tilly writes everything down.",
    "choices": [
     {
      "t": "Tilly, I hear you — the property tax letter is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Tilly is still here. Go on."
     },
     {
      "t": "It's a standard program, Tilly — thousands in Lancaster are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Tilly has heard smooth before."
     },
     {
      "t": "Look, Tilly, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Tilly's florist ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hold on. Why would Keystone Insurance call Tilly about that?",
    "choices": [
     {
      "t": "Take your time, Tilly. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Tilly of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Tilly, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Tilly is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Tilly, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Tilly's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at garden tomatoes.",
    "choices": [
     {
      "t": "Fair question, Tilly. I'm Kevin with Keystone Insurance, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Tilly like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Tilly, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Tilly. Word for word, almost."
     },
     {
      "t": "If you hang up, Tilly, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Tilly knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Tilly Barnes is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at garden tomatoes about this number.",
  "keywords": [
   "insurance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Barnes",
  "cat": "reporter"
 },
 {
  "key": "gen40",
  "label": "The Hilarious One (Medicare)",
  "name": "Harold Kowalski",
  "age": 50,
  "vertical": "Medicare",
  "startTrust": 30,
  "startSusp": 10,
  "winTrust": 55,
  "payout": 520,
  "heatWin": 6,
  "heatReport": 3,
  "open": "mobile — Kevin from Medicare Benefits",
  "hint": "Will laugh at anything — ride the jokes, close soft. Pitch angle: Medicare.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and a chipped blue mug by the sink is right next to me.",
    "choices": [
     {
      "t": "Harold, I hear you — the electric bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Harold is still here. Go on."
     },
     {
      "t": "It's a standard program, Harold — thousands in Connellsville are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Harold has heard smooth before."
     },
     {
      "t": "Look, Harold, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Harold's retired teacher ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with bingo night, exactly? Nothing? Continue. Harold's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Harold. I'm Kevin with Medicare Benefits, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Harold like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Harold, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Harold. Word for word, almost."
     },
     {
      "t": "If you hang up, Harold, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Harold knew the push was coming."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Harold is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Harold. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Harold is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Harold. Everyone in Connellsville says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Harold's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Harold. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Harold IS the whole room."
     }
    ]
   },
   {
    "v": "Alright, Harold is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Take your time, Harold. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Harold of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Harold, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Harold is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Harold, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Harold's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Harold Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at bingo night about this number.",
  "keywords": [
   "medicare",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "hilarious"
 },
 {
  "key": "gen41",
  "label": "The Sad One (Warranty)",
  "name": "Wanda Kowalski",
  "age": 63,
  "vertical": "Warranty",
  "startTrust": 22,
  "startSusp": 15,
  "winTrust": 50,
  "payout": 480,
  "heatWin": 6,
  "heatReport": 2,
  "open": "mobile — Kevin from AutoShield Warranty",
  "hint": "Lonely and low. Kindness opens every door — and you'll feel every one. Pitch angle: Warranty.",
  "beats": [
   {
    "v": "You caught Wanda between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "Fair question, Wanda. I'm Kevin with AutoShield Warranty, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Wanda like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Wanda, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Wanda. Word for word, almost."
     },
     {
      "t": "If you hang up, Wanda, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Wanda knew the push was coming."
     }
    ]
   },
   {
    "v": "Hold on. Why would AutoShield Warranty call Wanda about that?",
    "choices": [
     {
      "t": "Take your time, Wanda. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Wanda of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Wanda, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Wanda is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Wanda, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Wanda's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I don't know. the roof leak has Wanda stretched thin as it is.",
    "choices": [
     {
      "t": "Wanda, I hear you — the roof leak is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Wanda is still here. Go on."
     },
     {
      "t": "It's a standard program, Wanda — thousands in Altoona are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Wanda has heard smooth before."
     },
     {
      "t": "Look, Wanda, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Wanda's HVAC tech ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Wanda money before, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Wanda. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Wanda is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Wanda. Everyone in Altoona says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Wanda's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Wanda. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Wanda IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Wanda Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at yard sales about this number.",
  "keywords": [
   "warranty",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "sad"
 },
 {
  "key": "gen42",
  "label": "The Angry One (Tech Support)",
  "name": "Chester Kowalski",
  "age": 76,
  "vertical": "Tech Support",
  "startTrust": 8,
  "startSusp": 52,
  "winTrust": 60,
  "payout": 560,
  "heatWin": 6,
  "heatReport": 12,
  "open": "mobile — Kevin from IT Security",
  "hint": "Starts hot. Never argue, never rush. Confidence only. Pitch angle: Tech Support.",
  "beats": [
   {
    "v": "Hello? This is Chester Kowalski. If this is about his bad knee, I already cried about it once today.",
    "choices": [
     {
      "t": "Take your time, Chester. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Chester of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Chester, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Chester is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Chester, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Chester's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Chester is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Chester. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Chester is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Chester. Everyone in York says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Chester's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Chester. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Chester IS the whole room."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Chester can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Chester. I'm Kevin with IT Security, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Chester like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Chester, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Chester. Word for word, almost."
     },
     {
      "t": "If you hang up, Chester, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Chester knew the push was coming."
     }
    ]
   },
   {
    "v": "Fine. Walk Chester through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Chester, I hear you — his bad knee is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Chester is still here. Go on."
     },
     {
      "t": "It's a standard program, Chester — thousands in York are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Chester has heard smooth before."
     },
     {
      "t": "Look, Chester, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Chester's school bus driver ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Chester Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at old westerns about this number.",
  "keywords": [
   "tech",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "angry"
 },
 {
  "key": "gen43",
  "label": "The Cautious One (Tax)",
  "name": "Loretta Kowalski",
  "age": 89,
  "vertical": "Tax",
  "startTrust": 14,
  "startSusp": 38,
  "winTrust": 62,
  "payout": 610,
  "heatWin": 6,
  "heatReport": 7,
  "open": "mobile — Kevin from the Tax Relief Center",
  "hint": "Checks everything twice. Slow, documented, no pressure — ever. Pitch angle: Tax.",
  "beats": [
   {
    "v": "Yeah, Loretta here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "That's smart of you to ask, Loretta. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Loretta is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Loretta. Everyone in Indiana, PA says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Loretta's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Loretta. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Loretta IS the whole room."
     }
    ]
   },
   {
    "v": "I don't know. the furnace making that noise has Loretta stretched thin as it is.",
    "choices": [
     {
      "t": "Loretta, I hear you — the furnace making that noise is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Loretta is still here. Go on."
     },
     {
      "t": "It's a standard program, Loretta — thousands in Indiana, PA are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Loretta has heard smooth before."
     },
     {
      "t": "Look, Loretta, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Loretta's antique dealer ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Loretta writes everything down.",
    "choices": [
     {
      "t": "Take your time, Loretta. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Loretta of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Loretta, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Loretta is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Loretta, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Loretta's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Loretta. What do you actually need?",
    "choices": [
     {
      "t": "Fair question, Loretta. I'm Kevin with the Tax Relief Center, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Loretta like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Loretta, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Loretta. Word for word, almost."
     },
     {
      "t": "If you hang up, Loretta, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Loretta knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Loretta Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at crossword puzzles about this number.",
  "keywords": [
   "tax",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "cautious"
 },
 {
  "key": "gen44",
  "label": "The Curious One (Crypto)",
  "name": "Eugene Kowalski",
  "age": 46,
  "vertical": "Crypto",
  "startTrust": 26,
  "startSusp": 22,
  "winTrust": 58,
  "payout": 540,
  "heatWin": 6,
  "heatReport": 4,
  "open": "mobile — Kevin from CoinPath Investments",
  "hint": "Asks a hundred questions. Answer them all and they melt. Pitch angle: Crypto.",
  "beats": [
   {
    "v": "Hello…? Eugene speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Eugene, I hear you — his truck payment is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Eugene is still here. Go on."
     },
     {
      "t": "It's a standard program, Eugene — thousands in Erie are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Eugene has heard smooth before."
     },
     {
      "t": "Look, Eugene, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Eugene's bakery manager ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Eugene can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Eugene. I'm Kevin with CoinPath Investments, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Eugene like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Eugene, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Eugene. Word for word, almost."
     },
     {
      "t": "If you hang up, Eugene, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Eugene knew the push was coming."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with polka records, exactly? Nothing? Continue. Eugene's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Eugene. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Eugene is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Eugene. Everyone in Erie says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Eugene's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Eugene. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Eugene IS the whole room."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Eugene is writing it down.",
    "choices": [
     {
      "t": "Take your time, Eugene. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Eugene of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Eugene, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Eugene is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Eugene, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Eugene's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Eugene Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at polka records about this number.",
  "keywords": [
   "crypto",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "curious"
 },
 {
  "key": "gen45",
  "label": "The Smart One (Romance)",
  "name": "Marlene Kowalski",
  "age": 59,
  "vertical": "Romance",
  "startTrust": 12,
  "startSusp": 45,
  "winTrust": 68,
  "payout": 730,
  "heatWin": 6,
  "heatReport": 10,
  "open": "mobile — Kevin from the Companionship Line",
  "hint": "Sharp. Will catch sloppy lines. Precision or nothing. Pitch angle: Romance.",
  "beats": [
   {
    "v": "This is Marlene. If you're selling something, my retired cop salary says no.",
    "choices": [
     {
      "t": "Fair question, Marlene. I'm Kevin with the Companionship Line, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Marlene like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Marlene, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Marlene. Word for word, almost."
     },
     {
      "t": "If you hang up, Marlene, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Marlene knew the push was coming."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Marlene writes everything down.",
    "choices": [
     {
      "t": "Take your time, Marlene. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Marlene of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Marlene, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Marlene is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Marlene, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Marlene's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Companionship Line call Marlene about that?",
    "choices": [
     {
      "t": "Marlene, I hear you — the church fundraiser is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Marlene is still here. Go on."
     },
     {
      "t": "It's a standard program, Marlene — thousands in Scranton are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Marlene has heard smooth before."
     },
     {
      "t": "Look, Marlene, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Marlene's retired cop ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at church choir.",
    "choices": [
     {
      "t": "That's smart of you to ask, Marlene. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Marlene is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Marlene. Everyone in Scranton says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Marlene's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Marlene. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Marlene IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Marlene Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at church choir about this number.",
  "keywords": [
   "romance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "smart"
 },
 {
  "key": "gen46",
  "label": "The Mixed One (Lottery)",
  "name": "Otis Kowalski",
  "age": 72,
  "vertical": "Lottery",
  "startTrust": 20,
  "startSusp": 28,
  "winTrust": 60,
  "payout": 580,
  "heatWin": 6,
  "heatReport": 6,
  "open": "mobile — Kevin from the State Prize Office",
  "hint": "A little of everything. Read the room beat by beat. Pitch angle: Lottery.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and a cat asleep on the router is right next to me.",
    "choices": [
     {
      "t": "Take your time, Otis. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Otis of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Otis, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Otis is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Otis, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Otis's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with fishing at the Yough, exactly? Nothing? Continue. Otis's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Otis. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Otis is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Otis. Everyone in Butler says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Otis's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Otis. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Otis IS the whole room."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Otis is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Otis. I'm Kevin with the State Prize Office, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Otis like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Otis, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Otis. Word for word, almost."
     },
     {
      "t": "If you hang up, Otis, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Otis knew the push was coming."
     }
    ]
   },
   {
    "v": "Alright, Otis is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Otis, I hear you — her cat's vet bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Otis is still here. Go on."
     },
     {
      "t": "It's a standard program, Otis — thousands in Butler are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Otis has heard smooth before."
     },
     {
      "t": "Look, Otis, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Otis's crossing guard ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Otis Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at fishing at the Yough about this number.",
  "keywords": [
   "lottery",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "mixed"
 },
 {
  "key": "gen47",
  "label": "The Reporter One (Insurance)",
  "name": "Gladys Kowalski",
  "age": 85,
  "vertical": "Insurance",
  "startTrust": 16,
  "startSusp": 34,
  "winTrust": 64,
  "payout": 590,
  "heatWin": 6,
  "heatReport": 16,
  "open": "mobile — Kevin from Keystone Insurance",
  "hint": "⚠ Reports numbers for fun. One bad line and you're on a list. Pitch angle: Insurance.",
  "beats": [
   {
    "v": "You caught Gladys between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "That's smart of you to ask, Gladys. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Gladys is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Gladys. Everyone in Uniontown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Gladys's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Gladys. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Gladys IS the whole room."
     }
    ]
   },
   {
    "v": "Hold on. Why would Keystone Insurance call Gladys about that?",
    "choices": [
     {
      "t": "Gladys, I hear you — her blood pressure pills is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Gladys is still here. Go on."
     },
     {
      "t": "It's a standard program, Gladys — thousands in Uniontown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Gladys has heard smooth before."
     },
     {
      "t": "Look, Gladys, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Gladys's retired postman ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I don't know. her blood pressure pills has Gladys stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Gladys. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Gladys of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Gladys, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Gladys is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Gladys, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Gladys's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Gladys money before, you know.",
    "choices": [
     {
      "t": "Fair question, Gladys. I'm Kevin with Keystone Insurance, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Gladys like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Gladys, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Gladys. Word for word, almost."
     },
     {
      "t": "If you hang up, Gladys, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Gladys knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Gladys Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at feeding stray cats about this number.",
  "keywords": [
   "insurance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "reporter"
 },
 {
  "key": "gen48",
  "label": "The Hilarious One (Medicare)",
  "name": "Vernon Kowalski",
  "age": 42,
  "vertical": "Medicare",
  "startTrust": 30,
  "startSusp": 10,
  "winTrust": 55,
  "payout": 520,
  "heatWin": 6,
  "heatReport": 3,
  "open": "mobile — Kevin from Medicare Benefits",
  "hint": "Will laugh at anything — ride the jokes, close soft. Pitch angle: Medicare.",
  "beats": [
   {
    "v": "Hello? This is Vernon Kowalski. If this is about a grandson's tuition, I already cried about it once today.",
    "choices": [
     {
      "t": "Vernon, I hear you — a grandson's tuition is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Vernon is still here. Go on."
     },
     {
      "t": "It's a standard program, Vernon — thousands in Johnstown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Vernon has heard smooth before."
     },
     {
      "t": "Look, Vernon, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Vernon's diner owner ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Vernon is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Vernon. I'm Kevin with Medicare Benefits, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Vernon like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Vernon, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Vernon. Word for word, almost."
     },
     {
      "t": "If you hang up, Vernon, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Vernon knew the push was coming."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Vernon can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Vernon. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Vernon is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Vernon. Everyone in Johnstown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Vernon's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Vernon. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Vernon IS the whole room."
     }
    ]
   },
   {
    "v": "Fine. Walk Vernon through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Take your time, Vernon. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Vernon of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Vernon, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Vernon is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Vernon, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Vernon's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Vernon Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at model trains about this number.",
  "keywords": [
   "medicare",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "hilarious"
 },
 {
  "key": "gen49",
  "label": "The Sad One (Warranty)",
  "name": "Pearl Kowalski",
  "age": 55,
  "vertical": "Warranty",
  "startTrust": 22,
  "startSusp": 15,
  "winTrust": 50,
  "payout": 480,
  "heatWin": 6,
  "heatReport": 2,
  "open": "mobile — Kevin from AutoShield Warranty",
  "hint": "Lonely and low. Kindness opens every door — and you'll feel every one. Pitch angle: Warranty.",
  "beats": [
   {
    "v": "Yeah, Pearl here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "Fair question, Pearl. I'm Kevin with AutoShield Warranty, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Pearl like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Pearl, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Pearl. Word for word, almost."
     },
     {
      "t": "If you hang up, Pearl, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Pearl knew the push was coming."
     }
    ]
   },
   {
    "v": "I don't know. the property tax letter has Pearl stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Pearl. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Pearl of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Pearl, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Pearl is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Pearl, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Pearl's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Pearl writes everything down.",
    "choices": [
     {
      "t": "Pearl, I hear you — the property tax letter is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Pearl is still here. Go on."
     },
     {
      "t": "It's a standard program, Pearl — thousands in Lancaster are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Pearl has heard smooth before."
     },
     {
      "t": "Look, Pearl, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Pearl's ex-boxer ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Pearl. What do you actually need?",
    "choices": [
     {
      "t": "That's smart of you to ask, Pearl. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Pearl is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Pearl. Everyone in Lancaster says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Pearl's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Pearl. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Pearl IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Pearl Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at garden tomatoes about this number.",
  "keywords": [
   "warranty",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "sad"
 },
 {
  "key": "gen50",
  "label": "The Angry One (Tech Support)",
  "name": "Amos Kowalski",
  "age": 68,
  "vertical": "Tech Support",
  "startTrust": 8,
  "startSusp": 52,
  "winTrust": 60,
  "payout": 560,
  "heatWin": 6,
  "heatReport": 12,
  "open": "mobile — Kevin from IT Security",
  "hint": "Starts hot. Never argue, never rush. Confidence only. Pitch angle: Tech Support.",
  "beats": [
   {
    "v": "Hello…? Amos speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Take your time, Amos. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Amos of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Amos, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Amos is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Amos, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Amos's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Amos can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Amos. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Amos is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Amos. Everyone in Connellsville says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Amos's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Amos. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Amos IS the whole room."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with bingo night, exactly? Nothing? Continue. Amos's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Amos. I'm Kevin with IT Security, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Amos like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Amos, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Amos. Word for word, almost."
     },
     {
      "t": "If you hang up, Amos, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Amos knew the push was coming."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Amos is writing it down.",
    "choices": [
     {
      "t": "Amos, I hear you — the electric bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Amos is still here. Go on."
     },
     {
      "t": "It's a standard program, Amos — thousands in Connellsville are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Amos has heard smooth before."
     },
     {
      "t": "Look, Amos, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Amos's car salesman ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Amos Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at bingo night about this number.",
  "keywords": [
   "tech",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "angry"
 },
 {
  "key": "gen51",
  "label": "The Cautious One (Tax)",
  "name": "Doris Kowalski",
  "age": 81,
  "vertical": "Tax",
  "startTrust": 14,
  "startSusp": 38,
  "winTrust": 62,
  "payout": 610,
  "heatWin": 6,
  "heatReport": 7,
  "open": "mobile — Kevin from the Tax Relief Center",
  "hint": "Checks everything twice. Slow, documented, no pressure — ever. Pitch angle: Tax.",
  "beats": [
   {
    "v": "This is Doris. If you're selling something, my night-shift nurse salary says no.",
    "choices": [
     {
      "t": "That's smart of you to ask, Doris. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Doris is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Doris. Everyone in Altoona says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Doris's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Doris. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Doris IS the whole room."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Doris writes everything down.",
    "choices": [
     {
      "t": "Doris, I hear you — the roof leak is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Doris is still here. Go on."
     },
     {
      "t": "It's a standard program, Doris — thousands in Altoona are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Doris has heard smooth before."
     },
     {
      "t": "Look, Doris, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Doris's night-shift nurse ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Tax Relief Center call Doris about that?",
    "choices": [
     {
      "t": "Take your time, Doris. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Doris of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Doris, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Doris is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Doris, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Doris's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at yard sales.",
    "choices": [
     {
      "t": "Fair question, Doris. I'm Kevin with the Tax Relief Center, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Doris like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Doris, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Doris. Word for word, almost."
     },
     {
      "t": "If you hang up, Doris, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Doris knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Doris Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at yard sales about this number.",
  "keywords": [
   "tax",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "cautious"
 },
 {
  "key": "gen52",
  "label": "The Curious One (Crypto)",
  "name": "Silas Kowalski",
  "age": 38,
  "vertical": "Crypto",
  "startTrust": 26,
  "startSusp": 22,
  "winTrust": 58,
  "payout": 540,
  "heatWin": 6,
  "heatReport": 4,
  "open": "mobile — Kevin from CoinPath Investments",
  "hint": "Asks a hundred questions. Answer them all and they melt. Pitch angle: Crypto.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and a parrot that only swears in Polish is right next to me.",
    "choices": [
     {
      "t": "Silas, I hear you — his bad knee is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Silas is still here. Go on."
     },
     {
      "t": "It's a standard program, Silas — thousands in York are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Silas has heard smooth before."
     },
     {
      "t": "Look, Silas, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Silas's grandma of nine ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with old westerns, exactly? Nothing? Continue. Silas's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Silas. I'm Kevin with CoinPath Investments, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Silas like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Silas, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Silas. Word for word, almost."
     },
     {
      "t": "If you hang up, Silas, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Silas knew the push was coming."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Silas is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Silas. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Silas is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Silas. Everyone in York says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Silas's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Silas. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Silas IS the whole room."
     }
    ]
   },
   {
    "v": "Alright, Silas is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Take your time, Silas. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Silas of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Silas, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Silas is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Silas, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Silas's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Silas Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at old westerns about this number.",
  "keywords": [
   "crypto",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "curious"
 },
 {
  "key": "gen53",
  "label": "The Smart One (Romance)",
  "name": "Mabel Kowalski",
  "age": 51,
  "vertical": "Romance",
  "startTrust": 12,
  "startSusp": 45,
  "winTrust": 68,
  "payout": 730,
  "heatWin": 6,
  "heatReport": 10,
  "open": "mobile — Kevin from the Companionship Line",
  "hint": "Sharp. Will catch sloppy lines. Precision or nothing. Pitch angle: Romance.",
  "beats": [
   {
    "v": "You caught Mabel between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "Fair question, Mabel. I'm Kevin with the Companionship Line, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Mabel like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Mabel, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Mabel. Word for word, almost."
     },
     {
      "t": "If you hang up, Mabel, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Mabel knew the push was coming."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Companionship Line call Mabel about that?",
    "choices": [
     {
      "t": "Take your time, Mabel. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Mabel of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Mabel, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Mabel is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Mabel, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Mabel's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I don't know. the furnace making that noise has Mabel stretched thin as it is.",
    "choices": [
     {
      "t": "Mabel, I hear you — the furnace making that noise is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Mabel is still here. Go on."
     },
     {
      "t": "It's a standard program, Mabel — thousands in Indiana, PA are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Mabel has heard smooth before."
     },
     {
      "t": "Look, Mabel, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Mabel's librarian ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Mabel money before, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Mabel. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Mabel is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Mabel. Everyone in Indiana, PA says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Mabel's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Mabel. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Mabel IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Mabel Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at crossword puzzles about this number.",
  "keywords": [
   "romance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "smart"
 },
 {
  "key": "gen54",
  "label": "The Mixed One (Lottery)",
  "name": "Floyd Kowalski",
  "age": 64,
  "vertical": "Lottery",
  "startTrust": 20,
  "startSusp": 28,
  "winTrust": 60,
  "payout": 580,
  "heatWin": 6,
  "heatReport": 6,
  "open": "mobile — Kevin from the State Prize Office",
  "hint": "A little of everything. Read the room beat by beat. Pitch angle: Lottery.",
  "beats": [
   {
    "v": "Hello? This is Floyd Kowalski. If this is about his truck payment, I already cried about it once today.",
    "choices": [
     {
      "t": "Take your time, Floyd. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Floyd of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Floyd, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Floyd is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Floyd, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Floyd's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Floyd is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Floyd. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Floyd is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Floyd. Everyone in Erie says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Floyd's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Floyd. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Floyd IS the whole room."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Floyd can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Floyd. I'm Kevin with the State Prize Office, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Floyd like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Floyd, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Floyd. Word for word, almost."
     },
     {
      "t": "If you hang up, Floyd, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Floyd knew the push was coming."
     }
    ]
   },
   {
    "v": "Fine. Walk Floyd through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Floyd, I hear you — his truck payment is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Floyd is still here. Go on."
     },
     {
      "t": "It's a standard program, Floyd — thousands in Erie are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Floyd has heard smooth before."
     },
     {
      "t": "Look, Floyd, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Floyd's church organist ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Floyd Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at polka records about this number.",
  "keywords": [
   "lottery",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "mixed"
 },
 {
  "key": "gen55",
  "label": "The Reporter One (Insurance)",
  "name": "Ruthie Kowalski",
  "age": 77,
  "vertical": "Insurance",
  "startTrust": 16,
  "startSusp": 34,
  "winTrust": 64,
  "payout": 590,
  "heatWin": 6,
  "heatReport": 16,
  "open": "mobile — Kevin from Keystone Insurance",
  "hint": "⚠ Reports numbers for fun. One bad line and you're on a list. Pitch angle: Insurance.",
  "beats": [
   {
    "v": "Yeah, Ruthie here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "That's smart of you to ask, Ruthie. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Ruthie is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Ruthie. Everyone in Scranton says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Ruthie's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Ruthie. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Ruthie IS the whole room."
     }
    ]
   },
   {
    "v": "I don't know. the church fundraiser has Ruthie stretched thin as it is.",
    "choices": [
     {
      "t": "Ruthie, I hear you — the church fundraiser is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Ruthie is still here. Go on."
     },
     {
      "t": "It's a standard program, Ruthie — thousands in Scranton are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Ruthie has heard smooth before."
     },
     {
      "t": "Look, Ruthie, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Ruthie's bowling league captain ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Ruthie writes everything down.",
    "choices": [
     {
      "t": "Take your time, Ruthie. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Ruthie of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Ruthie, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Ruthie is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Ruthie, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Ruthie's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Ruthie. What do you actually need?",
    "choices": [
     {
      "t": "Fair question, Ruthie. I'm Kevin with Keystone Insurance, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Ruthie like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Ruthie, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Ruthie. Word for word, almost."
     },
     {
      "t": "If you hang up, Ruthie, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Ruthie knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Ruthie Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at church choir about this number.",
  "keywords": [
   "insurance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "reporter"
 },
 {
  "key": "gen56",
  "label": "The Hilarious One (Medicare)",
  "name": "Clyde Kowalski",
  "age": 34,
  "vertical": "Medicare",
  "startTrust": 30,
  "startSusp": 10,
  "winTrust": 55,
  "payout": 520,
  "heatWin": 6,
  "heatReport": 3,
  "open": "mobile — Kevin from Medicare Benefits",
  "hint": "Will laugh at anything — ride the jokes, close soft. Pitch angle: Medicare.",
  "beats": [
   {
    "v": "Hello…? Clyde speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Clyde, I hear you — her cat's vet bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Clyde is still here. Go on."
     },
     {
      "t": "It's a standard program, Clyde — thousands in Butler are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Clyde has heard smooth before."
     },
     {
      "t": "Look, Clyde, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Clyde's ex-marine ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Clyde can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Clyde. I'm Kevin with Medicare Benefits, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Clyde like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Clyde, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Clyde. Word for word, almost."
     },
     {
      "t": "If you hang up, Clyde, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Clyde knew the push was coming."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with fishing at the Yough, exactly? Nothing? Continue. Clyde's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Clyde. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Clyde is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Clyde. Everyone in Butler says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Clyde's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Clyde. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Clyde IS the whole room."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Clyde is writing it down.",
    "choices": [
     {
      "t": "Take your time, Clyde. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Clyde of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Clyde, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Clyde is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Clyde, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Clyde's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Clyde Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at fishing at the Yough about this number.",
  "keywords": [
   "medicare",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "hilarious"
 },
 {
  "key": "gen57",
  "label": "The Sad One (Warranty)",
  "name": "Opal Kowalski",
  "age": 47,
  "vertical": "Warranty",
  "startTrust": 22,
  "startSusp": 15,
  "winTrust": 50,
  "payout": 480,
  "heatWin": 6,
  "heatReport": 2,
  "open": "mobile — Kevin from AutoShield Warranty",
  "hint": "Lonely and low. Kindness opens every door — and you'll feel every one. Pitch angle: Warranty.",
  "beats": [
   {
    "v": "This is Opal. If you're selling something, my ex-trucker salary says no.",
    "choices": [
     {
      "t": "Fair question, Opal. I'm Kevin with AutoShield Warranty, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Opal like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Opal, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Opal. Word for word, almost."
     },
     {
      "t": "If you hang up, Opal, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Opal knew the push was coming."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Opal writes everything down.",
    "choices": [
     {
      "t": "Take your time, Opal. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Opal of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Opal, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Opal is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Opal, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Opal's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hold on. Why would AutoShield Warranty call Opal about that?",
    "choices": [
     {
      "t": "Opal, I hear you — her blood pressure pills is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Opal is still here. Go on."
     },
     {
      "t": "It's a standard program, Opal — thousands in Uniontown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Opal has heard smooth before."
     },
     {
      "t": "Look, Opal, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Opal's ex-trucker ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at feeding stray cats.",
    "choices": [
     {
      "t": "That's smart of you to ask, Opal. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Opal is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Opal. Everyone in Uniontown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Opal's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Opal. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Opal IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Opal Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at feeding stray cats about this number.",
  "keywords": [
   "warranty",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "sad"
 },
 {
  "key": "gen58",
  "label": "The Angry One (Tech Support)",
  "name": "Hank Kowalski",
  "age": 60,
  "vertical": "Tech Support",
  "startTrust": 8,
  "startSusp": 52,
  "winTrust": 60,
  "payout": 560,
  "heatWin": 6,
  "heatReport": 12,
  "open": "mobile — Kevin from IT Security",
  "hint": "Starts hot. Never argue, never rush. Confidence only. Pitch angle: Tech Support.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and a landline with a 20-foot cord is right next to me.",
    "choices": [
     {
      "t": "Take your time, Hank. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Hank of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Hank, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Hank is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Hank, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Hank's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with model trains, exactly? Nothing? Continue. Hank's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Hank. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Hank is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Hank. Everyone in Johnstown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Hank's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Hank. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Hank IS the whole room."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Hank is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Hank. I'm Kevin with IT Security, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Hank like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Hank, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Hank. Word for word, almost."
     },
     {
      "t": "If you hang up, Hank, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Hank knew the push was coming."
     }
    ]
   },
   {
    "v": "Alright, Hank is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Hank, I hear you — a grandson's tuition is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Hank is still here. Go on."
     },
     {
      "t": "It's a standard program, Hank — thousands in Johnstown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Hank has heard smooth before."
     },
     {
      "t": "Look, Hank, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Hank's retired judge ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Hank Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at model trains about this number.",
  "keywords": [
   "tech",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "angry"
 },
 {
  "key": "gen59",
  "label": "The Cautious One (Tax)",
  "name": "Velma Kowalski",
  "age": 73,
  "vertical": "Tax",
  "startTrust": 14,
  "startSusp": 38,
  "winTrust": 62,
  "payout": 610,
  "heatWin": 6,
  "heatReport": 7,
  "open": "mobile — Kevin from the Tax Relief Center",
  "hint": "Checks everything twice. Slow, documented, no pressure — ever. Pitch angle: Tax.",
  "beats": [
   {
    "v": "You caught Velma between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "That's smart of you to ask, Velma. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Velma is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Velma. Everyone in Lancaster says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Velma's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Velma. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Velma IS the whole room."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Tax Relief Center call Velma about that?",
    "choices": [
     {
      "t": "Velma, I hear you — the property tax letter is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Velma is still here. Go on."
     },
     {
      "t": "It's a standard program, Velma — thousands in Lancaster are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Velma has heard smooth before."
     },
     {
      "t": "Look, Velma, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Velma's florist ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I don't know. the property tax letter has Velma stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Velma. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Velma of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Velma, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Velma is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Velma, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Velma's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Velma money before, you know.",
    "choices": [
     {
      "t": "Fair question, Velma. I'm Kevin with the Tax Relief Center, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Velma like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Velma, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Velma. Word for word, almost."
     },
     {
      "t": "If you hang up, Velma, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Velma knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Velma Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at garden tomatoes about this number.",
  "keywords": [
   "tax",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "cautious"
 },
 {
  "key": "gen60",
  "label": "The Curious One (Crypto)",
  "name": "Irving Kowalski",
  "age": 86,
  "vertical": "Crypto",
  "startTrust": 26,
  "startSusp": 22,
  "winTrust": 58,
  "payout": 540,
  "heatWin": 6,
  "heatReport": 4,
  "open": "mobile — Kevin from CoinPath Investments",
  "hint": "Asks a hundred questions. Answer them all and they melt. Pitch angle: Crypto.",
  "beats": [
   {
    "v": "Hello? This is Irving Kowalski. If this is about the electric bill, I already cried about it once today.",
    "choices": [
     {
      "t": "Irving, I hear you — the electric bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Irving is still here. Go on."
     },
     {
      "t": "It's a standard program, Irving — thousands in Connellsville are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Irving has heard smooth before."
     },
     {
      "t": "Look, Irving, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Irving's retired teacher ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Irving is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Irving. I'm Kevin with CoinPath Investments, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Irving like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Irving, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Irving. Word for word, almost."
     },
     {
      "t": "If you hang up, Irving, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Irving knew the push was coming."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Irving can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Irving. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Irving is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Irving. Everyone in Connellsville says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Irving's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Irving. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Irving IS the whole room."
     }
    ]
   },
   {
    "v": "Fine. Walk Irving through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Take your time, Irving. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Irving of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Irving, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Irving is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Irving, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Irving's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Irving Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at bingo night about this number.",
  "keywords": [
   "crypto",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "curious"
 },
 {
  "key": "gen61",
  "label": "The Smart One (Romance)",
  "name": "Nettie Kowalski",
  "age": 43,
  "vertical": "Romance",
  "startTrust": 12,
  "startSusp": 45,
  "winTrust": 68,
  "payout": 730,
  "heatWin": 6,
  "heatReport": 10,
  "open": "mobile — Kevin from the Companionship Line",
  "hint": "Sharp. Will catch sloppy lines. Precision or nothing. Pitch angle: Romance.",
  "beats": [
   {
    "v": "Yeah, Nettie here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "Fair question, Nettie. I'm Kevin with the Companionship Line, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Nettie like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Nettie, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Nettie. Word for word, almost."
     },
     {
      "t": "If you hang up, Nettie, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Nettie knew the push was coming."
     }
    ]
   },
   {
    "v": "I don't know. the roof leak has Nettie stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Nettie. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Nettie of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Nettie, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Nettie is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Nettie, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Nettie's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Nettie writes everything down.",
    "choices": [
     {
      "t": "Nettie, I hear you — the roof leak is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Nettie is still here. Go on."
     },
     {
      "t": "It's a standard program, Nettie — thousands in Altoona are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Nettie has heard smooth before."
     },
     {
      "t": "Look, Nettie, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Nettie's HVAC tech ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Nettie. What do you actually need?",
    "choices": [
     {
      "t": "That's smart of you to ask, Nettie. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Nettie is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Nettie. Everyone in Altoona says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Nettie's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Nettie. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Nettie IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Nettie Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at yard sales about this number.",
  "keywords": [
   "romance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "smart"
 },
 {
  "key": "gen62",
  "label": "The Mixed One (Lottery)",
  "name": "Doyle Kowalski",
  "age": 56,
  "vertical": "Lottery",
  "startTrust": 20,
  "startSusp": 28,
  "winTrust": 60,
  "payout": 580,
  "heatWin": 6,
  "heatReport": 6,
  "open": "mobile — Kevin from the State Prize Office",
  "hint": "A little of everything. Read the room beat by beat. Pitch angle: Lottery.",
  "beats": [
   {
    "v": "Hello…? Doyle speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Take your time, Doyle. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Doyle of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Doyle, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Doyle is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Doyle, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Doyle's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Doyle can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Doyle. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Doyle is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Doyle. Everyone in York says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Doyle's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Doyle. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Doyle IS the whole room."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with old westerns, exactly? Nothing? Continue. Doyle's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Doyle. I'm Kevin with the State Prize Office, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Doyle like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Doyle, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Doyle. Word for word, almost."
     },
     {
      "t": "If you hang up, Doyle, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Doyle knew the push was coming."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Doyle is writing it down.",
    "choices": [
     {
      "t": "Doyle, I hear you — his bad knee is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Doyle is still here. Go on."
     },
     {
      "t": "It's a standard program, Doyle — thousands in York are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Doyle has heard smooth before."
     },
     {
      "t": "Look, Doyle, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Doyle's school bus driver ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Doyle Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at old westerns about this number.",
  "keywords": [
   "lottery",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "mixed"
 },
 {
  "key": "gen63",
  "label": "The Reporter One (Insurance)",
  "name": "Alma Kowalski",
  "age": 69,
  "vertical": "Insurance",
  "startTrust": 16,
  "startSusp": 34,
  "winTrust": 64,
  "payout": 590,
  "heatWin": 6,
  "heatReport": 16,
  "open": "mobile — Kevin from Keystone Insurance",
  "hint": "⚠ Reports numbers for fun. One bad line and you're on a list. Pitch angle: Insurance.",
  "beats": [
   {
    "v": "This is Alma. If you're selling something, my antique dealer salary says no.",
    "choices": [
     {
      "t": "That's smart of you to ask, Alma. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Alma is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Alma. Everyone in Indiana, PA says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Alma's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Alma. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Alma IS the whole room."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Alma writes everything down.",
    "choices": [
     {
      "t": "Alma, I hear you — the furnace making that noise is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Alma is still here. Go on."
     },
     {
      "t": "It's a standard program, Alma — thousands in Indiana, PA are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Alma has heard smooth before."
     },
     {
      "t": "Look, Alma, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Alma's antique dealer ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hold on. Why would Keystone Insurance call Alma about that?",
    "choices": [
     {
      "t": "Take your time, Alma. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Alma of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Alma, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Alma is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Alma, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Alma's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at crossword puzzles.",
    "choices": [
     {
      "t": "Fair question, Alma. I'm Kevin with Keystone Insurance, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Alma like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Alma, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Alma. Word for word, almost."
     },
     {
      "t": "If you hang up, Alma, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Alma knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Alma Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at crossword puzzles about this number.",
  "keywords": [
   "insurance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "reporter"
 },
 {
  "key": "gen64",
  "label": "The Hilarious One (Medicare)",
  "name": "Rufus Kowalski",
  "age": 82,
  "vertical": "Medicare",
  "startTrust": 30,
  "startSusp": 10,
  "winTrust": 55,
  "payout": 520,
  "heatWin": 6,
  "heatReport": 3,
  "open": "mobile — Kevin from Medicare Benefits",
  "hint": "Will laugh at anything — ride the jokes, close soft. Pitch angle: Medicare.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and an oxygen tank named 'Buddy' is right next to me.",
    "choices": [
     {
      "t": "Rufus, I hear you — his truck payment is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Rufus is still here. Go on."
     },
     {
      "t": "It's a standard program, Rufus — thousands in Erie are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Rufus has heard smooth before."
     },
     {
      "t": "Look, Rufus, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Rufus's bakery manager ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with polka records, exactly? Nothing? Continue. Rufus's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Rufus. I'm Kevin with Medicare Benefits, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Rufus like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Rufus, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Rufus. Word for word, almost."
     },
     {
      "t": "If you hang up, Rufus, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Rufus knew the push was coming."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Rufus is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Rufus. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Rufus is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Rufus. Everyone in Erie says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Rufus's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Rufus. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Rufus IS the whole room."
     }
    ]
   },
   {
    "v": "Alright, Rufus is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Take your time, Rufus. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Rufus of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Rufus, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Rufus is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Rufus, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Rufus's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Rufus Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at polka records about this number.",
  "keywords": [
   "medicare",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "hilarious"
 },
 {
  "key": "gen65",
  "label": "The Sad One (Warranty)",
  "name": "Blanche Kowalski",
  "age": 39,
  "vertical": "Warranty",
  "startTrust": 22,
  "startSusp": 15,
  "winTrust": 50,
  "payout": 480,
  "heatWin": 6,
  "heatReport": 2,
  "open": "mobile — Kevin from AutoShield Warranty",
  "hint": "Lonely and low. Kindness opens every door — and you'll feel every one. Pitch angle: Warranty.",
  "beats": [
   {
    "v": "You caught Blanche between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "Fair question, Blanche. I'm Kevin with AutoShield Warranty, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Blanche like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Blanche, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Blanche. Word for word, almost."
     },
     {
      "t": "If you hang up, Blanche, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Blanche knew the push was coming."
     }
    ]
   },
   {
    "v": "Hold on. Why would AutoShield Warranty call Blanche about that?",
    "choices": [
     {
      "t": "Take your time, Blanche. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Blanche of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Blanche, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Blanche is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Blanche, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Blanche's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I don't know. the church fundraiser has Blanche stretched thin as it is.",
    "choices": [
     {
      "t": "Blanche, I hear you — the church fundraiser is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Blanche is still here. Go on."
     },
     {
      "t": "It's a standard program, Blanche — thousands in Scranton are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Blanche has heard smooth before."
     },
     {
      "t": "Look, Blanche, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Blanche's retired cop ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Blanche money before, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Blanche. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Blanche is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Blanche. Everyone in Scranton says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Blanche's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Blanche. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Blanche IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Blanche Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at church choir about this number.",
  "keywords": [
   "warranty",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "sad"
 },
 {
  "key": "gen66",
  "label": "The Angry One (Tech Support)",
  "name": "Elmer Kowalski",
  "age": 52,
  "vertical": "Tech Support",
  "startTrust": 8,
  "startSusp": 52,
  "winTrust": 60,
  "payout": 560,
  "heatWin": 6,
  "heatReport": 12,
  "open": "mobile — Kevin from IT Security",
  "hint": "Starts hot. Never argue, never rush. Confidence only. Pitch angle: Tech Support.",
  "beats": [
   {
    "v": "Hello? This is Elmer Kowalski. If this is about her cat's vet bill, I already cried about it once today.",
    "choices": [
     {
      "t": "Take your time, Elmer. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Elmer of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Elmer, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Elmer is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Elmer, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Elmer's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Elmer is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Elmer. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Elmer is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Elmer. Everyone in Butler says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Elmer's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Elmer. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Elmer IS the whole room."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Elmer can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Elmer. I'm Kevin with IT Security, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Elmer like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Elmer, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Elmer. Word for word, almost."
     },
     {
      "t": "If you hang up, Elmer, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Elmer knew the push was coming."
     }
    ]
   },
   {
    "v": "Fine. Walk Elmer through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Elmer, I hear you — her cat's vet bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Elmer is still here. Go on."
     },
     {
      "t": "It's a standard program, Elmer — thousands in Butler are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Elmer has heard smooth before."
     },
     {
      "t": "Look, Elmer, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Elmer's crossing guard ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Elmer Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at fishing at the Yough about this number.",
  "keywords": [
   "tech",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "angry"
 },
 {
  "key": "gen67",
  "label": "The Cautious One (Tax)",
  "name": "Francine Kowalski",
  "age": 65,
  "vertical": "Tax",
  "startTrust": 14,
  "startSusp": 38,
  "winTrust": 62,
  "payout": 610,
  "heatWin": 6,
  "heatReport": 7,
  "open": "mobile — Kevin from the Tax Relief Center",
  "hint": "Checks everything twice. Slow, documented, no pressure — ever. Pitch angle: Tax.",
  "beats": [
   {
    "v": "Yeah, Francine here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "That's smart of you to ask, Francine. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Francine is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Francine. Everyone in Uniontown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Francine's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Francine. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Francine IS the whole room."
     }
    ]
   },
   {
    "v": "I don't know. her blood pressure pills has Francine stretched thin as it is.",
    "choices": [
     {
      "t": "Francine, I hear you — her blood pressure pills is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Francine is still here. Go on."
     },
     {
      "t": "It's a standard program, Francine — thousands in Uniontown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Francine has heard smooth before."
     },
     {
      "t": "Look, Francine, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Francine's retired postman ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Francine writes everything down.",
    "choices": [
     {
      "t": "Take your time, Francine. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Francine of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Francine, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Francine is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Francine, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Francine's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Francine. What do you actually need?",
    "choices": [
     {
      "t": "Fair question, Francine. I'm Kevin with the Tax Relief Center, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Francine like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Francine, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Francine. Word for word, almost."
     },
     {
      "t": "If you hang up, Francine, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Francine knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Francine Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at feeding stray cats about this number.",
  "keywords": [
   "tax",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "cautious"
 },
 {
  "key": "gen68",
  "label": "The Curious One (Crypto)",
  "name": "Lester Kowalski",
  "age": 78,
  "vertical": "Crypto",
  "startTrust": 26,
  "startSusp": 22,
  "winTrust": 58,
  "payout": 540,
  "heatWin": 6,
  "heatReport": 4,
  "open": "mobile — Kevin from CoinPath Investments",
  "hint": "Asks a hundred questions. Answer them all and they melt. Pitch angle: Crypto.",
  "beats": [
   {
    "v": "Hello…? Lester speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Lester, I hear you — a grandson's tuition is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Lester is still here. Go on."
     },
     {
      "t": "It's a standard program, Lester — thousands in Johnstown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Lester has heard smooth before."
     },
     {
      "t": "Look, Lester, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Lester's diner owner ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Lester can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Lester. I'm Kevin with CoinPath Investments, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Lester like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Lester, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Lester. Word for word, almost."
     },
     {
      "t": "If you hang up, Lester, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Lester knew the push was coming."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with model trains, exactly? Nothing? Continue. Lester's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Lester. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Lester is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Lester. Everyone in Johnstown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Lester's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Lester. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Lester IS the whole room."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Lester is writing it down.",
    "choices": [
     {
      "t": "Take your time, Lester. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Lester of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Lester, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Lester is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Lester, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Lester's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Lester Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at model trains about this number.",
  "keywords": [
   "crypto",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "curious"
 },
 {
  "key": "gen69",
  "label": "The Smart One (Romance)",
  "name": "Goldie Kowalski",
  "age": 35,
  "vertical": "Romance",
  "startTrust": 12,
  "startSusp": 45,
  "winTrust": 68,
  "payout": 730,
  "heatWin": 6,
  "heatReport": 10,
  "open": "mobile — Kevin from the Companionship Line",
  "hint": "Sharp. Will catch sloppy lines. Precision or nothing. Pitch angle: Romance.",
  "beats": [
   {
    "v": "This is Goldie. If you're selling something, my ex-boxer salary says no.",
    "choices": [
     {
      "t": "Fair question, Goldie. I'm Kevin with the Companionship Line, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Goldie like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Goldie, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Goldie. Word for word, almost."
     },
     {
      "t": "If you hang up, Goldie, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Goldie knew the push was coming."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Goldie writes everything down.",
    "choices": [
     {
      "t": "Take your time, Goldie. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Goldie of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Goldie, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Goldie is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Goldie, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Goldie's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Companionship Line call Goldie about that?",
    "choices": [
     {
      "t": "Goldie, I hear you — the property tax letter is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Goldie is still here. Go on."
     },
     {
      "t": "It's a standard program, Goldie — thousands in Lancaster are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Goldie has heard smooth before."
     },
     {
      "t": "Look, Goldie, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Goldie's ex-boxer ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at garden tomatoes.",
    "choices": [
     {
      "t": "That's smart of you to ask, Goldie. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Goldie is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Goldie. Everyone in Lancaster says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Goldie's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Goldie. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Goldie IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Goldie Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at garden tomatoes about this number.",
  "keywords": [
   "romance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "smart"
 },
 {
  "key": "gen70",
  "label": "The Mixed One (Lottery)",
  "name": "Warren Kowalski",
  "age": 48,
  "vertical": "Lottery",
  "startTrust": 20,
  "startSusp": 28,
  "winTrust": 60,
  "payout": 580,
  "heatWin": 6,
  "heatReport": 6,
  "open": "mobile — Kevin from the State Prize Office",
  "hint": "A little of everything. Read the room beat by beat. Pitch angle: Lottery.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and a chipped blue mug by the sink is right next to me.",
    "choices": [
     {
      "t": "Take your time, Warren. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Warren of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Warren, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Warren is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Warren, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Warren's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with bingo night, exactly? Nothing? Continue. Warren's rule: everything connects.",
    "choices": [
     {
      "t": "That's smart of you to ask, Warren. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Warren is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Warren. Everyone in Connellsville says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Warren's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Warren. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Warren IS the whole room."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Warren is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Warren. I'm Kevin with the State Prize Office, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Warren like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Warren, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Warren. Word for word, almost."
     },
     {
      "t": "If you hang up, Warren, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Warren knew the push was coming."
     }
    ]
   },
   {
    "v": "Alright, Warren is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Warren, I hear you — the electric bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Warren is still here. Go on."
     },
     {
      "t": "It's a standard program, Warren — thousands in Connellsville are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Warren has heard smooth before."
     },
     {
      "t": "Look, Warren, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Warren's car salesman ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Warren Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at bingo night about this number.",
  "keywords": [
   "lottery",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "mixed"
 },
 {
  "key": "gen71",
  "label": "The Reporter One (Insurance)",
  "name": "Hattie Kowalski",
  "age": 61,
  "vertical": "Insurance",
  "startTrust": 16,
  "startSusp": 34,
  "winTrust": 64,
  "payout": 590,
  "heatWin": 6,
  "heatReport": 16,
  "open": "mobile — Kevin from Keystone Insurance",
  "hint": "⚠ Reports numbers for fun. One bad line and you're on a list. Pitch angle: Insurance.",
  "beats": [
   {
    "v": "You caught Hattie between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "That's smart of you to ask, Hattie. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Hattie is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Hattie. Everyone in Altoona says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Hattie's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Hattie. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Hattie IS the whole room."
     }
    ]
   },
   {
    "v": "Hold on. Why would Keystone Insurance call Hattie about that?",
    "choices": [
     {
      "t": "Hattie, I hear you — the roof leak is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Hattie is still here. Go on."
     },
     {
      "t": "It's a standard program, Hattie — thousands in Altoona are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Hattie has heard smooth before."
     },
     {
      "t": "Look, Hattie, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Hattie's night-shift nurse ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "I don't know. the roof leak has Hattie stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Hattie. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Hattie of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Hattie, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Hattie is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Hattie, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Hattie's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Hattie money before, you know.",
    "choices": [
     {
      "t": "Fair question, Hattie. I'm Kevin with Keystone Insurance, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Hattie like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Hattie, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Hattie. Word for word, almost."
     },
     {
      "t": "If you hang up, Hattie, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Hattie knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Hattie Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at yard sales about this number.",
  "keywords": [
   "insurance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "reporter"
 },
 {
  "key": "gen72",
  "label": "The Hilarious One (Medicare)",
  "name": "Emmett Kowalski",
  "age": 74,
  "vertical": "Medicare",
  "startTrust": 30,
  "startSusp": 10,
  "winTrust": 55,
  "payout": 520,
  "heatWin": 6,
  "heatReport": 3,
  "open": "mobile — Kevin from Medicare Benefits",
  "hint": "Will laugh at anything — ride the jokes, close soft. Pitch angle: Medicare.",
  "beats": [
   {
    "v": "Hello? This is Emmett Kowalski. If this is about his bad knee, I already cried about it once today.",
    "choices": [
     {
      "t": "Emmett, I hear you — his bad knee is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Emmett is still here. Go on."
     },
     {
      "t": "It's a standard program, Emmett — thousands in York are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Emmett has heard smooth before."
     },
     {
      "t": "Look, Emmett, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Emmett's grandma of nine ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Emmett is still listening though. Go on.",
    "choices": [
     {
      "t": "Fair question, Emmett. I'm Kevin with Medicare Benefits, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Emmett like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Emmett, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Emmett. Word for word, almost."
     },
     {
      "t": "If you hang up, Emmett, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Emmett knew the push was coming."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Emmett can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Emmett. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Emmett is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Emmett. Everyone in York says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Emmett's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Emmett. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Emmett IS the whole room."
     }
    ]
   },
   {
    "v": "Fine. Walk Emmett through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Take your time, Emmett. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Emmett of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Emmett, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Emmett is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Emmett, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Emmett's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Emmett Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at old westerns about this number.",
  "keywords": [
   "medicare",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "hilarious"
 },
 {
  "key": "gen73",
  "label": "The Sad One (Warranty)",
  "name": "Lorraine Kowalski",
  "age": 87,
  "vertical": "Warranty",
  "startTrust": 22,
  "startSusp": 15,
  "winTrust": 50,
  "payout": 480,
  "heatWin": 6,
  "heatReport": 2,
  "open": "mobile — Kevin from AutoShield Warranty",
  "hint": "Lonely and low. Kindness opens every door — and you'll feel every one. Pitch angle: Warranty.",
  "beats": [
   {
    "v": "Yeah, Lorraine here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "Fair question, Lorraine. I'm Kevin with AutoShield Warranty, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Lorraine like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Lorraine, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Lorraine. Word for word, almost."
     },
     {
      "t": "If you hang up, Lorraine, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Lorraine knew the push was coming."
     }
    ]
   },
   {
    "v": "I don't know. the furnace making that noise has Lorraine stretched thin as it is.",
    "choices": [
     {
      "t": "Take your time, Lorraine. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Lorraine of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Lorraine, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Lorraine is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Lorraine, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Lorraine's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Lorraine writes everything down.",
    "choices": [
     {
      "t": "Lorraine, I hear you — the furnace making that noise is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Lorraine is still here. Go on."
     },
     {
      "t": "It's a standard program, Lorraine — thousands in Indiana, PA are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Lorraine has heard smooth before."
     },
     {
      "t": "Look, Lorraine, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Lorraine's librarian ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Lorraine. What do you actually need?",
    "choices": [
     {
      "t": "That's smart of you to ask, Lorraine. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Lorraine is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Lorraine. Everyone in Indiana, PA says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Lorraine's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Lorraine. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Lorraine IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Lorraine Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at crossword puzzles about this number.",
  "keywords": [
   "warranty",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "sad"
 },
 {
  "key": "gen74",
  "label": "The Angry One (Tech Support)",
  "name": "Casper Kowalski",
  "age": 44,
  "vertical": "Tech Support",
  "startTrust": 8,
  "startSusp": 52,
  "winTrust": 60,
  "payout": 560,
  "heatWin": 6,
  "heatReport": 12,
  "open": "mobile — Kevin from IT Security",
  "hint": "Starts hot. Never argue, never rush. Confidence only. Pitch angle: Tech Support.",
  "beats": [
   {
    "v": "Hello…? Casper speaking. I was just feeding the cats. Who is this?",
    "choices": [
     {
      "t": "Take your time, Casper. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Casper of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Casper, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Casper is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Casper, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Casper's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Casper can tell, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Casper. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Casper is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Casper. Everyone in Erie says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Casper's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Casper. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Casper IS the whole room."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with polka records, exactly? Nothing? Continue. Casper's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Casper. I'm Kevin with IT Security, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Casper like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Casper, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Casper. Word for word, almost."
     },
     {
      "t": "If you hang up, Casper, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Casper knew the push was coming."
     }
    ]
   },
   {
    "v": "Okay… okay. What happens next, exactly? Word for word. Casper is writing it down.",
    "choices": [
     {
      "t": "Casper, I hear you — his truck payment is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Casper is still here. Go on."
     },
     {
      "t": "It's a standard program, Casper — thousands in Erie are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Casper has heard smooth before."
     },
     {
      "t": "Look, Casper, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Casper's church organist ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Casper Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at polka records about this number.",
  "keywords": [
   "tech",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "angry"
 },
 {
  "key": "gen75",
  "label": "The Cautious One (Tax)",
  "name": "Ida Kowalski",
  "age": 57,
  "vertical": "Tax",
  "startTrust": 14,
  "startSusp": 38,
  "winTrust": 62,
  "payout": 610,
  "heatWin": 6,
  "heatReport": 7,
  "open": "mobile — Kevin from the Tax Relief Center",
  "hint": "Checks everything twice. Slow, documented, no pressure — ever. Pitch angle: Tax.",
  "beats": [
   {
    "v": "This is Ida. If you're selling something, my bowling league captain salary says no.",
    "choices": [
     {
      "t": "That's smart of you to ask, Ida. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Ida is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Ida. Everyone in Scranton says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Ida's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Ida. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Ida IS the whole room."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Ida writes everything down.",
    "choices": [
     {
      "t": "Ida, I hear you — the church fundraiser is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Ida is still here. Go on."
     },
     {
      "t": "It's a standard program, Ida — thousands in Scranton are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Ida has heard smooth before."
     },
     {
      "t": "Look, Ida, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Ida's bowling league captain ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Tax Relief Center call Ida about that?",
    "choices": [
     {
      "t": "Take your time, Ida. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Ida of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Ida, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Ida is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Ida, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Ida's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I'm going to trust you a little. Don't make it a story I tell at church choir.",
    "choices": [
     {
      "t": "Fair question, Ida. I'm Kevin with the Tax Relief Center, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Ida like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Ida, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Ida. Word for word, almost."
     },
     {
      "t": "If you hang up, Ida, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Ida knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Ida Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at church choir about this number.",
  "keywords": [
   "tax",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "cautious"
 },
 {
  "key": "gen76",
  "label": "The Curious One (Crypto)",
  "name": "Norman Kowalski",
  "age": 70,
  "vertical": "Crypto",
  "startTrust": 26,
  "startSusp": 22,
  "winTrust": 58,
  "payout": 540,
  "heatWin": 6,
  "heatReport": 4,
  "open": "mobile — Kevin from CoinPath Investments",
  "hint": "Asks a hundred questions. Answer them all and they melt. Pitch angle: Crypto.",
  "beats": [
   {
    "v": "Hello? Speak up, the TV's loud and a cat asleep on the router is right next to me.",
    "choices": [
     {
      "t": "Norman, I hear you — her cat's vet bill is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Norman is still here. Go on."
     },
     {
      "t": "It's a standard program, Norman — thousands in Butler are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Norman has heard smooth before."
     },
     {
      "t": "Look, Norman, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Norman's ex-marine ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Hmph. And what does this have to do with fishing at the Yough, exactly? Nothing? Continue. Norman's rule: everything connects.",
    "choices": [
     {
      "t": "Fair question, Norman. I'm Kevin with CoinPath Investments, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Norman like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Norman, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Norman. Word for word, almost."
     },
     {
      "t": "If you hang up, Norman, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Norman knew the push was coming."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Norman is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Norman. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Norman is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Norman. Everyone in Butler says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Norman's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Norman. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Norman IS the whole room."
     }
    ]
   },
   {
    "v": "Alright, Norman is listening. But one wrong word and I hang up, you hear me?",
    "choices": [
     {
      "t": "Take your time, Norman. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Norman of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Norman, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Norman is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Norman, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Norman's gut just filed a complaint."
     }
    ]
   }
  ],
  "winLine": "Alright, Norman Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at fishing at the Yough about this number.",
  "keywords": [
   "crypto",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "curious"
 },
 {
  "key": "gen77",
  "label": "The Smart One (Romance)",
  "name": "Selma Kowalski",
  "age": 83,
  "vertical": "Romance",
  "startTrust": 12,
  "startSusp": 45,
  "winTrust": 68,
  "payout": 730,
  "heatWin": 6,
  "heatReport": 10,
  "open": "mobile — Kevin from the Companionship Line",
  "hint": "Sharp. Will catch sloppy lines. Precision or nothing. Pitch angle: Romance.",
  "beats": [
   {
    "v": "You caught Selma between bingo and a nap. This better be important.",
    "choices": [
     {
      "t": "Fair question, Selma. I'm Kevin with the Companionship Line, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Selma like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Selma, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Selma. Word for word, almost."
     },
     {
      "t": "If you hang up, Selma, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Selma knew the push was coming."
     }
    ]
   },
   {
    "v": "Hold on. Why would the Companionship Line call Selma about that?",
    "choices": [
     {
      "t": "Take your time, Selma. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Selma of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Selma, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Selma is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Selma, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Selma's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "I don't know. her blood pressure pills has Selma stretched thin as it is.",
    "choices": [
     {
      "t": "Selma, I hear you — her blood pressure pills is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Selma is still here. Go on."
     },
     {
      "t": "It's a standard program, Selma — thousands in Uniontown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Selma has heard smooth before."
     },
     {
      "t": "Look, Selma, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Selma's ex-trucker ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "You've got a kind voice. Kind voices cost Selma money before, you know.",
    "choices": [
     {
      "t": "That's smart of you to ask, Selma. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Selma is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Selma. Everyone in Uniontown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Selma's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Selma. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Selma IS the whole room."
     }
    ]
   }
  ],
  "winLine": "Alright, Selma Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at feeding stray cats about this number.",
  "keywords": [
   "romance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "smart"
 },
 {
  "key": "gen78",
  "label": "The Mixed One (Lottery)",
  "name": "Gilbert Kowalski",
  "age": 40,
  "vertical": "Lottery",
  "startTrust": 20,
  "startSusp": 28,
  "winTrust": 60,
  "payout": 580,
  "heatWin": 6,
  "heatReport": 6,
  "open": "mobile — Kevin from the State Prize Office",
  "hint": "A little of everything. Read the room beat by beat. Pitch angle: Lottery.",
  "beats": [
   {
    "v": "Hello? This is Gilbert Kowalski. If this is about a grandson's tuition, I already cried about it once today.",
    "choices": [
     {
      "t": "Take your time, Gilbert. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Gilbert of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Gilbert, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Gilbert is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Gilbert, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Gilbert's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "My neighbor got a call like this. Hers ended… weird. Gilbert is still listening though. Go on.",
    "choices": [
     {
      "t": "That's smart of you to ask, Gilbert. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Gilbert is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Gilbert. Everyone in Johnstown says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Gilbert's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Gilbert. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Gilbert IS the whole room."
     }
    ]
   },
   {
    "v": "You sound young. How long you been doing this job, honestly? Gilbert can tell, you know.",
    "choices": [
     {
      "t": "Fair question, Gilbert. I'm Kevin with the State Prize Office, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Gilbert like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Gilbert, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Gilbert. Word for word, almost."
     },
     {
      "t": "If you hang up, Gilbert, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Gilbert knew the push was coming."
     }
    ]
   },
   {
    "v": "Fine. Walk Gilbert through it. Slowly. Like I'm five. A smart five.",
    "choices": [
     {
      "t": "Gilbert, I hear you — a grandson's tuition is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Gilbert is still here. Go on."
     },
     {
      "t": "It's a standard program, Gilbert — thousands in Johnstown are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Gilbert has heard smooth before."
     },
     {
      "t": "Look, Gilbert, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Gilbert's retired judge ears do NOT like that tone."
     }
    ]
   }
  ],
  "winLine": "Alright, Gilbert Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at model trains about this number.",
  "keywords": [
   "lottery",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "mixed"
 },
 {
  "key": "gen79",
  "label": "The Reporter One (Insurance)",
  "name": "Tilly Kowalski",
  "age": 53,
  "vertical": "Insurance",
  "startTrust": 16,
  "startSusp": 34,
  "winTrust": 64,
  "payout": 590,
  "heatWin": 6,
  "heatReport": 16,
  "open": "mobile — Kevin from Keystone Insurance",
  "hint": "⚠ Reports numbers for fun. One bad line and you're on a list. Pitch angle: Insurance.",
  "beats": [
   {
    "v": "Yeah, Tilly here. Make it good, I'm missing my show.",
    "choices": [
     {
      "t": "That's smart of you to ask, Tilly. Most people don't. Here's the honest version…",
      "tr": 16,
      "su": -2,
      "r": "Okay, Tilly is listening now. Really listening."
     },
     {
      "t": "I get the hesitation, Tilly. Everyone in Lancaster says that at first.",
      "tr": 7,
      "su": 5,
      "r": "Go on. But Tilly's pen is out and the patience is measured."
     },
     {
      "t": "Everyone qualifies except people who waste my time, Tilly. Which are you?",
      "tr": -5,
      "su": 17,
      "r": "You just lost the room, sweetheart. Tilly IS the whole room."
     }
    ]
   },
   {
    "v": "I don't know. the property tax letter has Tilly stretched thin as it is.",
    "choices": [
     {
      "t": "Tilly, I hear you — the property tax letter is exactly why this exists. No rush, we go at your speed.",
      "tr": 16,
      "su": -2,
      "r": "…Alright. That actually sounded like a human being. Tilly is still here. Go on."
     },
     {
      "t": "It's a standard program, Tilly — thousands in Lancaster are already on it.",
      "tr": 7,
      "su": 5,
      "r": "Maybe. Maybe not. Tilly has heard smooth before."
     },
     {
      "t": "Look, Tilly, I don't have all day. Yes or no, right now.",
      "tr": -5,
      "su": 17,
      "r": "Excuse me?? Tilly's florist ears do NOT like that tone."
     }
    ]
   },
   {
    "v": "Wait — say that again, slower. Tilly writes everything down.",
    "choices": [
     {
      "t": "Take your time, Tilly. I'd rather you be sure than sorry — check anything I say.",
      "tr": 16,
      "su": -2,
      "r": "You remind Tilly of a favorite student. Fine. Continue."
     },
     {
      "t": "Think of it like a tune-up, Tilly, not a replacement. Small change, big coverage.",
      "tr": 7,
      "su": 5,
      "r": "Tilly is writing this down. If it's a lie, it's a documented lie."
     },
     {
      "t": "Just give me the card number, Tilly, and stop asking questions.",
      "tr": -5,
      "su": 17,
      "r": "Nope. Nope nope. Tilly's gut just filed a complaint."
     }
    ]
   },
   {
    "v": "Last chance to be straight with Tilly. What do you actually need?",
    "choices": [
     {
      "t": "Fair question, Tilly. I'm Kevin with Keystone Insurance, and I'll explain every step before we take it.",
      "tr": 16,
      "su": -2,
      "r": "Huh. Nobody explained it to Tilly like that before. Keep talking."
     },
     {
      "t": "I can mail paperwork too, Tilly, but the phone part has to happen today.",
      "tr": 7,
      "su": 5,
      "r": "That's what the last caller told Tilly. Word for word, almost."
     },
     {
      "t": "If you hang up, Tilly, you lose the benefit forever. Your call.",
      "tr": -5,
      "su": 17,
      "r": "And there it is. The push. Tilly knew the push was coming."
     }
    ]
   }
  ],
  "winLine": "Alright, Tilly Kowalski is in. Do your thing — and if this is real, you're a good one. If it's not… well. I know your voice now.",
  "loseLine": "No. No, I don't think so. Goodbye — and I'm telling everyone at garden tomatoes about this number.",
  "keywords": [
   "insurance",
   "card",
   "account",
   "help",
   "benefit",
   "coverage",
   "program",
   "verify"
  ],
  "family": "Kowalski",
  "cat": "reporter"
 },
 {
  "key": "silas",
  "label": "The Fellow Scammer",
  "name": "Silas Crowe",
  "age": 44,
  "vertical": "Crypto",
  "startTrust": 35,
  "startSusp": 10,
  "winTrust": 999,
  "payout": 0,
  "heatWin": 0,
  "heatReport": 0,
  "open": "mobile — a 'wrong number' that isn't",
  "hint": "Polite. Patient. Asks YOU questions. Something is off — find it before he finds your account.",
  "beats": [
   {
    "v": "Oh! Sorry — I was calling about MY account. Wait… you sound like you work in… benefits? Funny coincidence.",
    "choices": [
     {
      "t": "No coincidence talk. Who is this, really?",
      "tr": 0,
      "su": 0,
      "r": "Ha! Sharp. Name's Silas. I do… let's say 'phone work' too. Small world, huh?"
     },
     {
      "t": "Yeah, Medicare Benefits. You need help with yours?",
      "tr": 0,
      "su": 0,
      "r": "Maybe I do. Maybe I do. You sound trustworthy. Tell me — how do YOU verify someone, usually?",
      "trap": true
     },
     {
      "t": "Wrong number, buddy. Happens all day.",
      "tr": 0,
      "su": 0,
      "r": "Sure, sure. Hey, before you go — your voice, it's good. Professional. You train for that?"
     }
    ]
   },
   {
    "v": "Between us professionals — what's your setup like? Office? Working from home? Your boss strict about the… deposits?",
    "choices": [
     {
      "t": "I don't discuss my work setup with strangers, Silas.",
      "tr": 0,
      "su": 0,
      "r": "Smart. Real smart. Okay. Respect. …You ever get a weird charge on your OWN account though? Asking for a friend."
     },
     {
      "t": "Small office. Deposits go through the manager, why?",
      "tr": 0,
      "su": 0,
      "r": "Just curious how the money moves. Curiosity is my whole personality. So — the manager holds it, or YOUR bank?",
      "trap": true
     },
     {
      "t": "Why are you asking me questions on MY line?",
      "tr": 0,
      "su": 0,
      "r": "Because you're interesting! Most people bore me in ten seconds. You're at minute two."
     }
    ]
   },
   {
    "v": "Tell you what — I got a 'refund' owed to me from your company. $40. Just send it to my wallet and we're square. Easy, right?",
    "choices": [
     {
      "t": "There's no refund, Silas. I checked nothing and I owe you nothing. I know this dance.",
      "tr": 0,
      "su": 0,
      "r": "…Ha. HA. Okay. You saw the stage AND the strings. Nobody sees the strings."
     },
     {
      "t": "$40? Sure, what's your wallet info — wait, I need yours first to send it.",
      "tr": 0,
      "su": 0,
      "r": "Generous! And to receive it, your system will just need my confirmation code when it texts YOU. Read it to me when it comes, yeah?",
      "trap": true
     },
     {
      "t": "Let me pull up your account — what's your full name and date of birth?",
      "tr": 0,
      "su": 0,
      "r": "Silas Crowe, and flattered. But see — now YOU'RE doing it to ME. Beautiful. We could be friends."
     }
    ]
   },
   {
    "v": "Last thing, friend to friend. That code that just texted your phone? Read it out and I'll confirm we're square. Thirty seconds.",
    "choices": [
     {
      "t": "[Call him out] No code came, Silas — because I never sent one. You're running a refund scam on a scammer. Bold.",
      "tr": 0,
      "su": 0,
      "r": "",
      "fx": "silasCaught"
     },
     {
      "t": "[Read the 'code'] Uh… 4-8-2… wait, why does it say 'never share this code'?",
      "tr": 0,
      "su": 0,
      "r": "",
      "fx": "silasSteal"
     },
     {
      "t": "[Play along, then flip it] Sure — right after you read me YOURS. You got one too, didn't you? Check your phone, 'friend.'",
      "tr": 0,
      "su": 0,
      "r": "",
      "fx": "silasCaught"
     }
    ]
   }
  ]
 },
 {
  "key": "silas2",
  "label": "The Rematch — Silas Crowe",
  "name": "Silas Crowe",
  "age": 44,
  "vertical": "Crypto",
  "startTrust": 20,
  "startSusp": 30,
  "winTrust": 999,
  "payout": 0,
  "heatWin": 0,
  "heatReport": 0,
  "open": "INCOMING — a number you almost recognize",
  "hint": "The rematch. He remembers everything — including what he took from you.",
  "beats": [
   {
    "v": "Well well. The one who got away. Or — did I get away? Memory's funny. How's the account, friend?",
    "choices": [
     {
      "t": "Silas. I know exactly what you took. This call ends with me whole.",
      "tr": 0,
      "su": 0,
      "r": "Confidence! Love it. Prove it. I move money in circles even I can't follow."
     },
     {
      "t": "I don't know what you're talking about.",
      "tr": 0,
      "su": 0,
      "r": "Playing dumb? With ME? That's my cologne you're wearing."
     }
    ]
   },
   {
    "v": "Tell you what — double or nothing. One question each. You first. Ask me anything true.",
    "choices": [
     {
      "t": "Where's the money right now, Silas? Exact wallet. Exact amount.",
      "tr": 0,
      "su": 0,
      "r": "…You ask like a cop and a closer at once. Fine. It's in the rainy-day wallet. All of it. Plus my own stack. Happy?"
     },
     {
      "t": "Why me? Out of everyone?",
      "tr": 0,
      "su": 0,
      "r": "Because you were GOOD. Scamming a bad scammer is just recycling. You? You were art."
     }
    ]
   },
   {
    "v": "My turn to offer: walk away now and I keep half. Push me, and maybe you get nothing but a dial tone.",
    "choices": [
     {
      "t": "[Take it all back] Push you? Silas, I AM the push. Transfer everything — mine plus yours — or your voice goes to every detective in the state. I recorded Tuesday.",
      "tr": 0,
      "su": 0,
      "r": "",
      "fx": "silasReclaim"
     },
     {
      "t": "[Take the deal] …Half. Fine. Half is better than chasing a ghost.",
      "tr": 0,
      "su": 0,
      "r": "",
      "fx": "silasHalf"
     }
    ]
   }
  ]
 },
 {
  "key": "sting",
  "label": "The Too-Eager Mark (???)",
  "name": "Mark Delaney",
  "age": 52,
  "vertical": "Tax",
  "startTrust": 40,
  "startSusp": 5,
  "winTrust": 999,
  "payout": 0,
  "heatWin": 0,
  "heatReport": 0,
  "open": "mobile — a number that answered on the FIRST ring",
  "hint": "Answered on the first ring. Agrees a little too fast. Something is coached about this one.",
  "beats": [
   {
    "v": "Oh thank GOD you called. I've been WAITING for a call like this. Whatever you're selling — benefits, cards, all of it — I'm in. Where do I start?",
    "choices": [
     {
      "t": "Slow down. Nobody's that happy to hear from a call center. Who is this, really?",
      "tr": 0,
      "su": 0,
      "r": "Me? Just a guy who hates missing out. So — the program. Big operation, yours? Lots of you over there?",
      "tell": true
     },
     {
      "t": "Great energy! First I'll need your full name, card, and Social to lock your benefits in.",
      "tr": 10,
      "su": 0,
      "r": "Anything you need! And hey — just curious — how many people do you run this for? Like, a whole floor? A company?",
      "feed": true
     },
     {
      "t": "…You answered on the first ring and you're already sold. That's not how marks work. [End it clean]",
      "tr": 0,
      "su": 0,
      "r": "",
      "fx": "stingSpot"
     }
    ]
   },
   {
    "v": "Between us — I won't tell — how does the money part work on YOUR end? You keep it, or does it go up the chain? Asking for a friend who's… interested in the business.",
    "choices": [
     {
      "t": "I don't discuss my operation on an open line. Ever. [Hang up clean]",
      "tr": 0,
      "su": 0,
      "r": "",
      "fx": "stingSpot"
     },
     {
      "t": "Honestly? It flows up. Sal takes his cut, the lists come from a guy, the money moves offshore when it gets hot. Standard empire stuff.",
      "tr": 6,
      "su": 0,
      "r": "",
      "fx": "stingPitched"
     },
     {
      "t": "I'm just an employee reading a script, sir. Benefits questions only.",
      "tr": 0,
      "su": 4,
      "r": "A script, sure. A script for WHICH company again? Say the name slow for me.",
      "tell": true
     }
    ]
   },
   {
    "v": "Last thing — say your full name and the company name one more time, nice and clear, for my records? My hearing's bad.",
    "choices": [
     {
      "t": "For your RECORDS. On a benefits call. …Yeah. We're done here. [Hang up]",
      "tr": 0,
      "su": 0,
      "r": "",
      "fx": "stingSpot"
     },
     {
      "t": "Sure — say it back to me after: this is the Medicare Benefits enrollment line, we process payments same-day, volume discounts for—",
      "tr": 8,
      "su": 0,
      "r": "",
      "fx": "stingPitched"
     },
     {
      "t": "Nice try. Tell Agent Reyes the wire sounds great, though. [Hang up]",
      "tr": 0,
      "su": 0,
      "r": "",
      "fx": "stingSpot"
     }
    ]
   }
  ],
  "loseLine": "Huh. Okay. Well — thanks for your time. We'll be in touch.",
  "sting": true
 },
 {
  "key": "taxmark",
  "label": "The Refund Chaser (Tax vertical)",
  "name": "Darnell Pruitt",
  "age": 47,
  "vertical": "Tax",
  "startTrust": 28,
  "startSusp": 18,
  "winTrust": 60,
  "payout": 920,
  "heatWin": 7,
  "heatReport": 8,
  "open": "mobile — Kevin from the Tax Relief Center",
  "hint": "Tax vertical exclusive. Owes nothing and knows it. Verification theater wins; greed loses.",
  "beats": [
   {
    "v": "Please tell me you're the refund people. The letter said I OWE and I do NOT owe, I frame houses, I don't do… whatever this is.",
    "choices": [
     {
      "t": "You're exactly who I'm looking for — that letter goes out wrong to thousands. I fix these all day.",
      "tr": 14,
      "su": 0,
      "r": "Wrong to thousands?? Okay. Okay, that tracks, actually. Fix mine."
     },
     {
      "t": "You owe, sir, but I can make it smaller if we move now.",
      "tr": 2,
      "su": 14,
      "r": "Move now? The letter said I have 90 days. Don't rush a man holding a nail gun."
     },
     {
      "t": "Refund, penalty, whatever — same desk. Card first, questions later.",
      "tr": -4,
      "su": 18,
      "r": "Card FIRST? Buddy, I work with my hands. I know a grab when I feel one."
     }
    ]
   },
   {
    "v": "My accountant — well, my cousin who does taxes at the kitchen table — says never pay over the phone.",
    "choices": [
     {
      "t": "Your cousin's right about strangers. Check the case number on your letter against mine — they should match.",
      "tr": 13,
      "su": -4,
      "r": "…They match. Huh. Okay, cousin doesn't know everything."
     },
     {
      "t": "This isn't paying a bill, it's filing the correction — the refund side of the desk.",
      "tr": 11,
      "su": 2,
      "r": "The refund side. There's sides. Fine, keep going."
     },
     {
      "t": "Cousins aren't accountants, sir.",
      "tr": -2,
      "su": 12,
      "r": "And phone men aren't the IRS, are they? …Are you?"
     }
    ]
   },
   {
    "v": "Alright. What do you need to make the letter go away?",
    "choices": [
     {
      "t": "The account the refund should land in — that's the one we verify. Read it slow, I'll confirm every digit back.",
      "tr": 14,
      "su": 2,
      "r": "Slow it is. And you read it back. Nobody reads anything back anymore."
     },
     {
      "t": "Social, card, and the PIN, all of it, quick.",
      "tr": -6,
      "su": 22,
      "r": "The PIN too?? No. No no. That's the whole wallet in one breath."
     },
     {
      "t": "Just confirm the filing details and I'll flag the correction today.",
      "tr": 10,
      "su": 0,
      "r": "Flag it. Flag it twice. I want that letter DEAD."
     }
    ]
   }
  ],
  "winLine": "There. Done. If that letter's a mistake, you're a saint. If it's not… I know the sound of your voice, friend.",
  "loseLine": "Nah. I'm calling the number on the letter itself. The REAL one. Bye."
 },
 {
  "key": "romantic",
  "label": "The Lonely Romantic (Romance vertical)",
  "name": "Wendy Solace",
  "age": 52,
  "vertical": "Romance",
  "startTrust": 35,
  "startSusp": 12,
  "winTrust": 62,
  "payout": 1150,
  "heatWin": 6,
  "heatReport": 5,
  "open": "mobile — a dating-line 'match specialist'",
  "hint": "Romance vertical exclusive. Lonely, twice-burned. Slow and sincere wins; the fee-talk kills it.",
  "beats": [
   {
    "v": "…Hi. Sorry, I get nervous. They said a 'match specialist' would call. Is that really a job?",
    "choices": [
     {
      "t": "It's really a job, and you're my favorite kind of call — someone who actually wants to find their person.",
      "tr": 15,
      "su": -2,
      "r": "…Okay, that's the nicest opening anyone's had with me in months."
     },
     {
      "t": "It is, and your profile scored in our top match bracket. There's a fee to unlock it.",
      "tr": 4,
      "su": 12,
      "r": "A fee already? We just met. Even for love, that's fast."
     },
     {
      "t": "Specialist, yes. Let's get your payment method verified so matches can start.",
      "tr": -4,
      "su": 16,
      "r": "Payment before a single hello from a single human? …Wow."
     }
    ]
   },
   {
    "v": "I've been catfished before. Twice. My sister says my heart has no lock on the door.",
    "choices": [
     {
      "t": "Then we go slow, and you check everything I say. Your sister sounds like she loves you.",
      "tr": 14,
      "su": -4,
      "r": "She does. …Slow is good. Slow is the first true thing anyone here has said."
     },
     {
      "t": "That's why our verification exists — nobody here can be fake. It's the whole point of the fee.",
      "tr": 9,
      "su": 4,
      "r": "Verification. Okay. That word helps, a little."
     },
     {
      "t": "Twice? Maybe the problem is the picker, not the fish.",
      "tr": -8,
      "su": 20,
      "r": "…Did you just insult me professionally? On the love line?"
     }
    ]
   },
   {
    "v": "If I do this… when would I actually talk to someone? A real someone?",
    "choices": [
     {
      "t": "Tonight, if we finish verification. She's — well. I shouldn't say. She asked about you twice.",
      "tr": 13,
      "su": 4,
      "r": "She asked about ME? …Twice? Okay. Okay okay. What do you need?"
     },
     {
      "t": "Matches unlock in 24 hours, standard. The fee just confirms you're serious.",
      "tr": 8,
      "su": 6,
      "r": "Serious. I've been serious for three years. Fine. Fine."
     },
     {
      "t": "Depends how fast you pay, honestly.",
      "tr": -4,
      "su": 14,
      "r": "Honestly?? That word is doing a lot of unpaid work in that sentence."
     }
    ]
   }
  ],
  "winLine": "Tonight, then. …If she's real, you're an angel. If she's not — you're the best actor my money ever met.",
  "loseLine": "My sister was right. The door needs a lock. Goodbye."
 },
 {
  "key": "cryptobro",
  "label": "The Moon Chaser (Crypto vertical)",
  "name": "Chad 'Moonbag' Reilly",
  "age": 29,
  "vertical": "Crypto",
  "startTrust": 30,
  "startSusp": 20,
  "winTrust": 58,
  "payout": 1450,
  "heatWin": 8,
  "heatReport": 7,
  "open": "mobile — Kevin from CoinPath Investments",
  "hint": "Crypto vertical exclusive. Fast, fluent, verifies everything. Speak the language or die.",
  "beats": [
   {
    "v": "Yo. If this is about the presale, I'm already allocated. If it's a NEW one — talk fast, I move faster.",
    "choices": [
     {
      "t": "New one. Private round, closes tonight, and your wallet profile flagged as eligible. That's the whole pitch.",
      "tr": 13,
      "su": 0,
      "r": "Flagged as eligible. Finally, an algorithm with taste. Numbers?"
     },
     {
      "t": "Sir, this is a guaranteed-return opportunity with limited—",
      "tr": -4,
      "su": 16,
      "r": "'Guaranteed.' Delete my number from your little list, grandpa."
     },
     {
      "t": "I'm calling from CoinPath about your account security, actually — someone tried to move your stack.",
      "tr": 8,
      "su": 8,
      "r": "MY stack?? Whoa whoa. Okay. Now I'm listening with both ears."
     }
    ]
   },
   {
    "v": "Send the contract address first. I verify everything on-chain. Everything.",
    "choices": [
     {
      "t": "Verify away — that's why this round is private. Public rounds don't survive your kind of scrutiny.",
      "tr": 12,
      "su": -4,
      "r": "Flattery and transparency. Dangerous combo. Keep going."
     },
     {
      "t": "The address releases after the allocation call. Standard for private rounds.",
      "tr": 5,
      "su": 8,
      "r": "Standard for RUGS too. Hmm. Keep talking, carefully."
     },
     {
      "t": "On-chain, off-chain — the window's the window, man.",
      "tr": -2,
      "su": 14,
      "r": "You just said a whole lot of nothing in my native language."
     }
    ]
   },
   {
    "v": "Alright, I'm in for a test amount. How do we settle — and don't say gift cards, I'll hang up laughing.",
    "choices": [
     {
      "t": "Wallet to wallet, test amount first, you watch it land before the real allocation. Your rules.",
      "tr": 14,
      "su": 0,
      "r": "MY rules. Test first. …Okay, CoinPath. You pass. Sending."
     },
     {
      "t": "Full allocation now — test amounts lose the tier pricing.",
      "tr": 0,
      "su": 15,
      "r": "Tier pricing. The two scariest words in crypto. Nah."
     },
     {
      "t": "Wire it to the desk account and we credit your position.",
      "tr": 4,
      "su": 10,
      "r": "A WIRE? In this economy of ours? Bold. Old-fashioned. Suspicious combo."
     }
    ]
   }
  ],
  "winLine": "Test sent. If this moons, I'm naming the boat after you. If it rugs… I know people who find people, Kevin.",
  "loseLine": "And that's a rug-shaped conversation. Blocking this number on every chain I own."
 },
 {
  "key": "whale",
  "label": "The Wire Whale (Wire Fraud vertical)",
  "name": "Gerald Voss (no relation)",
  "age": 58,
  "vertical": "Wire Fraud",
  "startTrust": 18,
  "startSusp": 35,
  "winTrust": 64,
  "payout": 2300,
  "heatWin": 12,
  "heatReport": 12,
  "open": "mobile — 'escrow verification' for a business account",
  "hint": "Wire vertical exclusive. $2,300 behind an escrow story. Precision or silence.",
  "beats": [
   {
    "v": "This is the owner. My office manager said 'escrow verification.' I close on Friday. Speak like my time costs money, because it does.",
    "choices": [
     {
      "t": "Ninety seconds, then. The closing wire is flagged for a mismatch — I clear mismatches. Your manager has the file.",
      "tr": 13,
      "su": -2,
      "r": "A mismatch. On MY wire. …Ninety seconds. Go."
     },
     {
      "t": "Sir, this is urgent regarding your business accounts and a potential—",
      "tr": -4,
      "su": 14,
      "r": "'Potential.' I eat potential for breakfast. Specifics or goodbye."
     },
     {
      "t": "We need to verify the full account and routing before Friday or the deal dies.",
      "tr": 4,
      "su": 10,
      "r": "The deal dies?? Dramatic. My lawyer does drama. I do numbers."
     }
    ]
   },
   {
    "v": "My bank already verified everything Tuesday. Why does a second outfit need the same numbers?",
    "choices": [
     {
      "t": "Because Tuesday's verification is what FLAGGED it — one digit in the routing string. I read you the digit, you tell me if it's yours.",
      "tr": 13,
      "su": -4,
      "r": "One digit. …That is exactly the kind of small true thing that ruins Fridays. Which digit?"
     },
     {
      "t": "Escrow and banking are separate rails, sir. Both need the same verification.",
      "tr": 7,
      "su": 6,
      "r": "Separate rails. Fine. Bureaucracy is just weather. Continue."
     },
     {
      "t": "If the bank did it right, you wouldn't be talking to me.",
      "tr": -2,
      "su": 13,
      "r": "Careful. That bank has my name on a plaque."
     }
    ]
   },
   {
    "v": "Friday is a hard close. If this flag isn't cleared, I lose the building AND the deposit. So — precisely — what do you need?",
    "choices": [
     {
      "t": "Read me the routing string from the wire confirmation — I'll match it against the flag and clear it live, on this call.",
      "tr": 14,
      "su": 2,
      "r": "Live. On the call. …Fine. Reading it. And God help you if this is a game."
     },
     {
      "t": "Full account, routing, and the wire PIN your bank issued.",
      "tr": -4,
      "su": 18,
      "r": "The PIN too. All three keys to the kingdom in one ask. No."
     },
     {
      "t": "Just authorize the re-verification fee and the desk handles the rest.",
      "tr": 2,
      "su": 12,
      "r": "A FEE. On my own closing. The audacity is almost impressive."
     }
    ]
   }
  ],
  "winLine": "Cleared, you say. Then Friday happens. If Friday doesn't happen, this number gets a call from a man who bills by the hour and hates losing.",
  "loseLine": "I'm calling my bank's actual fraud desk. If you're real, they'll know your name. They won't."
 },
 {
  "key": "corp_gate",
  "label": "Corporate — The Gatekeeper",
  "name": "The Gatekeeper",
  "age": 40,
  "vertical": "Corporate",
  "startTrust": 22,
  "startSusp": 30,
  "winTrust": 58,
  "payout": 0,
  "heatWin": 4,
  "heatReport": 9,
  "open": "corporate line — you are three transfers from anyone who matters",
  "hint": "CORPORATE STAGE 1 of 3 — the Gatekeeper. Bureaucracy is the love language. Small, true, boring wins.",
  "beats": [
   {
    "v": "Thank you for calling. This line is recorded for quality and compliance. State your business, briefly.",
    "choices": [
     {
      "t": "Vendor verification audit — routine, quarterly, and I'm trying to keep it off your director's desk. Help me do that.",
      "tr": 14,
      "su": -2,
      "r": "…Off the director's desk would be appreciated. What do you need, exactly?"
     },
     {
      "t": "I'm with the benefits carrier, there's an urgent discrepancy on the executive plan—",
      "tr": 4,
      "su": 12,
      "r": "We have a carrier portal for that. This is not it. Who gave you this number?"
     },
     {
      "t": "Just patch me through to the top floor, it's important.",
      "tr": -6,
      "su": 18,
      "r": "Everyone says that. It's my whole job that they don't get through. Try again."
     }
    ]
   },
   {
    "v": "We get four 'audit' calls a month. Three are salesmen. One was a reporter. Which are you?",
    "choices": [
     {
      "t": "The boring kind. Audits end with a checkbox, not a headline — check my reference code against the vendor file.",
      "tr": 13,
      "su": -4,
      "r": "…The code matches the file's format. Hm. Keep talking."
     },
     {
      "t": "If I were a reporter I'd ask better questions.",
      "tr": 8,
      "su": 2,
      "r": "Ha. True. Reporters ask about the parking scandal. Continue."
     },
     {
      "t": "Does it matter? The discrepancy compounds daily.",
      "tr": 0,
      "su": 13,
      "r": "It matters to the person whose name is on the transfer log. Mine."
     }
    ]
   },
   {
    "v": "Alright. I can route you ONE level up — if you can tell me what this audit is actually about. One sentence.",
    "choices": [
     {
      "t": "A duplicate vendor payment flagged for recovery — small money, big paperwork, and I close it quietly.",
      "tr": 14,
      "su": 0,
      "r": "Quietly. …Routing you now. If this blows back, I never met you."
     },
     {
      "t": "Executive compensation irregularities, but keep that between us.",
      "tr": 2,
      "su": 15,
      "r": "Between us?? On a recorded line? Absolutely not."
     },
     {
      "t": "It's about the money you people owe us, frankly.",
      "tr": -4,
      "su": 14,
      "r": "'You people.' Click-worthy. Almost."
     }
    ]
   }
  ],
  "winLine": "Routing you up. God help you — the next voice has a law degree and a mood.",
  "loseLine": "I'm flagging this number in the vendor system. Have a compliant day."
 },
 {
  "key": "corp_insider",
  "label": "Corporate — The Insider",
  "name": "The Insider",
  "age": 45,
  "vertical": "Corporate",
  "startTrust": 26,
  "startSusp": 34,
  "winTrust": 62,
  "payout": 0,
  "heatWin": 5,
  "heatReport": 11,
  "open": "corporate line — a department head who has seen three audits survive nothing",
  "hint": "CORPORATE STAGE 2 of 3 — the Insider. Executives respect signatures, incentives and brevity. Greed reads as fraud.",
  "beats": [
   {
    "v": "I have eleven minutes and a board deck due. My assistant says you're an auditor. Auditors get nine minutes. Go.",
    "choices": [
     {
      "t": "Nine is plenty. One duplicate payment, one recovery, and your department's name stays spelled right in the report.",
      "tr": 14,
      "su": -2,
      "r": "Spelled right. You'd be amazed how rare that incentive is. Continue."
     },
     {
      "t": "This concerns a seven-figure exposure your team created.",
      "tr": 4,
      "su": 13,
      "r": "MY team? Careful. Exposure is a word with lawyers inside it."
     },
     {
      "t": "I need the vendor master file and payment approvals to proceed.",
      "tr": -2,
      "su": 16,
      "r": "You need my whole filing cabinet in minute one? Bold. No."
     }
    ]
   },
   {
    "v": "If this recovery goes sideways, whose name is on it? Answer carefully — it's a test with a budget attached.",
    "choices": [
     {
      "t": "Mine. That's the point of an outside auditor — the signature that isn't yours.",
      "tr": 13,
      "su": -4,
      "r": "…The first honest answer I've gotten this quarter. What do you need from me?"
     },
     {
      "t": "Compliance owns recovery outcomes, standard practice.",
      "tr": 7,
      "su": 4,
      "r": "Standard practice. Fine. Bureaucratically survivable. Go on."
     },
     {
      "t": "Yours, technically. I'm just the messenger.",
      "tr": -6,
      "su": 17,
      "r": "A messenger with a target on my back. Charming. No."
     }
    ]
   },
   {
    "v": "Last gate: to release the recovery, I need the decision-maker to bless it. Give me one reason they'd take your call.",
    "choices": [
     {
      "t": "Because the recovery closes THIS quarter and makes their number — I do their bragging for them in the summary.",
      "tr": 14,
      "su": 0,
      "r": "You speak fluent executive. …I'll set the call. Don't waste it."
     },
     {
      "t": "Because refusing an audit is itself a finding.",
      "tr": 5,
      "su": 9,
      "r": "Threats in a suit. It works on interns. I'm not an intern."
     },
     {
      "t": "Because I asked nicely?",
      "tr": -2,
      "su": 10,
      "r": "Points for honesty. Zero for strategy."
     }
    ]
   }
  ],
  "winLine": "The call is set. The top floor, tomorrow. Bring your best voice — it's the only credential that survives up there.",
  "loseLine": "Audit closed — as in, you are. I'm noting this number in the incident log."
 },
 {
  "key": "corp_boss",
  "label": "Corporate — The Decision-Maker",
  "name": "The Decision-Maker",
  "age": 50,
  "vertical": "Corporate",
  "startTrust": 20,
  "startSusp": 38,
  "winTrust": 64,
  "payout": 0,
  "heatWin": 8,
  "heatReport": 14,
  "open": "corporate line — the top floor. The air up here costs money.",
  "hint": "CORPORATE STAGE 3 of 3 — the Decision-Maker. Corporate money lives here. So does corporate legal.",
  "beats": [
   {
    "v": "You have the rarest thing in this building: my direct attention. My people vouched for you in writing. Spend it well.",
    "choices": [
     {
      "t": "Then I'll be brief: a flagged duplicate payment, recovered quietly, closed this quarter, credited to your office's diligence.",
      "tr": 14,
      "su": -2,
      "r": "Credited to my office. Quietly. You understand buildings like this. Numbers?"
     },
     {
      "t": "There's been fraud in your vendor chain and I can prove it.",
      "tr": 2,
      "su": 15,
      "r": "Fraud. In MY chain. Prove it in one sentence or this call becomes a case study."
     },
     {
      "t": "I need you to authorize a release of funds to resolve this today.",
      "tr": 0,
      "su": 14,
      "r": "Authorize. Release. Funds. Three words that end careers. Try the honest order."
     }
    ]
   },
   {
    "v": "Every quarter someone tries to move money out of this company with a phone and a story. Why is your story different?",
    "choices": [
     {
      "t": "Because mine ends with money coming BACK — and a paper trail your auditors will frame. Verify every digit against the vendor file.",
      "tr": 13,
      "su": -4,
      "r": "Verify. Paper. Recovery. …You're either real or the best rehearsal I've ever funded. Continue."
     },
     {
      "t": "Because your own people already signed off below.",
      "tr": 8,
      "su": 3,
      "r": "They did. In writing. That's either a chain of trust or a chain of liability. Keep going."
     },
     {
      "t": "Because I'm running out of patience with this process.",
      "tr": -8,
      "su": 19,
      "r": "Your patience. Noted, weighed, and found irrelevant. Careful."
     }
    ]
   },
   {
    "v": "Final step. The release needs the master vendor account confirmed — read-back verification, our standard. Walk me through it.",
    "choices": [
     {
      "t": "Slowly, and you confirm each block against your file before I proceed — nothing moves on a digit you haven't blessed.",
      "tr": 15,
      "su": 0,
      "r": "…Confirmed. Confirmed. Confirmed. Release it. And auditor — this never happened in any way that needs a meeting."
     },
     {
      "t": "Just read me the full account and routing and we're done in a minute.",
      "tr": -4,
      "su": 17,
      "r": "The FULL string, in one ask, at the finish line. That's not verification. That's a heist with minutes left."
     },
     {
      "t": "There's a processing window closing in ten minutes, so quickly—",
      "tr": 0,
      "su": 13,
      "r": "Windows. Deadlines. You sound like every story that ends with my name in a deposition."
     }
    ]
   }
  ],
  "winLine": "Released. If this is what it claims to be, you're the best auditor we've had. If it isn't — you're the best SOMETHING we've had.",
  "loseLine": "Security will want this recording. So will our counsel. Goodbye."
 }
];

export const SP_DIALOGUE_LINES = 2758;
export const SP_QUICK = {
 "noanswer": {
  "name": "Unknown Number",
  "hint": "Number rang out yesterday too.",
  "lines": [
   "ringing…",
   "ringing…",
   "Still no answer. Burned number — the list seller strikes again."
  ]
 },
 "wrong": {
  "name": "Wrong Number",
  "hint": "Not who the list says it is.",
  "lines": [
   "A kid answers: \"Mom says we're not supposed to talk to Kevins.\" Click."
  ]
 },
 "voicemail": {
  "name": "Full Voicemail",
  "hint": "Mailbox full since 2019, probably.",
  "lines": [
   "\"This mailbox is full and cannot accept new messages.\" Of course it is."
  ]
 }
};
