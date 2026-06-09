"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Post } from "@/lib/types";
import { formatRelativeTime, formatCount } from "@/lib/mockData";
import { likePost, unlikePost } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import UserAvatar from "./UserAvatar";

interface PostCardProps {
  post: Post;
  showThread?: boolean;
  isThreaded?: boolean;
}

export default function PostCard({ post, showThread = false, isThreaded = false }: PostCardProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [liked, setLiked] = useState(post.isLiked);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [reposted, setReposted] = useState(post.isReposted);
  const [repostCount, setRepostCount] = useState(post.repostCount);
  const [heartPop, setHeartPop] = useState(false);

  async function handleLike(e: React.MouseEvent) {
    e.stopPropagation();
    if (!user) return;

    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikeCount((c) => (wasLiked ? c - 1 : c + 1));

    if (!wasLiked) {
      setHeartPop(true);
      setTimeout(() => setHeartPop(false), 400);
      await likePost(user.id, post.id).catch(() => {
        // rollback on error
        setLiked(wasLiked);
        setLikeCount((c) => c - 1);
      });
    } else {
      await unlikePost(user.id, post.id).catch(() => {
        setLiked(wasLiked);
        setLikeCount((c) => c + 1);
      });
    }
  }

  function handleRepost(e: React.MouseEvent) {
    e.stopPropagation();
    setReposted((v) => !v);
    setRepostCount((c) => (reposted ? c - 1 : c + 1));
  }

  return (
    <article
      className="post-card animate-fadeIn"
      style={{ position: "relative", cursor: "pointer" }}
      onClick={() => router.push(`/${post.author.username}/post/${post.id}`)}
    >
      {isThreaded && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "calc(var(--space-4) + 20px)",
            width: 2,
            height: "var(--space-4)",
            background: "var(--border)",
          }}
        />
      )}

      <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "flex-start" }}>
        {/* Left: Avatar + thread line */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Link href={`/${post.author.username}`} onClick={(e) => e.stopPropagation()}>
            <UserAvatar user={post.author} size="md" />
          </Link>
          {showThread && (
            <div
              style={{
                width: 2,
                flexGrow: 1,
                background: "var(--border)",
                marginTop: "var(--space-2)",
                minHeight: 24,
              }}
            />
          )}
        </div>

        {/* Right: Content */}
        <div className="post-card-body">
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
            <Link
              href={`/${post.author.username}`}
              onClick={(e) => e.stopPropagation()}
              style={{ display: "flex", alignItems: "center", gap: 4 }}
            >
              <span style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>
                {post.author.displayName}
              </span>
              {post.author.isVerified && (
                <span className="verified-icon" title="Verified">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" fill="#60A5FA" />
                    <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
            </Link>
            <span style={{ color: "var(--text-muted)", fontSize: "var(--text-xs)" }}>
              @{post.author.username}
            </span>
            <span style={{ color: "var(--text-muted)", fontSize: "var(--text-xs)" }}>·</span>
            <span style={{ color: "var(--text-muted)", fontSize: "var(--text-xs)" }}>
              {formatRelativeTime(post.createdAt)}
            </span>
          </div>

          {/* Repost indicator */}
          {post.repostOf && (
            <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 1l4 4-4 4M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 01-4 4H3" />
              </svg>
              reposted from @{post.repostOf.author.username}
            </div>
          )}

          {/* Content */}
          <p className="post-card-content">{post.content}</p>

          {/* Images */}
          {post.imageUrls && post.imageUrls.length > 0 && (
            <div
              className={`image-grid image-grid-${Math.min(post.imageUrls.length, 4)}`}
              style={{ marginTop: "var(--space-3)" }}
            >
              {post.imageUrls.slice(0, 4).map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`Image ${i + 1}`}
                  className="image-item"
                  style={{ width: "100%", height: 250, objectFit: "cover" }}
                />
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="post-card-actions">
            {/* Like */}
            <button
              id={`like-btn-${post.id}`}
              className={`action-btn ${liked ? "liked" : ""} ${heartPop ? "heart-pop" : ""}`}
              onClick={handleLike}
              aria-label={liked ? "Unlike" : "Like"}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {likeCount > 0 && <span>{formatCount(likeCount)}</span>}
            </button>

            {/* Reply */}
            <button
              id={`reply-btn-${post.id}`}
              className="action-btn"
              onClick={(e) => e.stopPropagation()}
              aria-label="Reply"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              {post.replyCount > 0 && <span>{formatCount(post.replyCount)}</span>}
            </button>

            {/* Repost */}
            <button
              id={`repost-btn-${post.id}`}
              className={`action-btn ${reposted ? "liked" : ""}`}
              onClick={handleRepost}
              aria-label={reposted ? "Undo repost" : "Repost"}
              style={reposted ? { color: "#22C55E" } : {}}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 1l4 4-4 4M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 01-4 4H3" />
              </svg>
              {repostCount > 0 && <span>{formatCount(repostCount)}</span>}
            </button>

            {/* Share */}
            <button
              id={`share-btn-${post.id}`}
              className="action-btn"
              onClick={(e) => e.stopPropagation()}
              aria-label="Share"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
