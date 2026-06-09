"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import PostCard from "@/components/PostCard";
import PostComposer from "@/components/PostComposer";
import UserAvatar from "@/components/UserAvatar";
import { fetchPostById, fetchPostReplies, fetchProfile, checkIsFollowing, followUser, unfollowUser, fetchUserPosts } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatRelativeTime, formatCount } from "@/lib/mockData";
import type { Post, User } from "@/lib/types";

const PROFILE_TABS = ["Posts", "Replies", "Likes"];

export default function UserProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user: me } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const isOwnProfile = me?.username === username;

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const [p, userPosts] = await Promise.all([
          fetchProfile(username),
          fetchProfile(username).then((p) => p ? fetchUserPosts(p.id) : []),
        ]);
        setProfile(p);
        setPosts(userPosts);
        if (me && p && !isOwnProfile) {
          const following = await checkIsFollowing(me.id, p.id);
          setIsFollowing(following);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [username, me]);

  async function toggleFollow() {
    if (!me || !profile) return;
    const newState = !isFollowing;
    setIsFollowing(newState);
    try {
      if (newState) await followUser(me.id, profile.id);
      else await unfollowUser(me.id, profile.id);
      setProfile((prev) => prev ? {
        ...prev,
        followersCount: prev.followersCount + (newState ? 1 : -1),
      } : prev);
    } catch {
      setIsFollowing(!newState);
    }
  }

  if (isLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-12)" }}>
        <div className="animate-spin" style={{ width: 32, height: 32, border: "3px solid var(--border)", borderTopColor: "var(--accent-purple)", borderRadius: "50%" }} />
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={{ padding: "var(--space-12)", textAlign: "center", color: "var(--text-muted)" }}>
        <p style={{ fontSize: "var(--text-3xl)" }}>🔍</p>
        <p style={{ fontWeight: 600, marginTop: "var(--space-3)" }}>User not found</p>
        <Link href="/home"><button className="btn btn-primary" style={{ marginTop: "var(--space-4)" }}>Go Home</button></Link>
      </div>
    );
  }

  return (
    <div className="feed-container">
      {/* Header */}
      <div
        style={{
          position: "sticky", top: 0,
          background: "var(--bg-overlay)", backdropFilter: "blur(12px)",
          zIndex: 10, borderBottom: "1px solid var(--border)",
          padding: "var(--space-3) var(--space-4)",
          display: "flex", alignItems: "center", gap: "var(--space-3)",
        }}
      >
        <button onClick={() => router.back()} className="btn btn-ghost btn-icon" aria-label="Back">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 style={{ fontWeight: 700, fontSize: "var(--text-base)", lineHeight: 1.2 }}>{profile.displayName}</h1>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)" }}>{formatCount(profile.postsCount)} posts</p>
        </div>
      </div>

      {/* Profile Hero */}
      <div style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(236,72,153,0.1) 100%)", padding: "var(--space-6) var(--space-4)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "var(--space-4)" }}>
          <UserAvatar user={profile} size="2xl" />
          {isOwnProfile ? (
            <Link href="/profile">
              <button className="btn btn-outline btn-sm">Edit Profile</button>
            </Link>
          ) : (
            <button
              id={`follow-profile-btn-${profile.username}`}
              className={`follow-btn ${isFollowing ? "following" : "not-following"}`}
              onClick={toggleFollow}
            >
              {isFollowing ? "Following" : "Follow"}
            </button>
          )}
        </div>

        <h2 style={{ fontWeight: 700, fontSize: "var(--text-xl)", marginBottom: 2 }}>
          {profile.displayName}
          {profile.isVerified && (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ display: "inline", marginLeft: 6, verticalAlign: "middle" }}>
              <circle cx="12" cy="12" r="10" fill="#60A5FA" />
              <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: "var(--text-sm)", marginBottom: "var(--space-3)" }}>@{profile.username}</p>
        {profile.bio && <p style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)", marginBottom: "var(--space-4)", lineHeight: 1.6 }}>{profile.bio}</p>}
        {profile.website && (
          <a href={profile.website.startsWith("http") ? profile.website : `https://${profile.website}`} target="_blank" rel="noopener noreferrer"
            style={{ fontSize: "var(--text-sm)", color: "#60A5FA", display: "flex", alignItems: "center", gap: 4, marginBottom: "var(--space-4)" }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
            {profile.website}
          </a>
        )}

        {/* Stats */}
        <div style={{ display: "flex", gap: "var(--space-6)" }}>
          {[{ label: "Posts", value: posts.length }, { label: "Followers", value: profile.followersCount }, { label: "Following", value: profile.followingCount }].map((s) => (
            <div key={s.label} className="stat-item">
              <div className="stat-value">{formatCount(s.value)}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ position: "sticky", top: 52, background: "var(--bg-overlay)", backdropFilter: "blur(12px)", zIndex: 9 }}>
        <div className="tabs">
          {PROFILE_TABS.map((tab, i) => (
            <button key={tab} id={`profile-tab-${tab.toLowerCase()}`} className={`tab ${activeTab === i ? "active" : ""}`} onClick={() => setActiveTab(i)}>{tab}</button>
          ))}
        </div>
      </div>

      {/* Content */}
      {activeTab === 0 && (
        <div>
          {posts.length === 0 ? (
            <div style={{ padding: "var(--space-12)", textAlign: "center", color: "var(--text-muted)" }}>
              <p style={{ fontSize: "var(--text-2xl)" }}>✍️</p>
              <p style={{ fontWeight: 600, marginTop: "var(--space-2)" }}>No posts yet</p>
            </div>
          ) : (
            posts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}
      {activeTab !== 0 && (
        <div style={{ padding: "var(--space-12)", textAlign: "center", color: "var(--text-muted)" }}>
          <p style={{ fontSize: "var(--text-2xl)" }}>🌿</p>
          <p style={{ fontWeight: 600, marginTop: "var(--space-2)" }}>Coming soon</p>
        </div>
      )}
    </div>
  );
}
