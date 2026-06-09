// ================================================
// Post App — Supabase Data API Layer
// ================================================

import { createClient } from "./supabase/client";
import type { Post, User, Notification } from "./types";

// ---- Type helpers ----
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapProfile(row: any): User {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    bio: row.bio ?? "",
    avatarUrl: row.avatar_url ?? undefined,
    avatarColor: "#7C3AED",
    isVerified: row.is_verified ?? false,
    followersCount: row.followers_count ?? 0,
    followingCount: row.following_count ?? 0,
    postsCount: row.posts_count ?? 0,
    website: row.website ?? undefined,
    createdAt: row.created_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapPost(row: any, currentUserId?: string): Post {
  return {
    id: row.id,
    author: mapProfile(row.profiles ?? row.author),
    content: row.content,
    imageUrls: row.image_urls ?? [],
    replyTo: row.reply_to ?? undefined,
    repostOf: row.repost_of_post
      ? mapPost(row.repost_of_post, currentUserId)
      : undefined,
    likeCount: row.like_count ?? 0,
    replyCount: row.reply_count ?? 0,
    repostCount: row.repost_count ?? 0,
    isLiked: row.is_liked ?? false,
    isReposted: row.is_reposted ?? false,
    createdAt: row.created_at,
  };
}

// ---- POSTS ----

export async function fetchHomeFeed(
  currentUserId: string,
  tab: "foryou" | "following" = "foryou",
  page = 0,
  pageSize = 20
): Promise<Post[]> {
  const supabase = createClient();

  let query = supabase
    .from("posts")
    .select(
      `
      id,
      author_id,
      content,
      image_urls,
      reply_to,
      repost_of,
      like_count,
      reply_count,
      repost_count,
      created_at,
      profiles!author_id(*),
      likes!left(user_id)
    `
    )
    .is("reply_to", null)
    .order("created_at", { ascending: false })
    .range(page * pageSize, (page + 1) * pageSize - 1);

  if (tab === "following") {
    const { data: follows } = await supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", currentUserId);

    const followingIds = (follows ?? []).map((f) => f.following_id);
    if (followingIds.length === 0) return [];
    query = query.in("author_id", followingIds);
  }

  const { data, error } = await query;
  if (error) {
    console.error("fetchHomeFeed error:", error.message, error.details, error.hint);
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => {
    const isLiked = Array.isArray(row.likes)
      ? row.likes.some((l: { user_id: string }) => l.user_id === currentUserId)
      : false;
    return mapPost({ ...row, is_liked: isLiked, author: row.profiles });
  });
}

export async function fetchExploreFeed(page = 0, pageSize = 20): Promise<Post[]> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("get_explore_feed", {
    limit_count: pageSize,
    offset_count: page * pageSize,
  });

  if (error) {
    console.error("fetchExploreFeed error:", error.message, error.details);
    throw new Error(error.message);
  }
  if (!data || data.length === 0) return [];

  const authorIds = [...new Set((data as { author_id: string }[]).map((p) => p.author_id))] as string[];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .in("id", authorIds);

  const profileMap = Object.fromEntries(
    (profiles ?? []).map((p) => [p.id, p])
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[]).map((row) =>
    mapPost({ ...row, author: profileMap[row.author_id] ?? { id: row.author_id, username: "unknown", display_name: "Unknown" } })
  );
}

export async function createPost(
  authorId: string,
  content: string,
  imageUrls: string[] = [],
  replyTo?: string,
  repostOf?: string
): Promise<Post> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("posts")
    .insert({
      author_id: authorId,
      content,
      image_urls: imageUrls,
      reply_to: replyTo ?? null,
      repost_of: repostOf ?? null,
    })
    .select(`id, author_id, content, image_urls, reply_to, repost_of, like_count, reply_count, repost_count, created_at, profiles!author_id(*)`)
    .single();

  if (error) {
    console.error("createPost error:", error.message, error.details, error.hint);
    throw new Error(error.message);
  }
  return mapPost({ ...data, author: data.profiles });
}

export async function uploadPostImages(
  userId: string,
  files: File[]
): Promise<string[]> {
  const supabase = createClient();
  const urls: string[] = [];

  for (const file of files) {
    const ext = file.name.split(".").pop();
    const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("post-images")
      .upload(path, file);

    if (error) throw error;

    const { data } = supabase.storage
      .from("post-images")
      .getPublicUrl(path);

    urls.push(data.publicUrl);
  }

  return urls;
}

// ---- LIKES ----

export async function likePost(userId: string, postId: string): Promise<void> {
  const supabase = createClient();
  await supabase.from("likes").insert({ user_id: userId, post_id: postId });
}

export async function unlikePost(userId: string, postId: string): Promise<void> {
  const supabase = createClient();
  await supabase
    .from("likes")
    .delete()
    .match({ user_id: userId, post_id: postId });
}

// ---- FOLLOWS ----

