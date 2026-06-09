"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import UserAvatar from "@/components/UserAvatar";
import { useAuth } from "@/context/AuthContext";
import { updateProfile } from "@/lib/api";

type Section = "account" | "appearance" | "notifications" | "privacy";

const SECTIONS: { id: Section; label: string; icon: React.ReactNode }[] = [
  {
    id: "account",
    label: "Account",
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  },
  {
    id: "appearance",
    label: "Appearance",
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>,
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
  },
  {
    id: "privacy",
    label: "Privacy & Safety",
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  },
];

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<Section>("account");
  const [theme, setTheme] = useState<"dark" | "light">(
    typeof document !== "undefined"
      ? (document.documentElement.getAttribute("data-theme") as "dark" | "light") ?? "dark"
      : "dark"
  );

  // Account fields
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [website, setWebsite] = useState(user?.website ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // Notification prefs (local only for now)
  const [notifPrefs, setNotifPrefs] = useState({
    likes: true,
    replies: true,
    follows: true,
    reposts: true,
  });

  function toggleTheme(t: "dark" | "light") {
    setTheme(t);
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem("post_theme", t);
  }

  async function handleSaveAccount() {
    if (!user) return;
    setIsSaving(true);
    setSaveMsg("");
    try {
      await updateProfile(user.id, { display_name: displayName, bio, website });
      setSaveMsg("✓ Saved successfully");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch {
      setSaveMsg("✗ Failed to save. Try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    router.push("/auth/login");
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
        <button onClick={() => router.back()} className="btn btn-ghost btn-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        </button>
        <h1 style={{ fontWeight: 700, fontSize: "var(--text-lg)" }}>Settings</h1>
      </div>

      <div style={{ display: "flex", minHeight: "calc(100vh - 52px)" }}>
        {/* Sidebar */}
        <div
          style={{
            width: 220,
            borderRight: "1px solid var(--border)",
            padding: "var(--space-4) var(--space-2)",
            flexShrink: 0,
          }}
        >
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              id={`settings-${s.id}`}
              onClick={() => setActiveSection(s.id)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "var(--space-3)",
                padding: "var(--space-3)",
                borderRadius: "var(--radius-lg)",
                background: activeSection === s.id ? "var(--bg-elevated)" : "transparent",
                color: activeSection === s.id ? "var(--text-primary)" : "var(--text-secondary)",
                fontWeight: activeSection === s.id ? 600 : 500,
                fontSize: "var(--text-sm)",
                textAlign: "left",
                transition: "all var(--transition-fast)",
                marginBottom: "var(--space-1)",
              }}
            >
              {s.icon}
              {s.label}
            </button>
          ))}

          <div style={{ borderTop: "1px solid var(--border)", marginTop: "var(--space-4)", paddingTop: "var(--space-4)" }}>
            <button
              id="settings-logout-btn"
              onClick={handleLogout}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "var(--space-3)",
                padding: "var(--space-3)",
                borderRadius: "var(--radius-lg)",
                color: "var(--error)",
                fontWeight: 500,
                fontSize: "var(--text-sm)",
                transition: "all var(--transition-fast)",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              Log Out
            </button>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: "var(--space-6) var(--space-6)", maxWidth: 560 }}>

          {/* Account */}
          {activeSection === "account" && (
            <div className="animate-fadeIn">
              <h2 style={{ fontWeight: 700, fontSize: "var(--text-xl)", marginBottom: "var(--space-6)" }}>Account</h2>

              {/* Avatar */}
              {user && (
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)", marginBottom: "var(--space-6)", padding: "var(--space-4)", background: "var(--bg-elevated)", borderRadius: "var(--radius-lg)" }}>
                  <UserAvatar user={user} size="xl" />
                  <div>
                    <p style={{ fontWeight: 600 }}>{user.displayName}</p>
                    <p style={{ color: "var(--text-muted)", fontSize: "var(--text-sm)" }}>@{user.username}</p>
                    <p style={{ color: "var(--text-muted)", fontSize: "var(--text-xs)", marginTop: 2 }}>{user.email}</p>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                <div>
                  <label className="input-label">Display Name</label>
                  <input id="settings-display-name" className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" />
                </div>
                <div>
                  <label className="input-label">Bio</label>
                  <textarea
                    id="settings-bio"
                    className="input"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell the world about yourself..."
                    rows={3}
                    style={{ resize: "none" }}
                  />
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginTop: 4 }}>{bio.length}/160</p>
                </div>
                <div>
                  <label className="input-label">Website</label>
                  <input id="settings-website" className="input" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://yoursite.com" />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                  <button
                    id="settings-save-btn"
                    className="btn btn-primary"
                    onClick={handleSaveAccount}
                    disabled={isSaving}
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>
                  {saveMsg && (
                    <span style={{ fontSize: "var(--text-sm)", color: saveMsg.startsWith("✓") ? "var(--success)" : "var(--error)" }}>
                      {saveMsg}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Appearance */}
          {activeSection === "appearance" && (
            <div className="animate-fadeIn">
              <h2 style={{ fontWeight: 700, fontSize: "var(--text-xl)", marginBottom: "var(--space-6)" }}>Appearance</h2>

              <div>
                <label className="input-label" style={{ marginBottom: "var(--space-3)" }}>Theme</label>
                <div style={{ display: "flex", gap: "var(--space-3)" }}>
                  {[
                    { value: "dark" as const, label: "🌙 Dark", desc: "Easy on the eyes" },
                    { value: "light" as const, label: "☀️ Light", desc: "Classic clean look" },
                  ].map((t) => (
                    <button
                      key={t.value}
                      id={`theme-${t.value}-btn`}
                      onClick={() => toggleTheme(t.value)}
                      style={{
                        flex: 1,
                        padding: "var(--space-4)",
                        borderRadius: "var(--radius-lg)",
                        border: theme === t.value ? "2px solid var(--accent-purple)" : "2px solid var(--border)",
                        background: theme === t.value ? "var(--accent-purple-soft)" : "var(--bg-elevated)",
                        cursor: "pointer",
                        transition: "all var(--transition-fast)",
                        textAlign: "center",
                      }}
                    >
                      <div style={{ fontSize: "var(--text-2xl)", marginBottom: "var(--space-1)" }}>{t.value === "dark" ? "🌙" : "☀️"}</div>
                      <div style={{ fontWeight: 600, fontSize: "var(--text-sm)", color: "var(--text-primary)" }}>
                        {t.value === "dark" ? "Dark" : "Light"}
                      </div>
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginTop: 2 }}>{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: "var(--space-6)" }}>
                <label className="input-label" style={{ marginBottom: "var(--space-3)" }}>Font Size</label>
                <div style={{ display: "flex", gap: "var(--space-2)" }}>
                  {["Small", "Medium", "Large"].map((size, i) => (
                    <button
                      key={size}
                      id={`font-size-${size.toLowerCase()}`}
                      style={{
                        flex: 1,
                        padding: "var(--space-3)",
                        borderRadius: "var(--radius-md)",
                        border: i === 1 ? "2px solid var(--accent-purple)" : "2px solid var(--border)",
                        background: i === 1 ? "var(--accent-purple-soft)" : "var(--bg-elevated)",
                        fontSize: i === 0 ? "var(--text-xs)" : i === 1 ? "var(--text-sm)" : "var(--text-base)",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        cursor: "pointer",
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeSection === "notifications" && (
            <div className="animate-fadeIn">
              <h2 style={{ fontWeight: 700, fontSize: "var(--text-xl)", marginBottom: "var(--space-6)" }}>Notifications</h2>

              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                {[
                  { key: "likes" as const, label: "Likes", desc: "When someone likes your post" },
                  { key: "replies" as const, label: "Replies", desc: "When someone replies to your post" },
                  { key: "follows" as const, label: "New Followers", desc: "When someone follows you" },
                  { key: "reposts" as const, label: "Reposts", desc: "When someone reposts your content" },
                ].map((pref) => (
                  <div
                    key={pref.key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "var(--space-4)",
                      background: "var(--bg-elevated)",
                      borderRadius: "var(--radius-lg)",
                    }}
                  >
                    <div>
                      <p style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>{pref.label}</p>
                      <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)" }}>{pref.desc}</p>
                    </div>
                    <button
                      id={`notif-toggle-${pref.key}`}
                      onClick={() => setNotifPrefs((prev) => ({ ...prev, [pref.key]: !prev[pref.key] }))}
                      style={{
                        width: 44,
                        height: 24,
                        borderRadius: 12,
                        background: notifPrefs[pref.key] ? "var(--gradient)" : "var(--border)",
                        position: "relative",
                        transition: "background var(--transition-base)",
                        flexShrink: 0,
                      }}
                      aria-checked={notifPrefs[pref.key]}
                      role="switch"
                    >
                      <span style={{
                        position: "absolute",
                        width: 18,
                        height: 18,
                        background: "white",
                        borderRadius: "50%",
                        top: 3,
                        left: notifPrefs[pref.key] ? 23 : 3,
                        transition: "left var(--transition-base)",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
                      }} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Privacy */}
          {activeSection === "privacy" && (
            <div className="animate-fadeIn">
              <h2 style={{ fontWeight: 700, fontSize: "var(--text-xl)", marginBottom: "var(--space-6)" }}>Privacy & Safety</h2>

              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                {[
                  { label: "Private Account", desc: "Only approved followers can see your posts" },
                  { label: "Allow mentions", desc: "Let anyone mention you in posts" },
                  { label: "Show in search", desc: "Allow others to find you in search" },
                ].map((item, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-4)", background: "var(--bg-elevated)", borderRadius: "var(--radius-lg)" }}>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>{item.label}</p>
                      <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)" }}>{item.desc}</p>
                    </div>
                    <button
                      id={`privacy-toggle-${i}`}
                      style={{ width: 44, height: 24, borderRadius: 12, background: i === 2 ? "var(--gradient)" : "var(--border)", position: "relative", flexShrink: 0 }}
                      role="switch"
                    >
                      <span style={{ position: "absolute", width: 18, height: 18, background: "white", borderRadius: "50%", top: 3, left: i === 2 ? 23 : 3, boxShadow: "0 1px 3px rgba(0,0,0,0.3)" }} />
                    </button>
                  </div>
                ))}

                <div style={{ marginTop: "var(--space-4)", padding: "var(--space-4)", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "var(--radius-lg)" }}>
                  <p style={{ fontWeight: 600, color: "var(--error)", fontSize: "var(--text-sm)", marginBottom: "var(--space-2)" }}>Danger Zone</p>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginBottom: "var(--space-3)" }}>These actions are irreversible. Please proceed with caution.</p>
                  <button id="delete-account-btn" style={{ padding: "var(--space-2) var(--space-4)", borderRadius: "var(--radius-full)", border: "1px solid var(--error)", color: "var(--error)", fontSize: "var(--text-sm)", fontWeight: 600, background: "transparent", cursor: "pointer" }}>
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
