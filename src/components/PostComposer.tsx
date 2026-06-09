"use client";

import { useState, useRef } from "react";
import UserAvatar from "./UserAvatar";
import type { User } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { createPost, uploadPostImages } from "@/lib/api";

interface PostComposerProps {
  placeholder?: string;
  replyToUser?: User;
  onPost?: (content: string, images: File[]) => void;
  onClose?: () => void;
  compact?: boolean;
}

export default function PostComposer({
  placeholder = "What's on your mind?",
  replyToUser,
  onPost,
  onClose,
  compact = false,
}: PostComposerProps) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const MAX_CHARS = 500;
  const remaining = MAX_CHARS - content.length;
  const canPost = content.trim().length > 0 || images.length > 0;

  function handleTextChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    if (val.length <= MAX_CHARS) {
      setContent(val);
      // Auto-resize
      e.target.style.height = "auto";
      e.target.style.height = e.target.scrollHeight + "px";
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []).slice(0, 4 - images.length);
    setImages((prev) => [...prev, ...files].slice(0, 4));
    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      setImagePreviews((prev) => [...prev, url].slice(0, 4));
    });
  }

  function removeImage(idx: number) {
    setImages((prev) => prev.filter((_, i) => i !== idx));
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handlePost() {
    if (!canPost || isPosting || !user) return;
    setIsPosting(true);
    setError("");
    try {
      // Upload images first
      let imageUrls: string[] = [];
      if (images.length > 0) {
        imageUrls = await uploadPostImages(user.id, images);
      }
      const newPost = await createPost(user.id, content, imageUrls);
      onPost?.(content, images);
      setContent("");
      setImages([]);
      setImagePreviews([]);
      onClose?.();
      // Notify parent with the actual post object
      if (typeof onPost === "function") onPost(newPost as unknown as string, images);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post. Try again.");
    } finally {
      setIsPosting(false);
    }
  }

  return (
    <div style={{ padding: compact ? "var(--space-3)" : "var(--space-4)" }}>
      {/* Header (for modal) */}
      {!compact && onClose && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "var(--space-4)",
          }}
        >
          <button
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            id="composer-cancel-btn"
          >
            Cancel
          </button>
          <span style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>
            New Post
          </span>
          <button
            className="btn btn-primary btn-sm"
            onClick={handlePost}
            disabled={!canPost || isPosting}
            id="composer-post-btn"
            style={{ opacity: canPost && !isPosting ? 1 : 0.5 }}
          >
            {isPosting ? (
              <span className="animate-spin" style={{ display: "inline-block", width: 14, height: 14, border: "2px solid white", borderTopColor: "transparent", borderRadius: "50%" }} />
            ) : "Post"}
          </button>
        </div>
      )}

      <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "flex-start" }}>
        {user && <UserAvatar user={user} size="md" />}

        <div style={{ flex: 1 }}>
          {replyToUser && (
            <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginBottom: "var(--space-2)" }}>
              Replying to <span style={{ color: "var(--accent-purple)" }}>@{replyToUser.username}</span>
            </p>
          )}

          <textarea
            ref={textRef}
            id="post-composer-textarea"
            className="composer-textarea"
            placeholder={placeholder}
            value={content}
            onChange={handleTextChange}
            rows={compact ? 2 : 4}
            style={{ width: "100%", minHeight: compact ? 60 : 80 }}
            autoFocus={!compact}
          />

          {/* Image previews */}
          {imagePreviews.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: imagePreviews.length === 1 ? "1fr" : "1fr 1fr",
                gap: 4,
                marginTop: "var(--space-3)",
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
              }}
            >
              {imagePreviews.map((url, i) => (
                <div key={i} style={{ position: "relative" }}>
                  <img
                    src={url}
                    alt={`Preview ${i + 1}`}
                    style={{ width: "100%", height: 200, objectFit: "cover", display: "block" }}
                  />
                  <button
                    onClick={() => removeImage(i)}
                    style={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      background: "rgba(0,0,0,0.7)",
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 14,
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Toolbar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "var(--space-3)",
              paddingTop: "var(--space-3)",
              borderTop: "1px solid var(--border-subtle)",
            }}
          >
            <div style={{ display: "flex", gap: "var(--space-1)" }}>
              {/* Image upload */}
              <button
                className="btn-icon btn-ghost"
                onClick={() => fileRef.current?.click()}
                disabled={images.length >= 4}
                title="Add image"
                style={{ color: "var(--text-muted)", opacity: images.length >= 4 ? 0.4 : 1 }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: "none" }}
                onChange={handleFileChange}
                id="image-upload-input"
              />

              {/* Emoji (placeholder) */}
              <button
                className="btn-icon btn-ghost"
                title="Add emoji"
                style={{ color: "var(--text-muted)" }}
                onClick={() => setContent((c) => c + " ✨")}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M8 13s1.5 2 4 2 4-2 4-2" />
                  <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="3" strokeLinecap="round" />
                  <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
              {/* Char counter */}
              {content.length > 0 && (
                <span
                  style={{
                    fontSize: "var(--text-xs)",
                    color: remaining < 50 ? (remaining < 20 ? "var(--error)" : "var(--warning)") : "var(--text-muted)",
                    fontWeight: 500,
                  }}
                >
                  {remaining}
                </span>
              )}

              {/* Post button (compact mode) */}
              {compact && (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={handlePost}
                  disabled={!canPost || isPosting}
                  id="composer-post-btn-compact"
                  style={{ opacity: canPost && !isPosting ? 1 : 0.5 }}
                >
                  {isPosting ? "Posting..." : "Post"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
