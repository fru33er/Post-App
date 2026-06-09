"use client";

import { useState, useEffect, useCallback } from "react";
import PostCard from "@/components/PostCard";
import PostComposer from "@/components/PostComposer";
import { fetchHomeFeed } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Post } from "@/lib/types";

const TABS = ["For You", "Following"];

export default function HomePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadFeed = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const tab = activeTab === 1 ? "following" : "foryou";
      const data = await fetchHomeFeed(user.id, tab);
      setPosts(data);
    } catch (err) {
      console.error("Failed to load feed:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user, activeTab]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  function handleNewPost() {
    // Reload feed to show the new post
    loadFeed();
  }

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
        }}
      >
        <div style={{ padding: "var(--space-4) var(--space-4) 0" }}>
          <h1 className="logo" style={{ fontSize: "var(--text-xl)", marginBottom: "var(--space-3)" }}>
            Post.
          </h1>
        </div>
        <div className="tabs">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              id={`home-tab-${tab.toLowerCase().replace(" ", "-")}`}
              className={`tab ${activeTab === i ? "active" : ""}`}
              onClick={() => setActiveTab(i)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Composer */}
      <div style={{ borderBottom: "1px solid var(--border)" }}>
        <PostComposer
          compact
          onPost={handleNewPost}
          placeholder="What's happening?"
        />
      </div>

      {/* Feed */}
      {isLoading ? (
        <div style={{ padding: "var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          {[...Array(5)].map((_, i) => (
            <PostSkeleton key={i} />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div style={{ padding: "var(--space-12)", textAlign: "center", color: "var(--text-muted)" }}>
          <p style={{ fontSize: "var(--text-2xl)", marginBottom: "var(--space-2)" }}>🌱</p>
          <p style={{ fontWeight: 600 }}>Nothing here yet</p>
          <p style={{ fontSize: "var(--text-sm)", marginTop: "var(--space-2)" }}>
            {activeTab === 1 ? "Follow more people to see their posts here!" : "Be the first to post!"}
          </p>
        </div>
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} />)
      )}
    </div>
  );
}

function PostSkeleton() {
  return (
    <div style={{ display: "flex", gap: "var(--space-3)", padding: "var(--space-4)" }}>
      <div className="skeleton" style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
        <div className="skeleton" style={{ height: 14, width: "30%", borderRadius: 4 }} />
        <div className="skeleton" style={{ height: 14, width: "80%", borderRadius: 4 }} />
        <div className="skeleton" style={{ height: 14, width: "60%", borderRadius: 4 }} />
      </div>
    </div>
  );
}
