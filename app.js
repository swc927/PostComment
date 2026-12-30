/* Post Comment by SWC
   Single file JS, no frameworks. Data persists in localStorage.
*/

const storeKey = "radiantfeed_posts_v1";
const seenKey = "radiantfeed_seen_v1";

const NAMES = [
  "Afiq",
  "Wei Ling",
  "Siti",
  "Raj",
  "Terence",
  "Nurul",
  "Hannah",
  "Zhi Hao",
  "Mateo",
  "Priya",
  "Irfan",
  "Yuna",
  "Lucas",
  "Sora",
  "Mei Yan",
  "Andre",
  "Amara",
  "Hiro",
  "Nina",
  "Omar",
  "Elliot",
  "Tara",
  "Kenji",
  "Luca",
  "Maya",
  "Aria",
  "Noah",
  "Jun Jie",
  "Aisha",
  "Dylan",
  "Zara",
  "Marcus",
  "Kara",
  "Samantha",
  "Ray",
  "Vik",
  "Nate",
  "Leila",
  "Hana",
  "Tom",
  "Ivy",
  "Chun Wei",
  "Sofia",
  "Isabel",
  "Mikhail",
  "Rina",
  "Aiden",
  "Eun Ji",
  "Haruto",
  "Yasmin",
];

const EMOJIS = [
  "🔥",
  "✨",
  "👏",
  "😍",
  "💯",
  "😮",
  "🤯",
  "👍",
  "🙌",
  "💡",
  "🫶",
  "😊",
  "😎",
  "🎯",
  "🎉",
  "🤝",
  "🧠",
  "⚡",
  "📈",
  "🧪",
  "🧑‍🍳",
  "🏃",
  "📸",
  "🐶",
  "🐱",
  "🏝️",
  "🍜",
  "☕",
  "🍔",
  "🍕",
  "🥗",
  "🧘",
  "💻",
  "📱",
  "🎮",
  "🎵",
  "📚",
  "🧳",
  "🛠️",
  "🧥",
  "💬",
];

const CATEGORIES = {
  tech: [
    "ai",
    "javascript",
    "js",
    "typescript",
    "react",
    "coding",
    "dev",
    "tech",
    "software",
    "programming",
    "open source",
    "api",
    "startup",
    "saas",
    "product",
    "design system",
  ],
  food: [
    "lunch",
    "dinner",
    "breakfast",
    "brunch",
    "coffee",
    "tea",
    "latte",
    "pizza",
    "burger",
    "ramen",
    "sushi",
    "recipe",
    "cook",
    "bake",
    "hawker",
    "kopitiam",
  ],
  fitness: [
    "run",
    "running",
    "gym",
    "workout",
    "exercise",
    "yoga",
    "pilates",
    "marathon",
    "steps",
    "walk",
    "cycling",
    "swim",
  ],
  travel: [
    "travel",
    "holiday",
    "vacation",
    "trip",
    "flight",
    "hotel",
    "beach",
    "mountain",
    "hiking",
    "explore",
    "wander",
    "wanderlust",
    "tour",
  ],
  finance: [
    "stock",
    "stocks",
    "crypto",
    "bitcoin",
    "btc",
    "eth",
    "investment",
    "invest",
    "market",
    "trading",
    "budget",
    "savings",
    "finance",
  ],
  marketing: [
    "campaign",
    "ad",
    "ads",
    "branding",
    "brand",
    "content",
    "seo",
    "sem",
    "social media",
    "copy",
    "newsletter",
    "funnel",
    "launch",
  ],
  pets: ["cat", "dog", "puppy", "kitten", "fur", "walkies", "pet", "pets"],
  photography: [
    "photo",
    "photography",
    "camera",
    "lens",
    "bokeh",
    "exposure",
    "iso",
    "aperture",
    "shutter",
  ],
  wellness: [
    "sleep",
    "meditate",
    "mindful",
    "mental",
    "therapy",
    "rest",
    "hydrate",
    "wellness",
  ],
  study: [
    "exam",
    "study",
    "revision",
    "notes",
    "class",
    "lecture",
    "assignment",
    "thesis",
  ],
  gaming: [
    "game",
    "gaming",
    "xbox",
    "playstation",
    "ps5",
    "switch",
    "steam",
    "ranked",
    "mmr",
    "gg",
    "fps",
  ],
  fashion: [
    "outfit",
    "ootd",
    "style",
    "fashion",
    "sneakers",
    "hoodie",
    "dress",
    "streetwear",
  ],
  singapore: [
    "mrt",
    "hawker",
    "kopi",
    "kopitiam",
    "nasi lemak",
    "laksa",
    "chilli crab",
    "sg",
    "singapore",
    "hdb",
    "chope",
  ],
};

