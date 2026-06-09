"use client";

import { useState, useEffect } from "react";
import UserAvatar from "@/components/UserAvatar";
import { fetchNotifications, markNotificationRead, markAllNotificationsRead } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatRelativeTime } from "@/lib/mockData";
import type { Notification } from "@/lib/types";

const TYPE_CONFIG: Record<
  Notification["type"],
  { icon: React.ReactNode; color: string; label: string }
> = {
  like: {
    icon: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
    color: "#EC4899",
    label: "liked your post",
  },
  reply: {
    icon: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
    color: "#7C3AED",
    label: "replied to your post",
  },
  follow: {
    icon: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <line x1="19" y1="8" x2="19" y2="14" />
        <line x1="22" y1="11" x2="16" y2="11" />
      </svg>
    ),
    color: "#2563EB",
    label: "started following you",
  },
  repost: {
    icon: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 1l4 4-4 4M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 01-4 4H3" />
      </svg>
    ),
    color: "#22C55E",
    label: "reposted your post",
  },
  mention: {
    icon: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="4" />
        <path d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-3.92 7.94" />
      </svg>
    ),
    color: "#F59E0B",
    label: "mentioned you",
  },
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchNotifications(user.id)
      .then(setNotifications)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [user]);

  async function markAllRead() {
    if (!user) return;
    await markAllNotificationsRead(user.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  async function handleMarkRead(id: string) {
    await markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;
  const filtered = filter === "unread" ? notifications.filter((n) => !n.read) : notifications;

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
          padding: "var(--space-4)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
            <h1 style={{ fontWeight: 700, fontSize: "var(--text-lg)" }}>Notifications</h1>
            {unreadCount > 0 && (
              <span style={{ background: "var(--gradient)", color: "white", fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: "var(--radius-full)" }}>
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              id="mark-all-read-btn"
              className="btn btn-ghost btn-sm"
              onClick={markAllRead}
              style={{ fontSize: "var(--text-xs)", color: "var(--accent-purple)" }}
            >
              Mark all read
            </button>
          )}
        </div>

        <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-3)" }}>
          {(["all", "unread"] as const).map((f) => (
            <button
              key={f}
              id={`notif-filter-${f}`}
              onClick={() => setFilter(f)}
              style={{
                padding: "4px 14px",
                borderRadius: "var(--radius-full)",
                fontSize: "var(--text-xs)",
                fontWeight: 600,
                background: filter === f ? "var(--gradient)" : "var(--bg-elevated)",
                color: filter === f ? "white" : "var(--text-secondary)",
                border: "none",
                cursor: "pointer",
                transition: "all var(--transition-fast)",
              }}
            >
              {f === "all" ? "All" : `Unread (${unreadCount})`}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div style={{ padding: "var(--space-8)", textAlign: "center", color: "var(--text-muted)" }}>
          <div className="animate-spin" style={{ width: 24, height: 24, border: "2px solid var(--border)", borderTopColor: "var(--accent-purple)", borderRadius: "50%", margin: "0 auto" }} />
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: "var(--space-12)", textAlign: "center", color: "var(--text-muted)" }}>
          <p style={{ fontSize: "var(--text-3xl)", marginBottom: "var(--space-2)" }}>🔔</p>
          <p style={{ fontWeight: 600 }}>No notifications yet</p>
          <p style={{ fontSize: "var(--text-sm)", marginTop: "var(--space-2)" }}>
            When someone likes, replies, or follows you, it'll show up here.
          </p>
        </div>
      ) : (
        filtered.map((notif) => {
          const config = TYPE_CONFIG[notif.type];
          return (
            <div
              key={notif.id}
              id={`notif-${notif.id}`}
              onClick={() => handleMarkRead(notif.id)}
              style={{
                display: "flex",
                gap: "var(--space-3)",
                padding: "var(--space-4)",
                borderBottom: "1px solid var(--border)",
                background: notif.read ? "transparent" : "rgba(124,58,237,0.04)",
                cursor: "pointer",
                transition: "background var(--transition-fast)",
                alignItems: "flex-start",
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: notif.read ? "transparent" : "var(--gradient)", marginTop: 6, flexShrink: 0 }} />

              <div style={{ position: "relative", flexShrink: 0 }}>
                <UserAvatar user={notif.actor} size="md" />
                <div
                  style={{
                    position: "absolute",
                    bottom: -2,
                    right: -2,
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: config.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    border: "2px solid var(--bg-base)",
                  }}
                >
                  {config.icon}
                </div>
              </div>

              <div style={{ flex: 1 }}>
                <p style={{ fontSize: "var(--text-sm)", lineHeight: 1.5 }}>
                  <span style={{ fontWeight: 600 }}>{notif.actor.displayName}</span>{" "}
                  <span style={{ color: "var(--text-secondary)" }}>{config.label}</span>
                </p>
                {notif.post && (
                  <p
                    className="line-clamp-3"
                    style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginTop: 4, padding: "var(--space-2)", background: "var(--bg-elevated)", borderRadius: "var(--radius-sm)" }}
                  >
                    {notif.post.content}
                  </p>
                )}
                <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginTop: 4 }}>
                  {formatRelativeTime(notif.createdAt)}
                </p>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
