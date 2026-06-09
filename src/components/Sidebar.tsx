"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import UserAvatar from "./UserAvatar";
import PostComposer from "./PostComposer";

const NAV_ITEMS = [
  {
    id: "nav-home",
    href: "/home",
    label: "Home",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    id: "nav-explore",
    href: "/explore",
    label: "Explore",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? "2.5" : "2"}>
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    id: "nav-notifications",
    href: "/notifications",
    label: "Notifications",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 01-3.46 0" />
      </svg>
    ),
  },
  {
    id: "nav-profile",
    href: "/profile",
    label: "Profile",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [composing, setComposing] = useState(false);

  // Restore theme from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("post_theme") as "dark" | "light" | null;
    if (saved) document.documentElement.setAttribute("data-theme", saved);
  }, []);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        {/* Logo */}
        <Link href="/home" style={{ marginBottom: "var(--space-6)", display: "block" }}>
          <span className="logo">Post.</span>
        </Link>

        {/* Nav Items */}
        <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
          {NAV_ITEMS.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link key={item.id} href={item.href} id={item.id}>
                <div className={`nav-item ${active ? "active" : ""}`}>
                  {item.icon(active)}
                  <span>{item.label}</span>
                  {item.href === "/notifications" && (
                    <span
                      style={{
                        marginLeft: "auto",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: "var(--gradient)",
                      }}
                    />
                  )}
                </div>
              </Link>
            );
          })}

          {/* New Post button */}
          <button
            id="new-post-btn"
            className="btn btn-primary"
            onClick={() => setComposing(true)}
            style={{ marginTop: "var(--space-4)", width: "100%", justifyContent: "center" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            New Post
          </button>

          {/* Settings */}
          <Link href="/settings" id="nav-settings" style={{ marginTop: "auto" }}>
            <div className={`nav-item ${pathname.startsWith("/settings") ? "active" : ""}`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
              </svg>
              <span>Settings</span>
            </div>
          </Link>
        </nav>

        {/* User section */}
        {user && (
          <div
            style={{
              marginTop: "auto",
              padding: "var(--space-3)",
              borderRadius: "var(--radius-lg)",
              background: "var(--bg-elevated)",
              display: "flex",
              alignItems: "center",
              gap: "var(--space-3)",
              cursor: "pointer",
            }}
          >
            <UserAvatar user={user} size="sm" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                className="truncate"
                style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}
              >
                {user.displayName}
              </p>
              <p
                className="truncate"
                style={{ color: "var(--text-muted)", fontSize: "var(--text-xs)" }}
              >
                @{user.username}
              </p>
            </div>
            <button
              id="logout-btn"
              className="btn-ghost btn-icon"
              onClick={logout}
              title="Log out"
              style={{ color: "var(--text-muted)", flexShrink: 0 }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav" style={{ display: "flex" }}>
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.id}
              href={item.href}
              id={`mobile-${item.id}`}
              className={`bottom-nav-item ${active ? "active" : ""}`}
            >
              {item.icon(active)}
              <span style={{ fontSize: 10 }}>{item.label}</span>
            </Link>
          );
        })}
        <button
          id="mobile-new-post-btn"
          className="bottom-nav-item"
          onClick={() => setComposing(true)}
          style={{ color: "var(--text-muted)" }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "var(--gradient)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
        </button>
      </nav>

      {/* Compose Modal */}
      {composing && (
        <div className="modal-overlay" onClick={() => setComposing(false)}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <PostComposer
              onClose={() => setComposing(false)}
              onPost={(content) => {
                console.log("New post:", content);
                setComposing(false);
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
