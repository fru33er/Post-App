// ================================================
// Post App — Mock Data
// ================================================

import type { User, Post, Notification } from "./types";

export const MOCK_ME: User = {
  id: "me",
  username: "yourhandle",
  displayName: "You",
  bio: "Living in the present moment ✨",
  avatarColor: "#7C3AED",
  isVerified: false,
  followersCount: 128,
  followingCount: 94,
  postsCount: 42,
  createdAt: "2024-01-15T00:00:00Z",
};

export const MOCK_USERS: User[] = [
  {
    id: "u1",
    username: "lunawrites",
    displayName: "Luna ✨",
    bio: "writer. dreamer. coffee addict ☕ she/her",
    avatarColor: "#EC4899",
    isVerified: true,
    followersCount: 48200,
    followingCount: 310,
    postsCount: 891,
    website: "lunawriting.co",
    createdAt: "2023-06-01T00:00:00Z",
    isFollowing: true,
  },
  {
    id: "u2",
    username: "devbyryan",
    displayName: "Ryan Dev 🚀",
    bio: "full-stack dev | building cool stuff | open source enjoyer",
    avatarColor: "#2563EB",
    isVerified: false,
    followersCount: 12500,
    followingCount: 450,
    postsCount: 1200,
    createdAt: "2023-03-15T00:00:00Z",
    isFollowing: true,
  },
  {
    id: "u3",
    username: "aestheticara",
    displayName: "ara 🌸",
    bio: "design / art / vibes | portfolio 👇",
    avatarColor: "#7C3AED",
    isVerified: true,
    followersCount: 234000,
    followingCount: 128,
    postsCount: 3400,
    createdAt: "2022-11-20T00:00:00Z",
    isFollowing: false,
  },
  {
    id: "u4",
    username: "kaizenkai",
    displayName: "Kai 🔥",
    bio: "entrepreneur. 23. building things that matter.",
    avatarColor: "#F59E0B",
    isVerified: false,
    followersCount: 8900,
    followingCount: 780,
    postsCount: 560,
    createdAt: "2023-09-10T00:00:00Z",
    isFollowing: false,
  },
  {
    id: "u5",
    username: "noahs.thoughts",
    displayName: "noah 🎸",
    bio: "music theory | philosophy | chaotic neutral",
    avatarColor: "#22C55E",
    isVerified: false,
    followersCount: 3200,
    followingCount: 220,
    postsCount: 289,
    createdAt: "2024-01-05T00:00:00Z",
    isFollowing: true,
  },
  {
    id: "u6",
    username: "zara.creates",
    displayName: "Zara Creates 🎨",
    bio: "digital artist | commissions open | she/they",
    avatarColor: "#EC4899",
    isVerified: true,
    followersCount: 89000,
    followingCount: 450,
    postsCount: 2100,
    createdAt: "2022-08-01T00:00:00Z",
    isFollowing: false,
  },
];

