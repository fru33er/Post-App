"use client";

import { User } from "@/lib/types";

interface UserAvatarProps {
  user: User;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
}

const sizeMap = {
  sm: { px: 32, fontSize: "12px" },
  md: { px: 40, fontSize: "14px" },
  lg: { px: 48, fontSize: "16px" },
  xl: { px: 64, fontSize: "20px" },
  "2xl": { px: 80, fontSize: "26px" },
};

export default function UserAvatar({ user, size = "md", className = "" }: UserAvatarProps) {
  const { px, fontSize } = sizeMap[size];
  const initial = (user.displayName || user.username).charAt(0).toUpperCase();

  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.displayName}
        width={px}
        height={px}
        className={`avatar ${className}`}
        style={{ width: px, height: px }}
      />
    );
  }

  return (
    <div
      className={`avatar-placeholder ${className}`}
      style={{
        width: px,
        height: px,
        fontSize,
        background: user.avatarColor
          ? `linear-gradient(135deg, ${user.avatarColor}cc, ${user.avatarColor}66)`
          : "var(--gradient)",
        flexShrink: 0,
      }}
      aria-label={user.displayName}
    >
      {initial}
    </div>
  );
}