/* --------------- Seen and notifications --------------- */

function loadSeen() {
  try {
    const raw = localStorage.getItem(seenKey);
    const obj = raw ? JSON.parse(raw) : null;
    return obj && typeof obj === "object"
      ? obj
      : { lastVisit: 0, likes: {}, comments: {} };
  } catch {
    return { lastVisit: 0, likes: {}, comments: {} };
  }
}

function saveSeen(seen) {
  localStorage.setItem(seenKey, JSON.stringify(seen));
}

function computeActivityDeltas(posts) {
  const seen = loadSeen();
  let total = 0;
  const perPost = {};
  posts.forEach((p) => {
    const seenLikes = seen.likes[p.id] ?? 0;
    const seenComments = seen.comments[p.id] ?? 0;
    const likeDelta = Math.max(0, (p.likes || 0) - seenLikes);
    const commentDelta = Math.max(0, (p.comments?.length || 0) - seenComments);
    const sum = likeDelta + commentDelta;
    if (sum > 0) {
      perPost[p.id] = { likeDelta, commentDelta, sum };
      total += sum;
    }
  });
  const bell = document.getElementById("notifCount");
  if (bell) bell.textContent = String(total);
  return perPost;
}

function markAllSeen(posts) {
  const seen = loadSeen();
  posts.forEach((p) => {
    seen.likes[p.id] = p.likes || 0;
    seen.comments[p.id] = p.comments?.length || 0;
  });
  seen.lastVisit = now();
  saveSeen(seen);
  render(); // refresh pills
}

/* --------------- Core util --------------- */

function hash(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return (h >>> 0).toString(36);
}

function now() {
  return Date.now();
}

