"use client";

import { useState, useEffect } from "react";
import PostCard from "@/components/PostCard";
import UserAvatar from "@/components/UserAvatar";
import { fetchProfileById, fetchUserPosts, updateProfile } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatCount } from "@/lib/mockData";
import type { Post, User } from "@/lib/types";

const PROFILE_TABS = ["Posts", "Replies", "Reposts", "Likes"];

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function load() {
      setIsLoading(true);
      try {
        const [p, userPosts] = await Promise.all([
          fetchProfileById(user!.id),
          fetchUserPosts(user!.id),
        ]);
        if (p) {
          setProfile(p);
          setDisplayName(p.displayName);
          setBio(p.bio ?? "");
        }
        setPosts(userPosts);
      } catch (err) {
        console.error("Profile load error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [user]);

  async function handleSave() {
    if (!user) return;
    setIsSaving(true);
    try {
      await updateProfile(user.id, {
        display_name: displayName,
        bio,
      });
      setProfile((prev) => prev ? { ...prev, displayName, bio } : prev);
      setEditing(false);
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setIsSaving(false);
    }
  }

  const displayUser = profile ?? user;

  if (isLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-12)" }}>
        <div className="animate-spin" style={{ width: 32, height: 32, border: "3px solid var(--border)", borderTopColor: "var(--accent-purple)", borderRadius: "50%" }} />
      </div>
    );
  }

  return (
    <div className="feed-container">
      {/* Header */}
      <div
        style={{
          position: "sticky",
          top: 0,
          background: "var(--bg-overlay)",
          backdropFilter: "blur(12px)",
          zIndex: 10,
          borderBottom: "1px solid var(--border)",
          padding: "var(--space-3) var(--space-4)",
          display: "flex",
          alignItems: "center",
          gap: "var(--space-3)",
        }}
      >
        <h1 style={{ fontWeight: 700, fontSize: "var(--text-lg)" }}>My Profile</h1>
      </div>

      {/* Profile Hero */}
      {displayUser && (
        <div
          style={{
            background: "linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(236,72,153,0.1) 100%)",
            padding: "var(--space-6) var(--space-4)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "var(--space-4)" }}>
            <UserAvatar user={{ ...displayUser, displayName }} size="2xl" />
            {editing ? (
              <div style={{ display: "flex", gap: "var(--space-2)" }}>
                <button id="cancel-edit-btn" className="btn btn-outline btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                <button id="save-profile-btn" className="btn btn-primary btn-sm" onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save"}
                </button>
              </div>
            ) : (
              <button id="edit-profile-btn" className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>Edit Profile</button>
            )}
          </div>

          {editing ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <div>
                <label className="input-label">Display Name</label>
                <input id="edit-display-name" className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
              </div>
              <div>
                <label className="input-label">Bio</label>
                <textarea id="edit-bio" className="input" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} style={{ resize: "none" }} />
              </div>
            </div>
          ) : (
            <>
              <h2 style={{ fontWeight: 700, fontSize: "var(--text-xl)", marginBottom: 2 }}>
                {displayName || displayUser.displayName}
              </h2>
              <p style={{ color: "var(--text-muted)", fontSize: "var(--text-sm)", marginBottom: "var(--space-3)" }}>
                @{displayUser.username}
              </p>
              {(bio || displayUser.bio) && (
                <p style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)", marginBottom: "var(--space-4)" }}>
                  {bio || displayUser.bio}
                </p>
              )}
              <div style={{ display: "flex", gap: "var(--space-6)" }}>
                {[
                  { label: "Posts", value: posts.length },
                  { label: "Followers", value: displayUser.followersCount },
                  { label: "Following", value: displayUser.followingCount },
                ].map((stat) => (
                  <div key={stat.label} className="stat-item">
                    <div className="stat-value">{formatCount(stat.value)}</div>
                    <div className="stat-label">{stat.label}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Tabs */}
      <div style={{ position: "sticky", top: 52, background: "var(--bg-overlay)", backdropFilter: "blur(12px)", zIndex: 9 }}>
        <div className="tabs">
          {PROFILE_TABS.map((tab, i) => (
            <button key={tab} id={`profile-tab-${tab.toLowerCase()}`} className={`tab ${activeTab === i ? "active" : ""}`} onClick={() => setActiveTab(i)}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Posts tab */}
      {activeTab === 0 && (
        <div>
          {posts.length === 0 ? (
            <div style={{ padding: "var(--space-12)", textAlign: "center", color: "var(--text-muted)" }}>
              <p style={{ fontSize: "var(--text-2xl)" }}>✍️</p>
              <p style={{ fontWeight: 600, marginTop: "var(--space-2)" }}>No posts yet</p>
              <p style={{ fontSize: "var(--text-sm)", marginTop: "var(--space-2)" }}>Start sharing your thoughts!</p>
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
