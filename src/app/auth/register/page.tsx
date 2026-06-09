"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { register, loginWithGoogle, isLoading } = useAuth();
  const router = useRouter();

  function validateUsername(val: string) {
    return /^[a-z0-9._]{3,30}$/.test(val);
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !username || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (!validateUsername(username)) {
      setError("Username must be 3–30 chars: lowercase letters, numbers, _ or .");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    try {
      await register(email, password, username);
      router.push("/home");
    } catch {
      setError("Registration failed. Please try again.");
    }
  }

  async function handleGoogle() {
    try {
      await loginWithGoogle();
      router.push("/home");
    } catch {
      setError("Google login failed.");
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "var(--space-6)" }}>
          <span className="logo" style={{ fontSize: "var(--text-4xl)" }}>
            Post.
          </span>
          <p style={{ color: "var(--text-muted)", fontSize: "var(--text-sm)", marginTop: "var(--space-2)" }}>
            Join the conversation ✨
          </p>
        </div>

        {/* Google */}
        <button
          id="google-register-btn"
          className="btn btn-secondary"
          style={{ width: "100%", marginBottom: "var(--space-4)" }}
          onClick={handleGoogle}
          disabled={isLoading}
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <div className="auth-divider">or sign up with email</div>

        <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <div>
            <label htmlFor="register-email" className="input-label">Email</label>
            <input
              id="register-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div>
            <label htmlFor="register-username" className="input-label">Username</label>
            <div style={{ position: "relative" }}>
              <span
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                  fontSize: "var(--text-sm)",
                  pointerEvents: "none",
                }}
              >
                @
              </span>
              <input
                id="register-username"
                type="text"
                className="input"
                placeholder="yourhandle"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                style={{ paddingLeft: 28 }}
                autoComplete="username"
              />
            </div>
          </div>
          <div>
            <label htmlFor="register-password" className="input-label">Password</label>
            <input
              id="register-password"
              type="password"
              className="input"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>

          {error && (
            <p style={{ color: "var(--error)", fontSize: "var(--text-sm)", textAlign: "center" }}>
              {error}
            </p>
          )}

          <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", lineHeight: 1.6 }}>
            By signing up you agree to our{" "}
            <span style={{ color: "var(--text-secondary)" }}>Terms of Service</span> and{" "}
            <span style={{ color: "var(--text-secondary)" }}>Privacy Policy</span>.
          </p>

          <button
            id="register-submit-btn"
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: "100%" }}
            disabled={isLoading}
          >
            {isLoading ? (
              <span
                className="animate-spin"
                style={{
                  display: "inline-block",
                  width: 18,
                  height: 18,
                  border: "2px solid rgba(255,255,255,0.4)",
                  borderTopColor: "white",
                  borderRadius: "50%",
                }}
              />
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            marginTop: "var(--space-4)",
            fontSize: "var(--text-sm)",
            color: "var(--text-muted)",
          }}
        >
          Already have an account?{" "}
          <Link
            href="/auth/login"
            id="go-to-login-link"
            style={{
              background: "var(--gradient-text)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              fontWeight: 600,
            }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
