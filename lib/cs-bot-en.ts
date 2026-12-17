// Penjawab CS berbahasa Inggris (tanpa AI, jalan di browser). Harga dan batas paket diambil dari lib/plans.ts.

import { answer } from "./cs-bot";
import { pick, type CsContext, type CsReply } from "./cs-types";
import { getActivePromo } from "./promos";
import { FREE_PLAN, PLANS, REFERRAL_DISCOUNT, formatRupiah, type Plan } from "./plans";

export const QUICK_QUESTIONS_EN = [
  "How much are the plans?",
  "How do I pay?",
  "How do I make one?",
  "Do you have special day themes?",
  "How long does a page stay active?",
  "Is there anything free or on promo?",
  "Can I edit after paying?",
];

export const FUN_QUESTIONS_EN = ["Tell me a joke 😆", "Surprise ideas for my partner", "Sample birthday message", "Flirt with me"];

export const GREETING_EN = {
  text: "Hi! I'm Si Amplop. Pick a question below, or type your own.",
  suggestions: ["How much are the plans?", "Tell me a joke 😆", "Surprise ideas for my partner"],
};

const NAMES: Record<Plan["id"], string> = { coba: "Free Trial", dasar: "Basic", plus: "Plus", abadi: "Special", hemat: "Saver" };
const planName = (p: Plan) => NAMES[p.id];
const list = (items: Plan[]) => items.map(planName).join(", ");
const price = (p: Plan) => formatRupiah(p.price);
const days = (p: Plan) => `${p.activeDays} days`;
const max = (key: "photoLimit" | "capsuleDays" | "wishLimit") => Math.max(...PLANS.map((p) => p[key]));
const each = (fn: (p: Plan) => string) => PLANS.map((p) => `• ${planName(p)}: ${fn(p)}`).join("\n");

function planDetail(p: Plan): string {
  return [
    `${planName(p)} plan: ${price(p)}, active for ${days(p)}.`,
    `• Up to ${p.photoLimit} photos`,
    `• ${p.gameLimit} Play Together games`,
    `• Wishes from up to ${p.wishLimit} friends`,
    `• Time capsule up to ${p.capsuleDays} days`,
    p.voiceNote ? "• Voice note (max 1 minute) and your own Spotify song" : "• Built-in music (no voice note or Spotify)",
    p.editable ? "• Editable until the recipient opens it" : "• No editing after payment",
  ].join("\n");
}

type Topic = { id: string; match: [RegExp, number][]; reply: (q: string) => Omit<CsReply, "intent">; chat?: boolean };

