"use client";

import { useState, useEffect } from "react";
import PostCard from "@/components/PostCard";
import UserAvatar from "@/components/UserAvatar";
import { fetchExploreFeed, fetchSuggestedUsers, fetchTrendingTopics, followUser, unfollowUser } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Post, User } from "@/lib/types";

const TABS = ["For You", "Trending", "People"];

export default function ExplorePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [explorePosts, setExplorePosts] = useState<Post[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<User[]>([]);
  const [trending, setTrending] = useState<{ tag: string; postCount: string }[]>([]);
  const [following, setFollowing] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const [posts, topics] = await Promise.all([
          fetchExploreFeed(),
          fetchTrendingTopics(),
        ]);
        setExplorePosts(posts);
        setTrending(topics);

        if (user) {
          const users = await fetchSuggestedUsers(user.id);
          setSuggestedUsers(users);
        }
      } catch (err) {
        console.error("Explore load error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [user]);

  async function toggleFollow(targetUser: User) {
    if (!user) return;
    const isNowFollowing = !following[targetUser.id];
    setFollowing((prev) => ({ ...prev, [targetUser.id]: isNowFollowing }));
    try {
      if (isNowFollowing) {
        await followUser(user.id, targetUser.id);
      } else {
        await unfollowUser(user.id, targetUser.id);
      }
    } catch {
      // Rollback on error
      setFollowing((prev) => ({ ...prev, [targetUser.id]: !isNowFollowing }));
    }
  }

  const filteredUsers = suggestedUsers.filter(
    (u) =>
      searchQuery === "" ||
      u.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="feed-container">
      {/* Sticky Header */}
      <div
        style={{
          position: "sticky",
          top: 0,
          background: "var(--bg-overlay)",
          backdropFilter: "blur(12px)",
          zIndex: 10,
          borderBottom: "1px solid var(--border)",
          padding: "var(--space-4)",
        }}
      >
        <h1 style={{ fontWeight: 700, fontSize: "var(--text-lg)", marginBottom: "var(--space-3)" }}>
          Explore
        </h1>
        <div style={{ position: "relative" }}>
          <svg
            width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            id="explore-search-input"
            className="input"
            type="search"
            placeholder="Search Post..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: 38 }}
          />
        </div>
        <div className="tabs" style={{ marginTop: "var(--space-3)", marginLeft: "calc(-1 * var(--space-4))", marginRight: "calc(-1 * var(--space-4))" }}>
          {TABS.map((tab, i) => (
            <button
              key={tab}
              id={`explore-tab-${tab.toLowerCase()}`}
              className={`tab ${activeTab === i ? "active" : ""}`}
              onClick={() => setActiveTab(i)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* For You */}
      {activeTab === 0 && (
        <div>
          <div style={{ padding: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--border)" }}>
            <span style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)" }}>
              ✨ Algorithmically curated for you
            </span>
          </div>
          {isLoading ? (
            <div style={{ padding: "var(--space-4)", color: "var(--text-muted)", textAlign: "center" }}>Loading...</div>
          ) : explorePosts.length === 0 ? (
            <div style={{ padding: "var(--space-12)", textAlign: "center", color: "var(--text-muted)" }}>
              <p style={{ fontSize: "var(--text-2xl)" }}>✨</p>
              <p style={{ fontWeight: 600, marginTop: "var(--space-2)" }}>No posts yet</p>
              <p style={{ fontSize: "var(--text-sm)", marginTop: "var(--space-1)" }}>Be the first to post something!</p>
            </div>
          ) : (
            explorePosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {/* Trending */}
      {activeTab === 1 && (
        <div style={{ padding: "var(--space-4)" }}>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginBottom: "var(--space-4)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
            Trending topics
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {trending.map((topic, i) => (
              <div
                key={topic.tag}
                className="trending-card"
                id={`trending-${topic.tag}`}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    <span style={{ fontSize: "var(--text-sm)", color: "var(--text-muted)", fontWeight: 600, width: 20 }}>#{i + 1}</span>
                    <span style={{ fontWeight: 700, fontSize: "var(--text-sm)" }}>#{topic.tag}</span>
                  </div>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginTop: 2, marginLeft: 28 }}>
                    {topic.postCount} posts
                  </p>
                </div>
                <div style={{ background: "var(--gradient)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontSize: "var(--text-xl)" }}>
                  {["🔥", "💬", "🎨", "🚀", "☕"][i]}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* People */}
      {activeTab === 2 && (
        <div style={{ padding: "var(--space-4)" }}>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginBottom: "var(--space-4)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
            Suggested for you
          </p>
          {isLoading ? (
            <div style={{ color: "var(--text-muted)", textAlign: "center" }}>Loading...</div>
          ) : filteredUsers.length === 0 ? (
            <div style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-8)" }}>
              <p>No users found.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {filteredUsers.map((u) => {
                const isFollowing = following[u.id] ?? false;
                return (
                  <div
                    key={u.id}
                    id={`user-card-${u.username}`}
                    style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", padding: "var(--space-3)", borderRadius: "var(--radius-lg)", background: "var(--bg-elevated)" }}
                  >
                    <UserAvatar user={u} size="md" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <span style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>{u.displayName}</span>
                        {u.isVerified && (
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" fill="#60A5FA" />
                            <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </div>
                      <p style={{ color: "var(--text-muted)", fontSize: "var(--text-xs)" }}>@{u.username}</p>
                      {u.bio && (
                        <p className="line-clamp-3" style={{ fontSize: "var(--text-xs)", color: "var(--text-secondary)", marginTop: 2 }}>
                          {u.bio}
                        </p>
                      )}
                    </div>
                    <button
                      id={`follow-btn-${u.username}`}
                      className={`follow-btn ${isFollowing ? "following" : "not-following"}`}
                      onClick={() => toggleFollow(u)}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