export async function followUser(followerId: string, followingId: string): Promise<void> {
  const supabase = createClient();
  await supabase
    .from("follows")
    .insert({ follower_id: followerId, following_id: followingId });
}

export async function unfollowUser(followerId: string, followingId: string): Promise<void> {
  const supabase = createClient();
  await supabase
    .from("follows")
    .delete()
    .match({ follower_id: followerId, following_id: followingId });
}

export async function checkIsFollowing(
  followerId: string,
  followingId: string
): Promise<boolean> {
  const supabase = createClient();
  const { data } = await supabase
    .from("follows")
    .select("follower_id")
    .match({ follower_id: followerId, following_id: followingId })
    .single();
  return !!data;
}

// ---- PROFILES ----

export async function fetchProfile(username: string): Promise<User | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();
  if (error || !data) return null;
  return mapProfile(data);
}

export async function fetchProfileById(id: string): Promise<User | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();
  if (error || !data) return null;
  return mapProfile(data);
}

export async function updateProfile(
  id: string,
  updates: { display_name?: string; bio?: string; website?: string; avatar_url?: string }
): Promise<void> {
  const supabase = createClient();
  await supabase.from("profiles").update(updates).eq("id", id);
}

export async function fetchUserPosts(authorId: string): Promise<Post[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(`id, author_id, content, image_urls, reply_to, repost_of, like_count, reply_count, repost_count, created_at, profiles!author_id(*)`)
    .eq("author_id", authorId)
    .is("reply_to", null)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("fetchUserPosts error:", error.message, error.details);
    throw new Error(error.message);
  }
  return (data ?? []).map((row) =>
    mapPost({ ...row, author: row.profiles })
  );
}

export async function fetchSuggestedUsers(currentUserId: string): Promise<User[]> {
  const supabase = createClient();

  // Get following ids to exclude
  const { data: follows } = await supabase
    .from("follows")
    .select("following_id")
    .eq("follower_id", currentUserId);

  const followingIds = (follows ?? []).map((f) => f.following_id);
  followingIds.push(currentUserId); // exclude self

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .not("id", "in", `(${followingIds.join(",")})`)
    .order("followers_count", { ascending: false })
    .limit(10);

  if (error) return [];
  return (data ?? []).map(mapProfile);
}

// ---- NOTIFICATIONS ----

export async function fetchNotifications(userId: string): Promise<Notification[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select(
      `
      id,
      type,
      read,
      created_at,
      actor:profiles!actor_id(*),
      post:posts(id, content, image_urls, profiles!author_id(*))
    `
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("fetchNotifications error:", error.message, error.details);
    throw new Error(error.message);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((row: any) => ({
    id: row.id,
    type: row.type as Notification["type"],
    actor: mapProfile(row.actor),
    post: row.post
      ? mapPost({
          ...row.post,
          author: Array.isArray(row.post.profiles)
            ? row.post.profiles[0]
            : row.post.profiles,
        })
      : undefined,
    read: row.read,
    createdAt: row.created_at,
  }));
}

export async function markNotificationRead(id: string): Promise<void> {
  const supabase = createClient();
  await supabase.from("notifications").update({ read: true }).eq("id", id);
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const supabase = createClient();
  await supabase
    .from("notifications")
    .update({ read: true })
    .eq("user_id", userId)
    .eq("read", false);
}

export async function fetchTrendingTopics() {
  // For now return static data until we build a proper trending system
  return [
    { tag: "webdev", postCount: "24.1K" },
    { tag: "genzdialogue", postCount: "18.5K" },
    { tag: "artprocess", postCount: "12.3K" },
    { tag: "buildinpublic", postCount: "9.8K" },
    { tag: "coffeeandcode", postCount: "7.2K" },
  ];
}

// ---- THREAD DETAIL ----

export async function fetchPostById(postId: string, currentUserId?: string): Promise<Post | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(`id, author_id, content, image_urls, reply_to, repost_of, like_count, reply_count, repost_count, created_at, profiles!author_id(*), likes!left(user_id)`)
    .eq("id", postId)
    .single();

  if (error) {
    console.error("fetchPostById error:", error.message);
    return null;
  }

  const isLiked = currentUserId
    ? Array.isArray(data.likes) && data.likes.some((l: { user_id: string }) => l.user_id === currentUserId)
    : false;

  return mapPost({ ...data, is_liked: isLiked, author: data.profiles });
}

export async function fetchPostReplies(postId: string, currentUserId?: string): Promise<Post[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(`id, author_id, content, image_urls, reply_to, repost_of, like_count, reply_count, repost_count, created_at, profiles!author_id(*), likes!left(user_id)`)
    .eq("reply_to", postId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("fetchPostReplies error:", error.message);
    return [];
  }

  return (data ?? []).map((row) => {
    const isLiked = currentUserId
      ? Array.isArray(row.likes) && row.likes.some((l: { user_id: string }) => l.user_id === currentUserId)
      : false;
    return mapPost({ ...row, is_liked: isLiked, author: row.profiles });
  });
}

