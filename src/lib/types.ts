// ================================================
// Post App — TypeScript Types
// ================================================

export interface User {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl?: string;
  avatarColor?: string;
  isVerified: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  website?: string;
  createdAt: string;
  isFollowing?: boolean;
}

export interface Post {
  id: string;
  author: User;
  content: string;
  imageUrls?: string[];
  replyTo?: string;
  repostOf?: Post;
  likeCount: number;
  replyCount: number;
  repostCount: number;
  isLiked: boolean;
  isReposted: boolean;
  createdAt: string;
  replies?: Post[];
}

export interface Notification {
  id: string;
  type: "like" | "reply" | "follow" | "repost" | "mention";
  actor: User;
  post?: Post;
  read: boolean;
  createdAt: string;
}

export interface AuthUser extends User {
  email: string;
}