const TOPICS: Topic[] = [
  {
    id: "price",
    match: [[/\b(price|prices|pricing|cost|costs|how much)\b/, 4], [/\b(plan|plans|package)\b/, 2], [/\bexpensive|cheap/, 3]],
    reply: () => ({
      text: `Here are the plans:\n${each((p) => `${price(p)}, ${days(p)}`)}\n\nPay once, no subscription. Filling in your page and previewing it are free.`,
      suggestions: ["Which plan should I pick?", "How do I pay?"],
    }),
  },
  {
    id: "recommend",
    match: [[/\b(which|best|recommend|difference|compare)\b/, 3], [/\bplan|package\b/, 3]],
    reply: () => ({
      text: `It depends on what you need:\n• Basic: a quick surprise for the big day.\n• Plus: most popular, with voice note, Spotify, custom link, and editing.\n• Special: 6 games, exclusive designs, Eternal Board, 30 days.\n• Saver: 90 days and the biggest limits.`,
      suggestions: ["Tell me about Plus", "Tell me about Special"],
    }),
  },
  {
    id: "pay",
    match: [[/\b(pay|payment|paying|qris|gopay|e-?wallet|bank transfer|virtual account)\b/, 4], [/\bcredit card|installment/, 4]],
    reply: (q) => ({
      text: /installment|down payment|credit/.test(q)
        ? "It's a single payment, with no installments or down payment from us. The methods you can use are the ones shown on the secure payment screen."
        : "Make your page, choose a plan, tap Pay, then finish on the secure payment screen 💳 QRIS, e-wallets, and bank transfer (virtual account) are usually there; the screen shows what's actually available.",
    }),
  },
  {
    id: "trouble",
    match: [[/\b(failed|fail|pending|charged|not active|isn't active|not working|error|problem|complain|complaint|broken)\b/, 6], [/\brefund|money back/, 1]],
    reply: () => ({
      text: "Sorry about that 🙏 If the status is pending, finish the payment as instructed before the deadline; the confirmation page checks it automatically. If you were charged but the page isn't active, or charged twice, email us with your order number.",
      contact: true,
    }),
  },
  {
    id: "refund",
    match: [[/\b(refund|money back|cancel)\b/, 6]],
    reply: () => ({
      text: "Successful payments generally can't be refunded because the page goes live right away. Exceptions: the page fails to activate, you're charged twice, or a problem on our side stops it from working. Send us your order number.",
      contact: true,
      link: { href: "/syarat", label: "Read the Terms" },
    }),
  },
  {
    id: "make",
    match: [[/\bhow\b.*\b(make|create|build|start)\b/, 7], [/\b(make|create|build)\b.*\b(page|one|surprise)\b/, 4], [/\b(tutorial|steps)\b/, 3]],
    reply: () => ({
      text: "Easy, 5 steps 💌\n1. Pick a moment.\n2. Add names, story, photos, music, and a letter.\n3. Check the preview, free.\n4. Choose a plan and pay.\n5. Send the link or QR card.",
      link: { href: "/buat", label: "Create a page" },
    }),
  },
  {
    id: "edit",
    match: [[/\b(edit|editing|change|fix|typo|revise)\b/, 5]],
    reply: () => ({
      text: `Yes, on ${list(PLANS.filter((p) => p.editable))}, using the secret edit link on your "Your surprise is ready" page, as long as the recipient hasn't opened it yet. You can change names, story, cards, letter, captions, design, envelope color, music, capsule date, photos, and voice note. Signature, custom link, and plan can't be changed yet.`,
    }),
  },
  {
    id: "opened",
    match: [[/\b(opened|seen|read it|notification|notify|notified)\b/, 6]],
    reply: () => ({
      text: "If you filled in your email when creating the page, we email you the first time the recipient taps the envelope 📬 Without an email there's no notification.",
    }),
  },
  {
    id: "active",
    match: [[/\b(active|expire|expires|expiry|expired|last|lasts|how long|duration)\b/, 4], [/\b(renew|extend)\b/, 5]],
    reply: (q) => ({
      text: /renew|extend/.test(q)
        ? "A page can't be extended yet. After it expires it can't be opened, so save it as an image first if you want to keep it."
        : `From a successful payment:\n${each(days)}\n\nWith a Time Capsule, the count starts when the page unlocks.`,
    }),
  },
  {
    id: "free",
    match: [[/\b(free|promo|discount|coupon|voucher|referral|invite code|friend code)\b/, 5]],
    reply: () => {
      const promo = getActivePromo();
      return {
        text: `Yes 🎁 Your first envelope is free with the ${FREE_PLAN.name} plan: active for 24 hours, up to ${FREE_PLAN.photoLimit} photos, built-in music, and a "Made with SuprizeGo" tag on the recipient's page. You need a working email; it's 1 per email and device. Paid plans start at ${formatRupiah(PLANS[0]!.price)}.${promo ? `\n\n🎉 Right now: extra free envelope for ${promo.name.replace(/^Promo /, "")} (active 48 hours).` : ""}\n\nFriend code: when you receive a surprise, the "Make one for them too" button carries an invite code. Use it for ${formatRupiah(REFERRAL_DISCOUNT)} off a paid plan, or 1 extra free envelope if your free one is already used (once per email). Filling in and previewing a page stay free. The Saver plan is ${formatRupiah(PLANS[3]!.price)} instead of ${formatRupiah(PLANS[3]!.priceBefore!)}.`,
        link: { href: "/buat?paket=coba", label: "Try a free envelope" },
      };
    },
  },
  {
    id: "media",
    match: [[/\b(photo|photos|picture|music|song|spotify)\b/, 4], [/\b(no sound|not playing|silent)\b/, 7]],
    reply: (q) => ({
      text: /no sound|not playing|silent/.test(q)
        ? "Tap the screen once first (phones block sound until you do), turn the volume up, and check silent mode. Spotify songs may only play a preview if you're not signed in."
        : `You can add:\n• Up to ${max("photoLimit")} photos (depends on the plan)\n• Built-in music or none\n• A Spotify song and voice note on ${list(PLANS.filter((p) => p.voiceNote))}\n• A letter, drawn signature, and closing words`,
    }),
  },
  {
    id: "voice",
    match: [[/\b(voice|record|recording|audio message)\b/, 6]],
    reply: () => ({ text: `Voice notes are on ${list(PLANS.filter((p) => p.voiceNote))}: up to 1 minute, recorded right in the editor 🎙️` }),
  },
  {
    id: "games",
    match: [[/\b(game|games|play together|quiz|puzzle)\b/, 5]],
    reply: () => ({ text: `Play Together has 14 kinds of games. How many you can add:\n${each((p) => `${p.gameLimit} games`)}` }),
  },
  {
    id: "special",
    match: [[/\b(special day|theme|themes|christmas|valentine|mother'?s day|father'?s day|new year|halloween|eid|lunar)\b/, 5]],
    reply: () => ({
      text: "There are 5 main moments (Birthday, Anniversary, Apology, Graduation, Confession) plus seasonal themes like Mother's Day, Father's Day, Teacher's Day, Valentine, Lunar New Year, Eid, Halloween, Christmas, and New Year.",
      link: { href: "/buat", label: "Pick a theme" },
    }),
  },
  {
    id: "capsule",
    match: [[/\b(capsule|schedule|scheduled|unlock later|open later)\b/, 6]],
    reply: () => ({ text: `Time Capsule keeps the page locked until your chosen date ⏳ Limits:\n${each((p) => `up to ${p.capsuleDays} days`)}` }),
  },
  {
    id: "link",
    match: [[/\b(custom link|link name|url|shorten|short link)\b/, 6]],
    reply: () => ({
      text: `A custom link lets you choose the name, like suprizego.us.ci/p/for-her. It's on ${list(PLANS.filter((p) => p.editable))}: 4-30 characters, lowercase letters, numbers, and hyphens. Easy names are also easier to guess.`,
    }),
  },
  {
    id: "send",
    match: [[/\b(send|share|qr|story|whatsapp)\b/, 4], [/\b(save|download)\b/, 4], [/\b(lost|lose)\b.*\blink\b/, 7]],
    reply: (q) => ({
      text: /lost|lose/.test(q)
        ? "Check your email (if you filled it in) or your browser history. Still lost? Email us with your order number."
        : "Copy your page link and send it by WhatsApp or any chat app. You can also share or download the QR card, or save the memory card as an image for Stories.",
      contact: /lost|lose/.test(q),
    }),
  },
  {
    id: "wishes",
    match: [[/\b(wish|wishes|friends)\b/, 4]],
    reply: () => ({ text: `Friends can add wishes through a special link:\n${each((p) => `${p.wishLimit} friends`)}` }),
  },
  {
    id: "board",
    match: [[/\b(board|eternal|forever wall)\b/, 6]],
    reply: () => ({
      text: "The Eternal Board is a public wall of short quotes (Special and Saver). A quote only appears if both sender and recipient agree, with no names or photos.",
      link: { href: "/papan", label: "See the board" },
    }),
  },
  {
    id: "safety",
    match: [[/\b(safe|secure|security|privacy|private|scam|trust|legit|google|delete my)\b/, 5]],
    reply: () => ({
      text: "Pages use a long random link and are hidden from search engines. Payments go through a licensed payment provider, and we never ask for passwords or OTPs. Anyone holding the link can open it, so share it carefully.",
      link: { href: "/privasi", label: "Privacy Policy" },
    }),
  },
  {
    id: "account",
    match: [[/\b(account|sign ?up|register|log ?in|app|install)\b/, 5]],
    reply: () => ({ text: "No account and no app needed. Both you and the recipient just use a browser." }),
  },
  {
    id: "human",
    match: [[/\b(admin|human|real person|contact|email you|who are you|reply time|are you (an )?ai|bot)\b/, 5]],
    reply: () => ({
      text: "I'm Si Amplop, an automatic responder without AI: my answers come from a prepared list. For a human, email us; replies come by email.",
      contact: true,
    }),
  },
  {
    id: "joke",
    chat: true,
    match: [[/\b(joke|jokes|funny|laugh)\b/, 6]],
    reply: () => ({
      text: pick([
        "Why did the envelope go to school? To get a little more address-ed 📮",
        "I told my crush I'm an envelope. She said, \"So you're stuck up?\" 😅",
        "Why was the letter so calm? It had its stamp of approval.",
        "What did the stamp say to the envelope? Stick with me and we'll go places.",
        "Why don't love letters get lost? They always follow their heart... and the postcode 💘",
      ]),
      suggestions: ["Tell me a joke 😆", "Flirt with me"],
    }),
  },
  {
    id: "flirt",
    chat: true,
    match: [[/\b(flirt|pickup line|pick-up line|sweet talk)\b/, 6]],
    reply: () => ({
      text: pick([
        "Are you a voice note? Because I'd replay you all day 🎧",
        "I'm just an envelope, but you make me want to open up 💌",
        "Is your name Time Capsule? Because you're worth the wait ⏳",
        "You must be a secret link, because I only want to share you with one person.",
      ]),
      suggestions: ["Flirt with me", "Surprise ideas for my partner"],
    }),
  },
  {
    id: "ideas",
    match: [[/\b(idea|ideas|suggest something|surprise for)\b/, 5]],
    reply: () => ({
      text: "A few ideas 💡\n1. A photo timeline of your moments, ending with a letter.\n2. A voice note saying what you never say out loud.\n3. A Time Capsule that unlocks right on the date.",
    }),
  },
  {
    id: "sample",
    match: [[/\b(sample|example|caption)\b/, 4], [/\b(message|greeting|birthday|anniversary|apology|graduation)\b/, 3]],
    reply: (q) => ({
      text: /anniversary/.test(q)
        ? "\"Another year, and you're still my favorite place to come home to. Happy anniversary.\""
        : /sorry|apolog/.test(q)
          ? "\"I'm sorry for hurting you. No excuses. I want to listen and do better, whenever you're ready.\""
          : /graduat/.test(q)
            ? "\"You did it! I saw the late nights, and I couldn't be prouder.\""
            : "\"Happy birthday! I hope this year is as kind to you as you've been to me.\"",
      suggestions: ["Sample anniversary message", "Sample apology message"],
    }),
  },
  {
    id: "sad",
    chat: true,
    match: [[/\b(sad|heartbroken|lonely|upset|crying)\b/, 6]],
    reply: () => ({ text: "I'm sorry you're feeling this way. It's okay to take it slow, and talking to someone you trust can help. I'm here if you want to chat a bit." }),
  },
  { id: "hello", chat: true, match: [[/^(hi|hello|hey|good (morning|afternoon|evening))\b/, 2]], reply: () => ({ text: "Hello! 👋 What can I help you with?", suggestions: GREETING_EN.suggestions }) },
  { id: "thanks", chat: true, match: [[/\b(thanks|thank you|thx)\b/, 2]], reply: () => ({ text: "You're welcome! Hope your surprise goes beautifully 💌" }) },
];

// Kata Indonesia yang umum: bila pengguna mengetik bahasa Indonesia, jawab dengan penjawab Indonesia.
const INDONESIAN = /\b(apa|berapa|gimana|bagaimana|bisa|cara|bayar|harga|saya|aku|kak|dong|nggak|tidak|ga|gak|yang|kalau|kapan|mau|sudah|belum)\b/;

export function answerEn(input: string, ctx: CsContext = {}): CsReply {
  const q = input.toLowerCase().replace(/[’]/g, "'").trim();

  const named = /\b(?:my name is|call me)\s+([a-z]{2,20})/.exec(q)?.[1];
  if (named) {
    const userName = named[0]!.toUpperCase() + named.slice(1);
    return { text: `Nice to meet you, ${userName}! 💌 What can I help you with?`, remember: { userName }, intent: "name" };
  }

  const plan = /\b(basic|dasar)\b/.test(q) ? PLANS[0] : /\bplus\b/.test(q) ? PLANS[1] : /\b(special|spesial)\b(?! day)/.test(q) ? PLANS[2] : /\b(saver|hemat)\b/.test(q) ? PLANS[3] : undefined;

  let best: Topic | undefined;
  let bestScore = 0;
  for (const topic of TOPICS) {
    const score = topic.match.reduce((sum, [pattern, weight]) => sum + (pattern.test(q) ? weight : 0), 0);
    if (score > bestScore) [best, bestScore] = [topic, score];
  }

  if (plan && (!best || ["price", "recommend", "hello"].includes(best.id))) {
    return { text: planDetail(plan), intent: "plan", suggestions: ["How do I pay?", "How do I make one?"] };
  }
  if (best) {
    const result = best.reply(q);
    const hi = ctx.userName && !best.chat ? `Sure, ${ctx.userName}. ` : "";
    return { ...result, text: hi + result.text, intent: best.id };
  }
  if (INDONESIAN.test(q)) return answer(input, ctx);
  return {
    text: "Hmm, I don't have an answer for that yet 🙏 Try one of these, or email us.",
    suggestions: QUICK_QUESTIONS_EN.slice(0, 3),
    contact: true,
  };
}
