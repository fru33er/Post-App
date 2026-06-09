"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import PostCard from "@/components/PostCard";
import PostComposer from "@/components/PostComposer";
import UserAvatar from "@/components/UserAvatar";
import { fetchPostById, fetchPostReplies, createPost } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatRelativeTime, formatCount } from "@/lib/mockData";
import type { Post } from "@/lib/types";

export default function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const [post, setPost] = useState<Post | null>(null);
  const [replies, setReplies] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showReplyBox, setShowReplyBox] = useState(false);

  useEffect(() => {
    async function load() {
      if (!postId) return;
      setIsLoading(true);
      try {
        const [p, r] = await Promise.all([
          fetchPostById(postId, user?.id),
          fetchPostReplies(postId, user?.id),
        ]);
        setPost(p);
        setReplies(r);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [postId, user]);

  async function handleReply(content: string) {
    if (!user || !post || !content.trim()) return;
    try {
      const reply = await createPost(user.id, content, [], post.id);
      setReplies((prev) => [...prev, reply]);
      setPost((prev) => prev ? { ...prev, replyCount: prev.replyCount + 1 } : prev);
      setShowReplyBox(false);
    } catch (err) {
      console.error("Reply failed:", err);
    }
  }

  if (isLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-12)" }}>
        <div className="animate-spin" style={{ width: 32, height: 32, border: "3px solid var(--border)", borderTopColor: "var(--accent-purple)", borderRadius: "50%" }} />
      </div>
    );
  }

  if (!post) {
    return (
      <div style={{ padding: "var(--space-12)", textAlign: "center", color: "var(--text-muted)" }}>
        <p style={{ fontSize: "var(--text-3xl)" }}>🔍</p>
        <p style={{ fontWeight: 600, marginTop: "var(--space-3)" }}>Post not found</p>
        <button className="btn btn-primary" style={{ marginTop: "var(--space-4)" }} onClick={() => router.back()}>Go Back</button>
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
        <h1 style={{ fontWeight: 700, fontSize: "var(--text-lg)" }}>Thread</h1>
      </div>

      {/* Main post — expanded view */}
      <div style={{ padding: "var(--space-4)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "flex-start", marginBottom: "var(--space-4)" }}>
          <UserAvatar user={post.author} size="lg" />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: "var(--text-base)" }}>{post.author.displayName}</span>
              {post.author.isVerified && (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" fill="#60A5FA" />
                  <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "var(--text-sm)" }}>@{post.author.username}</p>
          </div>
        </div>

        {/* Full content */}
        <p style={{ fontSize: "var(--text-base)", lineHeight: 1.8, color: "var(--text-primary)", whiteSpace: "pre-wrap", wordBreak: "break-word", marginBottom: "var(--space-4)" }}>
          {post.content}
        </p>

        {/* Images */}
        {post.imageUrls && post.imageUrls.length > 0 && (
          <div className={`image-grid image-grid-${Math.min(post.imageUrls.length, 4)}`} style={{ marginBottom: "var(--space-4)" }}>
            {post.imageUrls.map((url, i) => (
              <img key={i} src={url} alt={`Image ${i + 1}`} style={{ width: "100%", height: 300, objectFit: "cover" }} />
            ))}
          </div>
        )}

        {/* Timestamp */}
        <p style={{ fontSize: "var(--text-sm)", color: "var(--text-muted)", marginBottom: "var(--space-4)" }}>
          {new Date(post.createdAt).toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}
        </p>

        {/* Stats row */}
        <div style={{ display: "flex", gap: "var(--space-6)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "var(--space-3) 0" }}>
          {[
            { value: post.repostCount, label: "Reposts" },
            { value: post.likeCount, label: "Likes" },
            { value: post.replyCount, label: "Replies" },
          ].map((s) => (
            <div key={s.label} style={{ display: "flex", gap: 4 }}>
              <span style={{ fontWeight: 700, fontSize: "var(--text-sm)" }}>{formatCount(s.value)}</span>
              <span style={{ color: "var(--text-muted)", fontSize: "var(--text-sm)" }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "var(--space-1)", paddingTop: "var(--space-3)" }}>
          <PostCard post={post} />
        </div>
      </div>

      {/* Reply composer */}
      {user && (
        <div style={{ borderBottom: "1px solid var(--border)" }}>
          {showReplyBox ? (
            <PostComposer
              replyToUser={post.author}
              onPost={handleReply}
              onClose={() => setShowReplyBox(false)}
              placeholder={`Reply to @${post.author.username}...`}
            />
          ) : (
            <div
              onClick={() => setShowReplyBox(true)}
              style={{
                display: "flex",
                gap: "var(--space-3)",
                padding: "var(--space-3) var(--space-4)",
                cursor: "text",
                alignItems: "center",
              }}
            >
              <UserAvatar user={user} size="sm" />
              <span style={{ color: "var(--text-muted)", fontSize: "var(--text-sm)" }}>
                Reply to @{post.author.username}...
              </span>
            </div>
          )}
        </div>
      )}

      {/* Replies */}
      <div>
        {replies.length === 0 ? (
          <div style={{ padding: "var(--space-8)", textAlign: "center", color: "var(--text-muted)" }}>
            <p style={{ fontSize: "var(--text-xl)" }}>💬</p>
            <p style={{ fontWeight: 600, marginTop: "var(--space-2)" }}>No replies yet</p>
            <p style={{ fontSize: "var(--text-sm)", marginTop: 4 }}>Be the first to reply!</p>
          </div>
        ) : (
          replies.map((reply) => <PostCard key={reply.id} post={reply} isThreaded />)
        )}
      </div>
    </div>
  );
}
