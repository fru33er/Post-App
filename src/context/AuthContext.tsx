"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import type { Session, User as SupabaseUser } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { AuthUser } from "@/lib/types";

interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (email: string, password: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function supabaseUserToAuthUser(
  sbUser: SupabaseUser,
  profile?: Record<string, unknown> | null
): AuthUser {
  return {
    id: sbUser.id,
    email: sbUser.email ?? "",
    username:
      (profile?.username as string) ??
      (sbUser.user_metadata?.username as string) ??
      sbUser.email?.split("@")[0] ??
      "user",
    displayName:
      (profile?.display_name as string) ??
      (sbUser.user_metadata?.full_name as string) ??
      sbUser.email?.split("@")[0] ??
      "User",
    bio: (profile?.bio as string) ?? "",
    avatarUrl:
      (profile?.avatar_url as string) ??
      (sbUser.user_metadata?.avatar_url as string) ??
      undefined,
    avatarColor: "#7C3AED",
    isVerified: false,
    followersCount: (profile?.followers_count as number) ?? 0,
    followingCount: (profile?.following_count as number) ?? 0,
    postsCount: (profile?.posts_count as number) ?? 0,
    createdAt: sbUser.created_at,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        const profile = await fetchProfile(session.user.id);
        setUser(supabaseUserToAuthUser(session.user, profile));
      }
      setIsLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      if (session?.user) {
        const profile = await fetchProfile(session.user.id);
        setUser(supabaseUserToAuthUser(session.user, profile));
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId: string) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    // If no profile exists (e.g. Google OAuth trigger didn't fire), create one
    if (error || !data) {
      const { data: authUser } = await supabase.auth.getUser();
      if (authUser?.user) {
        const u = authUser.user;
        const meta = u.user_metadata ?? {};
        const rawUsername = (meta.username as string)
          || (meta.email as string)?.split("@")[0]
          || u.email?.split("@")[0]
          || `user_${u.id.slice(0, 8)}`;
        // Sanitize username: lowercase, replace non-alphanumeric with _
        const username = rawUsername.replace(/[^a-z0-9_]/gi, "_").toLowerCase();
        const { data: newProfile } = await supabase
          .from("profiles")
          .upsert({
            id: u.id,
            username,
            display_name: (meta.full_name as string) || (meta.name as string) || username,
            avatar_url: (meta.avatar_url as string) || null,
          })
          .select("*")
          .single();
        return newProfile;
      }
      return null;
    }
    return data;
  }

  async function login(email: string, password: string) {
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setIsLoading(false);
      throw error;
    }
  }

  async function loginWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) throw error;
  }

  async function register(email: string, password: string, username: string) {
    setIsLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, full_name: username },
      },
    });
    if (error) {
      setIsLoading(false);
      throw error;
    }
    // Create profile row
    if (data.user) {
      await supabase.from("profiles").insert({
        id: data.user.id,
        username,
        display_name: username,
        bio: "",
      });
    }
    setIsLoading(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isLoggedIn: !!user,
        login,
        loginWithGoogle,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