function loadPosts() {
  try {
    const raw = localStorage.getItem(storeKey);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function savePosts(posts) {
  localStorage.setItem(storeKey, JSON.stringify(posts));
}

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickAvatarColor(seed) {
  const hues = [180, 200, 220, 250, 280, 300];
  const hue = hues[Math.abs(hash(seed).charCodeAt(0)) % hues.length];
  return `linear-gradient(135deg, hsl(${hue} 85% 60%), hsl(${
    (hue + 40) % 360
  } 85% 55%))`;
}

/* --------------- Engagement logic --------------- */

function analyseCategories(text) {
  const lc = text.toLowerCase();
  const cats = [];
  for (const [k, words] of Object.entries(CATEGORIES)) {
    if (words.some((w) => lc.includes(w))) cats.push(k);
  }
  if (cats.length === 0) cats.push("general");
  return cats;
}

function viralityScore(text, cats) {
  const lengthFactor = Math.min(1.5, Math.max(0.5, text.length / 140));
  const catFactor = 0.8 + Math.min(1.2, cats.length * 0.2);
  const topicBonus =
    cats.includes("tech") || cats.includes("marketing") ? 1.2 : 1.0;
  return lengthFactor * catFactor * topicBonus;
}

function weightedLikeIncrement(v) {
  const r = Math.random();
  if (r < 0.65) return randInt(1, 4);
  if (r < 0.9) return randInt(5, 12);
  if (r < 0.98) return randInt(13, 30);
  if (r < 0.995) return randInt(31, 90);
  return randInt(91, 220);
}

function makePersona() {
  const name = randomFrom(NAMES);
  return {
    name,
    handle: "@" + name.toLowerCase().replace(/\s+/g, ""),
    color: pickAvatarColor(name),
  };
}

function phrasePool(cats) {
  const generalOpeners = [
    "Love this",
    "This is solid",
    "This hits",
    "So good",
    "Big yes",
    "The timing on this",
    "Chef kiss",
    "Clean work",
    "Spicy take",
    "Mood",
  ];
  const generalBodies = [
    "Totally resonates",
    "Saving this",
    "Sharing with my team",
    "The details matter and you nailed it",
    "This aged well already",
    "Bookmarking for later",
    "We need more posts like this",
    "Gives me ideas",
    "You are onto something",
    "Respect",
  ];
  const perCat = {
    tech: [
      "Ship it",
      "Love the DX",
      "Great writeup",
      "API choice looks smart",
      "Curious about performance",
      "Clean architecture",
      "Docs please",
      "Would try this in prod",
      "Benchmark when",
      "Tests look neat",
    ],
    food: [
      "Now I am hungry",
      "Where is this",
      "Looks delicious",
      "Recipe link please",
      "Texture looks perfect",
      "Crunch factor 10",
      "This with kopi sounds perfect",
      "Spice level just nice",
      "Plating is on point",
      "Chef mode activated",
    ],
    fitness: [
      "Form looks good",
      "Proud of you",
      "Pace is smooth",
      "Remember to warm up",
      "Progress not perfection",
      "Rest day earned",
      "Core engaged",
      "Stretch after",
      "Hydration on check",
      "Coach approves",
    ],
    travel: [
      "Add to itinerary",
      "View is unreal",
      "Passport itching",
      "The light here is insane",
      "Local food recs please",
      "Hidden gem",
      "Budget friendly tip",
      "Walkable spots nearby",
      "Best time to visit",
      "Screensaver material",
    ],
    finance: [
      "Risk management first",
      "Nice risk reward",
      "Dollar cost averaging vibes",
      "Watch the macro",
      "Fees matter",
      "Diversify always",
      "Earnings next week",
      "Liquidity looks thin",
      "Narrative strong",
      "Keep cash handy",
    ],
    marketing: [
      "Copy slaps",
      "Great hook",
      "Thumbnail does work",
      "CTA is crisp",
      "Retention play here",
      "Love the funnel mapping",
      "UGC angle is strong",
      "Turn this into a thread",
      "Case study please",
      "Killer subject line",
    ],
    pets: [
      "Goodest boi",
      "Instant serotonin",
      "Who is a cute fluff",
      "Treats now",
      "Walkies time",
      "Cuddle certified",
      "That little blep",
      "Zoomies confirmed",
      "Paws for this",
      "Give pats from me",
    ],
    photography: [
      "Composition is tasty",
      "Rule of thirds ace",
      "Colours pop",
      "Shadows are cinematic",
      "Lovely framing",
      "Lens choice fits",
      "Soft light for the win",
      "Leading lines chef kiss",
      "Grain looks intentional",
      "Print this big",
    ],
    wellness: [
      "Proud of this step",
      "Gentle reminder to breathe",
      "Sleep is the superpower",
      "Small wins matter",
      "Therapy is strength",
      "Hydrate and shine",
      "Boundaries are healthy",
      "Log off sometimes",
      "Sunlight before screens",
      "Treat yourself kindly",
    ],
    study: [
      "You got this",
      "Flashcards for the win",
      "Active recall champ",
      "Past papers help",
      "Group study soon",
      "Pomodoro time",
      "Good summary",
      "Syllabus coverage looks great",
      "Exam ready",
      "Concepts click now",
    ],
    gaming: [
      "Clean aim",
      "Movement cracked",
      "Clutch moment",
      "GG well played",
      "Queue with me",
      "Patch notes when",
      "Buff needed",
      "Hit the grind",
      "Rank up soon",
      "Streamer worthy play",
    ],
    fashion: [
      "Fit is clean",
      "Texture mix is sweet",
      "Silhouette works",
      "Layering done right",
      "Colour story pops",
      "Sneaker game tidy",
      "Tailoring is sharp",
      "Accessorising on point",
      "Comfort first",
      "Timeless choice",
    ],
    singapore: [
      "Shiok",
      "Steady lah",
      "Where to find this",
      "Queue worth it",
      "Uncle approved",
      "This one power",
      "Rain then sun classic",
      "MRT timing was kind",
      "Chope game strong",
      "Tapao next time",
    ],
  };
  const extra = cats.flatMap((c) => perCat[c] || []);
  return { generalOpeners, generalBodies, extra };
}

/* --------------- Quick reply handling --------------- */

function normalise(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function classifyQuickReply(text) {
  const t = normalise(text);
  if (/\b(haha|hehe|lol|lmao)\b/.test(t)) return "haha";
  if (
    /\b(yes|yeah|yep|ya|ok|okay|sure|confirm|can|indeed|true|makes sense|sounds good|alright)\b/.test(
      t
    )
  )
    return "yes";
  if (/\b(no|nope|nah|do not think so|cannot)\b/.test(t)) return "no";
  if (/\b(agree|i agree)\b/.test(t)) return "agree";
  if (/\b(not agree|disagree|i disagree)\b/.test(t)) return "disagree";
  if (/\b(not sure|unsure|maybe|idk|do not know)\b/.test(t)) return "unsure";
  return null;
}

function quickReplyResponse(kind, post, userText) {
  const e = randomFrom(EMOJIS);
  const key = extractKeyword(post.content || "") || "this";
  const bank = {
    haha: [
      "Hahaha same here",
      "I laughed at this too",
      "Lol this cracked me up",
      "Cannot tahan this one",
      "Ok that was funny",
    ],
    yes: [
      "Yes that tracks",
      "Sure thing",
      "Agreed on this",
      "Sounds good to me",
      "On point",
    ],
    no: [
      "I would pass on this",
      "Not convinced yet",
      "Hmm I do not think so",
      "This one less solid",
      "I disagree for now",
    ],
    agree: [
      "Agreed completely",
      "Same view here",
      "Could not agree more",
      "Right there with you",
      "We are aligned",
    ],
    disagree: [
      "I see it a bit differently",
      "Not on the same page yet",
      "Respectfully disagree",
      "I would challenge this",
      "Maybe another angle",
    ],
    unsure: [
      "Not fully sure yet",
      "Leaning but undecided",
      "Let me think on this",
      "Could go either way",
      "Need more context",
    ],
  };
  const line = randomFrom(bank[kind] || ["Noted"]);
  const tail = key && Math.random() < 0.7 ? " about " + key : "";
  const em = Math.random() < 0.6 ? " " + e : "";
  return line + tail + "." + em;
}

/* --------------- Comment text generation --------------- */

function craftComment(text, cats) {
  const { generalOpeners, generalBodies, extra } = phrasePool(cats);
  const emoji = randomFrom(EMOJIS);
  const opener = randomFrom(generalOpeners);
  const middle = randomFrom(generalBodies);
  const catbit = extra.length ? randomFrom(extra) : randomFrom(generalBodies);
  const templates = [
    `${opener}. ${middle}. ${emoji}`,
    `${opener}. ${catbit}. ${emoji}`,
    `${opener}. ${middle}. ${catbit}. ${emoji}`,
    `${catbit}. ${middle}. ${emoji}`,
    `${middle}. ${catbit}. ${emoji}`,
    `${opener}. ${emoji}`,
    `${opener}. ${middle}. ${randomFrom(EMOJIS)} ${randomFrom(EMOJIS)}`,
  ];
  const keyWord = extractKeyword(text);
  const base = randomFrom(templates);
  const tailored = keyWord ? base.replace(".", ` about ${keyWord}.`) : base;
  return tailored;
}

function extractKeyword(text) {
  const words = text.toLowerCase().match(/[a-z]{4,}/g) || [];
  const stop = new Set([
    "this",
    "that",
    "with",
    "have",
    "from",
    "your",
    "about",
    "like",
    "just",
    "really",
    "been",
    "very",
    "will",
    "into",
    "there",
    "they",
    "them",
    "more",
    "some",
    "what",
    "when",
    "where",
    "then",
    "over",
    "next",
    "after",
    "before",
    "because",
    "which",
    "could",
    "should",
    "would",
    "while",
  ]);
  const filtered = words.filter((w) => !stop.has(w));
  return filtered.length
    ? filtered[Math.floor(Math.random() * Math.min(5, filtered.length))]
    : "";
}

/* --------------- Post and comment objects --------------- */

function makeUniqueComment(post) {
  const attempt = () => {
    const cats = post.categories || analyseCategories(post.content);
    const text = craftComment(post.content, cats);
    const id = hash(text);
    return { id, text };
  };
  let tries = 0;
  let result = attempt();
  const used = new Set(post.usedCommentIds || []);
  while (used.has(result.id) && tries < 50) {
    result = attempt();
    tries++;
  }
  return result;
}

function newCommentObj(text, persona) {
  return {
    id: "c_" + Math.random().toString(36).slice(2),
    author: persona || makePersona(),
    text,
    createdAt: now(),
    likes: 0,
    replies: [],
  };
}

function createPost(content, minLikes, minComments) {
  const cats = analyseCategories(content);
  const virality = viralityScore(content, cats);
  let likes = Math.max(0, Number(minLikes || 0));
  const comments = [];
  const usedIds = [];
  const initialCount = Math.max(0, Number(minComments || 0));
  for (let i = 0; i < initialCount; i++) {
    const { id, text } = makeUniqueComment({
      content,
      categories: cats,
      usedCommentIds: usedIds,
    });
    usedIds.push(id);
    comments.push(newCommentObj(text));
  }
  return {
    id: "p_" + now() + Math.random().toString(36).slice(2, 6),
    content,
    createdAt: now(),
    minLikes: Number(minLikes || 0),
    minComments: Number(minComments || 0),
    likes,
    comments,
    usedCommentIds: usedIds,
    lastGrowthAt: now(),
    virality,
    categories: cats,
  };
}

function growPost(post, msElapsed) {
  const minutes = Math.max(1, msElapsed / 60000);
  const cycles = Math.min(20, Math.floor(minutes * 2));
  for (let i = 0; i < cycles; i++) {
    const base = weightedLikeIncrement(post.virality);
    const smooth = Math.max(
      1,
      Math.round(
        base * (0.8 + Math.random() * 0.6) * (0.9 + post.virality * 0.15)
      )
    );
    post.likes += smooth;
    const chance = Math.min(0.6, 0.18 * post.virality);
    if (Math.random() < chance) {
      const uniq = makeUniqueComment(post);
      if (!post.usedCommentIds.includes(uniq.id)) {
        post.usedCommentIds.push(uniq.id);
        post.comments.push(newCommentObj(uniq.text));
      }
    }
  }
  post.lastGrowthAt = now();
}

/* --------------- Formatting and state --------------- */

function formatTime(ts) {
  const diff = Math.floor((now() - ts) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  const d = new Date(ts);
  return d.toLocaleString();
}

function snapshotReplyState() {
  const state = { openIds: [], active: null };
  document
    .querySelectorAll(".comment .reply-composer:not(.hidden)")
    .forEach((box) => {
      const c = box.closest(".comment");
      if (c && c.dataset && c.dataset.id) state.openIds.push(c.dataset.id);
    });
  const active = document.activeElement || null;
  if (active && active.classList && active.classList.contains("reply-input")) {
    const c = active.closest(".comment");
    if (c && c.dataset && c.dataset.id) {
      state.active = {
        id: c.dataset.id,
        value: active.value,
        selStart: active.selectionStart,
        selEnd: active.selectionEnd,
        type: "reply",
      };
    }
  } else if (
    active &&
    active.classList &&
    active.classList.contains("comment-input")
  ) {
    const postEl = active.closest("[data-id]");
    if (postEl && postEl.dataset && postEl.dataset.id) {
      state.active = {
        type: "post",
        id: postEl.dataset.id,
        value: active.value,
        selStart: active.selectionStart,
        selEnd: active.selectionEnd,
      };
    }
  }
  return state;
}

function restoreReplyState(state) {
  if (!state) return;
  state.openIds.forEach((id) => {
    const c = document.querySelector('.comment[data-id="' + id + '"]');
    if (!c) return;
    const composer = c.querySelector(".reply-composer");
    if (composer) composer.classList.remove("hidden");
  });
  if (state.active) {
    if (state.active.type === "reply") {
      const c = document.querySelector(
        '.comment[data-id="' + state.active.id + '"]'
      );
      if (c) {
        const input = c.querySelector(".reply-input");
        const composer = c.querySelector(".reply-composer");
        if (composer) composer.classList.remove("hidden");
        if (input) {
          input.value = state.active.value || "";
          input.focus();
          try {
            input.setSelectionRange(
              state.active.selStart ?? input.value.length,
              state.active.selEnd ?? input.value.length
            );
          } catch {}
        }
      }
    } else if (state.active.type === "post") {
      const postEl = document.querySelector(
        '[data-id="' + state.active.id + '"]'
      );
      if (postEl) {
        const input = postEl.querySelector(".comment-input");
        if (input) {
          input.value = state.active.value || "";
          input.focus();
          try {
            input.setSelectionRange(
              state.active.selStart ?? input.value.length,
              state.active.selEnd ?? input.value.length
            );
          } catch {}
        }
      }
    }
  }
}

/* --------------- Rendering --------------- */

function render() {
  if (window.__rf_lock) return;
  const __state = snapshotReplyState();
  const feed = document.getElementById("feed");
  feed.innerHTML = "";
  const posts = loadPosts().sort((a, b) => b.createdAt - a.createdAt);
  posts.forEach((p) => feed.appendChild(renderPost(p)));
  restoreReplyState(__state);
  // keep bell fresh
  computeActivityDeltas(posts);
}

function renderPost(post) {
  const tpl = /** @type {HTMLTemplateElement} */ (
    document.getElementById("postTemplate")
  );
  const node = tpl.content.firstElementChild.cloneNode(true);
  node.dataset.id = post.id;

  const timeEl = node.querySelector(".time");
  const contentEl = node.querySelector(".post-content");
  const likeCount = node.querySelector(".like-count");
  const avatar = node.querySelector(".post-header .avatar");
  avatar.style.background = pickAvatarColor("you");
  timeEl.textContent = formatTime(post.createdAt);
  contentEl.textContent = post.content;
  likeCount.textContent = String(post.likes);

  // Per post new activity pill if present in template
  const pill = node.querySelector(".new-pill");
  if (pill) {
    const per = computeActivityDeltas(loadPosts());
    const entry = per[post.id];
    if (entry && entry.sum > 0) {
      pill.textContent = "New " + entry.sum;
      pill.classList.remove("hidden");
    } else {
      pill.classList.add("hidden");
    }
    pill.addEventListener("click", () => {
      const seen = loadSeen();
      seen.likes[post.id] = post.likes || 0;
      seen.comments[post.id] = post.comments?.length || 0;
      saveSeen(seen);
      pill.classList.add("hidden");
      computeActivityDeltas(loadPosts());
    });
  }

  const commentsUl = node.querySelector(".comments");
  post.comments.forEach((c) => commentsUl.appendChild(renderComment(post, c)));

  // Compose new comment directly under post
  const cInput = node.querySelector(".comment-input");
  cInput.addEventListener("focus", () => {
    window.__rf_lock = true;
  });
  cInput.addEventListener("blur", () => {
    window.__rf_lock = false;
  });
  cInput.addEventListener("keydown", (e) => {
    if (!e.isComposing && e.keyCode !== 229 && e.key === "Enter") {
      e.preventDefault();
      const val = cInput.value.trim();
      if (!val) return;
      const user = {
        name: "You",
        handle: "@you",
        color: pickAvatarColor("you"),
      };
      const c = newCommentObj(val, user);
      post.comments.push(c);
      saveUpdate(post);
      commentsUl.appendChild(renderComment(post, c));
      cInput.value = "";
      simulateReplyTo(post, c, val);
    }
  });

  return node;
}

function renderComment(post, c) {
  const tpl = /** @type {HTMLTemplateElement} */ (
    document.getElementById("commentTemplate")
  );
  const node = tpl.content.firstElementChild.cloneNode(true);
  node.dataset.id = c.id;

  const name = node.querySelector(".name");
  const time = node.querySelector(".time");
  const text = node.querySelector(".comment-text");
  const avatar = node.querySelector(".avatar");
  const repliesUl = node.querySelector(".replies");
  const replyBtn = node.querySelector(".reply-btn");
  const deleteBtn = node.querySelector(".delete-btn");
  const replyComposer = node.querySelector(".reply-composer");
  const replyInput = node.querySelector(".reply-input");
  const typing = node.querySelector(".typing");
  const likeBtn = node.querySelector(".like-comment-btn");
  const likeCountEl = node.querySelector(".comment-like-count");

  name.textContent = c.author.name;
  time.textContent = formatTime(c.createdAt);
  text.textContent = c.text;
  avatar.style.background = c.author.color;
  likeCountEl.textContent = String(c.likes || 0);

  replyInput.addEventListener("focus", () => {
    window.__rf_lock = true;
  });
  replyInput.addEventListener("blur", () => {
    window.__rf_lock = false;
  });

  text.addEventListener("dblclick", (ev) => {
    incrementCommentLike(post, c, likeCountEl, ev);
  });
  likeBtn.addEventListener("click", (ev) => {
    incrementCommentLike(post, c, likeCountEl, ev);
  });

  (c.replies || []).forEach((r) =>
    repliesUl.appendChild(renderComment(post, r))
  );

  replyBtn.addEventListener("click", () => {
    replyComposer.classList.toggle("hidden");
    replyInput.focus();
  });

  deleteBtn.addEventListener("click", () => {
    function remove(list, id) {
      const idx = list.findIndex((x) => x.id === id);
      if (idx >= 0) {
        list.splice(idx, 1);
        return true;
      }
      for (const item of list) {
        if (item.replies && remove(item.replies, id)) return true;
      }
      return false;
    }
    if (remove(post.comments, c.id)) {
      saveUpdate(post);
      render();
    }
  });

  replyInput.addEventListener("keydown", (e) => {
    if (!e.isComposing && e.keyCode !== 229 && e.key === "Enter") {
      e.preventDefault();
      const val = replyInput.value.trim();
      if (!val) return;
      const user = {
        name: "You",
        handle: "@you",
        color: pickAvatarColor("you"),
      };
      const r = newCommentObj(val, user);
      c.replies.push(r);
      saveUpdate(post);
      repliesUl.appendChild(renderComment(post, r));
      replyInput.value = "";
      typing.classList.remove("hidden");
      setTimeout(() => {
        typing.classList.add("hidden");
        simulateNestedReply(post, c, r, val);
      }, randInt(500, 1200));
    }
  });

  return node;
}

/* --------------- Simulated replies --------------- */

function simulateReplyTo(post, comment, userText) {
  const cats = analyseCategories(userText + " " + post.content);
  const kind = classifyQuickReply(userText);
  const text = kind
    ? quickReplyResponse(kind, post, userText)
    : craftComment(userText, cats);
  const id = hash(text);
  if (!post.usedCommentIds.includes(id)) post.usedCommentIds.push(id);
  const responder = makePersona();
  const reply = newCommentObj(text, responder);
  comment.replies.push(reply);
  saveUpdate(post);
  const el = document.querySelector(
    '.comment[data-id="' + comment.id + '"] .replies'
  );
  if (el) {
    el.appendChild(renderComment(post, reply));
  } else if (!window.__rf_lock) {
    render();
  }
}

function simulateNestedReply(post, parentComment, userReply, userText) {
  const cats = analyseCategories(userText + " " + parentComment.text);
  const kind = classifyQuickReply(userText);
  const e = randomFrom(EMOJIS);
  const base = kind
    ? quickReplyResponse(
        kind,
        { content: parentComment.text, categories: cats },
        userText
      )
    : craftComment(userText, cats);
  const text = (kind ? base : "Good point. " + base) + " " + e;
  const id = hash(text);
  if (!post.usedCommentIds.includes(id)) post.usedCommentIds.push(id);
  const replier = Math.random() < 0.7 ? parentComment.author : makePersona();
  const reply = newCommentObj(text, replier);
  parentComment.replies.push(reply);
  saveUpdate(post);
  const el = document.querySelector(
    '.comment[data-id="' + parentComment.id + '"] .replies'
  );
  if (el) {
    el.appendChild(renderComment(post, reply));
  } else if (!window.__rf_lock) {
    render();
  }
}

/* --------------- Likes and persistence --------------- */

function incrementCommentLike(post, c, likeCountEl, ev) {
  c.likes = (c.likes || 0) + 1;
  likeCountEl.textContent = String(c.likes);
  likeCountEl.classList.add("pop");
  setTimeout(() => likeCountEl.classList.remove("pop"), 220);
  const burst = document.createElement("div");
  burst.className = "like-burst";
  burst.textContent = "❤";
  const rect = ev.currentTarget.getBoundingClientRect();
  burst.style.left = ev.clientX - rect.left + "px";
  burst.style.top = ev.clientY - rect.top + "px";
  ev.currentTarget.closest(".comment").appendChild(burst);
  setTimeout(() => burst.remove(), 700);
  saveUpdate(post);
}

function saveUpdate(post) {
  const posts = loadPosts();
  const idx = posts.findIndex((p) => p.id === post.id);
  if (idx >= 0) posts[idx] = post;
  else posts.push(post);
  savePosts(posts);
}

/* --------------- Growth loop --------------- */

function growthTick() {
  const posts = loadPosts();
  let changed = false;
  posts.forEach((p) => {
    const elapsed = now() - (p.lastGrowthAt || p.createdAt);
    if (elapsed > 2000) {
      growPost(p, elapsed);
      changed = true;
    }
  });
  if (changed) savePosts(posts);
  render();
  computeActivityDeltas(loadPosts());
}

/* --------------- Boot --------------- */

function boot() {
  const postText = document.getElementById("postText");
  const minLikes = document.getElementById("minLikes");
  const minComments = document.getElementById("minComments");
  const postBtn = document.getElementById("postBtn");

  function submit() {
    const text = postText.value.trim();
    if (!text) return;
    const post = createPost(text, minLikes.value, minComments.value);
    if (post.likes < post.minLikes) post.likes = post.minLikes;
    saveUpdate(post);
    postText.value = "";
    render();
  }

  postBtn.addEventListener("click", submit);
  postText.addEventListener("keydown", (e) => {
    if (!e.isComposing && e.keyCode !== 229 && e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  });

  // notifications bell
  const notifBell = document.getElementById("notifBell");
  if (notifBell) {
    notifBell.addEventListener("click", () => {
      const posts = loadPosts();
      markAllSeen(posts);
    });
  }

  // delegated post delete
  const feed = document.getElementById("feed");
  feed.addEventListener("click", (e) => {
    const btn = e.target.closest(".post-delete-btn");
    if (!btn) return;
    const postEl = btn.closest("[data-id]");
    if (!postEl) return;
    const id = postEl.dataset.id;
    if (!confirm("Delete this post")) return;
    const posts = loadPosts().filter((p) => p.id !== id);
    savePosts(posts);
    // also clear seen counters for this post
    const seen = loadSeen();
    delete seen.likes[id];
    delete seen.comments[id];
    saveSeen(seen);
    render();
    computeActivityDeltas(loadPosts());
  });

  // apply offline growth since last visit
  const posts = loadPosts();
  posts.forEach((p) => {
    const elapsed = now() - (p.lastGrowthAt || p.createdAt);
    if (elapsed > 3000) growPost(p, elapsed);
  });
  savePosts(posts);
  render();

  // keep growing
  setInterval(growthTick, 3000);

  // mark seen when leaving tab
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      markAllSeen(loadPosts());
    }
  });
}

document.addEventListener("DOMContentLoaded", boot);