export const MOCK_POSTS: Post[] = [
  {
    id: "p1",
    author: MOCK_USERS[0],
    content:
      "okay so i've been thinking about this a lot — why do we romanticize being busy? like genuinely. we wear exhaustion like a badge of honor and call it ambition but at what point do we just admit we're running from something 💀\n\nthread below 🧵",
    likeCount: 2841,
    replyCount: 148,
    repostCount: 612,
    isLiked: true,
    isReposted: false,
    createdAt: "2026-06-09T06:00:00Z",
  },
  {
    id: "p2",
    author: MOCK_USERS[1],
    content:
      "just shipped a feature that took me 2 weeks of debugging in 3 lines of code. the 2 weeks were necessary. don't let anyone tell you debugging is wasted time — it's the only way to actually understand a system.",
    likeCount: 1204,
    replyCount: 89,
    repostCount: 341,
    isLiked: false,
    isReposted: false,
    createdAt: "2026-06-09T05:30:00Z",
  },
  {
    id: "p3",
    author: MOCK_USERS[2],
    content: "dropped a new illustration 🌸 took me 40+ hours but honestly so happy with how it turned out",
    imageUrls: ["/api/placeholder/600/400"],
    likeCount: 15600,
    replyCount: 312,
    repostCount: 2100,
    isLiked: true,
    isReposted: true,
    createdAt: "2026-06-09T04:00:00Z",
  },
  {
    id: "p4",
    author: MOCK_USERS[3],
    content:
      "hot take: the best business advice isn't 'hustle harder'. it's 'get really good at saying no'. your time is the only non-renewable resource you have. treat it like one.",
    likeCount: 4200,
    replyCount: 203,
    repostCount: 980,
    isLiked: false,
    isReposted: false,
    createdAt: "2026-06-09T03:00:00Z",
  },
  {
    id: "p5",
    author: MOCK_USERS[4],
    content:
      "why does every jazz chord sound simultaneously sad, hopeful, and like you're in an elevator in 1987? asking for a friend (the friend is me, i've been listening to bill evans for 4 hours)",
    likeCount: 892,
    replyCount: 67,
    repostCount: 145,
    isLiked: false,
    isReposted: false,
    createdAt: "2026-06-08T22:00:00Z",
  },
  {
    id: "p6",
    author: MOCK_USERS[5],
    content:
      "commission slots are OPEN 🎨✨ DMs are open! Starting at $45 for busts, $80 for full body. Examples in my profile. i only have 5 slots so first come first served fr",
    imageUrls: ["/api/placeholder/600/300", "/api/placeholder/600/300"],
    likeCount: 3100,
    replyCount: 420,
    repostCount: 1200,
    isLiked: false,
    isReposted: false,
    createdAt: "2026-06-08T20:00:00Z",
  },
  {
    id: "p7",
    author: MOCK_USERS[0],
    content:
      "the way gen z communicates is genuinely fascinating from a linguistics perspective. the ironic sincerity, the reclaimed cringe, the way 'i'm literally crying' means 'that's mildly amusing' — we've built an entire meta-language for navigating emotional authenticity in a world that punishes vulnerability",
    likeCount: 7800,
    replyCount: 456,
    repostCount: 2300,
    isLiked: true,
    isReposted: false,
    createdAt: "2026-06-08T18:00:00Z",
  },
  {
    id: "p8",
    author: MOCK_USERS[1],
    content:
      "reminder that 'senior developer' doesn't mean 'knows everything' — it means 'has made enough mistakes to know which questions to ask'. still googling basic syntax after 8 years. that's normal. embrace it.",
    likeCount: 9200,
    replyCount: 278,
    repostCount: 3400,
    isLiked: false,
    isReposted: true,
    createdAt: "2026-06-08T14:00:00Z",
  },
];

export const MOCK_EXPLORE_POSTS: Post[] = [
  ...MOCK_POSTS.slice(2, 6),
  {
    id: "pe1",
    author: MOCK_USERS[2],
    content:
      "color theory tip nobody talks about: warm shadows make your art feel alive. most beginners paint shadows as just darker versions of the base color — add a tiny bit of red/orange to your shadow and watch it pop 🎨",
    likeCount: 22000,
    replyCount: 890,
    repostCount: 5600,
    isLiked: false,
    isReposted: false,
    createdAt: "2026-06-07T10:00:00Z",
  },
  {
    id: "pe2",
    author: MOCK_USERS[3],
    content:
      "i raised my first $100k at 21 with zero connections by doing one thing: genuinely solving problems for free for 6 months before asking for anything. relationships built on value, not networking events.",
    likeCount: 18900,
    replyCount: 1200,
    repostCount: 7800,
    isLiked: false,
    isReposted: false,
    createdAt: "2026-06-07T08:00:00Z",
  },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    type: "like",
    actor: MOCK_USERS[2],
    post: MOCK_POSTS[0],
    read: false,
    createdAt: "2026-06-09T07:30:00Z",
  },
  {
    id: "n2",
    type: "follow",
    actor: MOCK_USERS[3],
    read: false,
    createdAt: "2026-06-09T07:00:00Z",
  },
  {
    id: "n3",
    type: "reply",
    actor: MOCK_USERS[1],
    post: MOCK_POSTS[0],
    read: false,
    createdAt: "2026-06-09T06:45:00Z",
  },
  {
    id: "n4",
    type: "repost",
    actor: MOCK_USERS[0],
    post: MOCK_POSTS[3],
    read: true,
    createdAt: "2026-06-09T05:00:00Z",
  },
  {
    id: "n5",
    type: "like",
    actor: MOCK_USERS[4],
    post: MOCK_POSTS[1],
    read: true,
    createdAt: "2026-06-08T22:00:00Z",
  },
  {
    id: "n6",
    type: "mention",
    actor: MOCK_USERS[5],
    post: MOCK_POSTS[4],
    read: true,
    createdAt: "2026-06-08T18:00:00Z",
  },
];

export const TRENDING_TOPICS = [
  { tag: "webdev", postCount: "24.1K" },
  { tag: "genzdialogue", postCount: "18.5K" },
  { tag: "artprocess", postCount: "12.3K" },
  { tag: "buildinpublic", postCount: "9.8K" },
  { tag: "coffeeandcode", postCount: "7.2K" },
];

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return `${diffSecs}s`;
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}
