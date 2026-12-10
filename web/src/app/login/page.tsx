"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, Sparkles } from "lucide-react";
import { ShraLogo } from "@/components/ShraLogo";
import { useStore } from "@/components/StoreProvider";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { user?: { role: string }; error?: string };
      if (!res.ok || !data.user) {
        showToast(data.error || "Invalid credentials", "error");
        return;
      }
      await refreshUser();
      showToast("Welcome back to Shra Art!");
      router.push(data.user.role === "admin" ? "/admin" : "/account");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "priya.google@shraart.in",
          name: "Priya Google",
          googleId: "google-oauth-demo",
        }),
      });
      const data = (await res.json()) as { user?: { role: string }; error?: string };
      if (!res.ok || !data.user) {
        showToast(data.error || "Google Sign-In failed", "error");
        return;
      }
      await refreshUser();
      showToast("Signed in with Google!");
      router.push("/account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-[32px] p-8 border border-blush-200/80 shadow-glow space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <ShraLogo />
          </div>
          <h1 className="font-display text-3xl font-bold text-ink pt-2">Welcome Back</h1>
          <p className="text-xs text-ink-secondary">
            Sign in to track handmade orders, access saved addresses &amp; manage your wishlist.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-blush-200 bg-cream-50 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl border border-blush-200 bg-cream-50 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-berry w-full rounded-full py-3.5 text-sm font-semibold disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="relative text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-blush-200/70" />
          </div>
          <span className="relative bg-white px-3 text-xs text-ink-muted">or continue with</span>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="w-full rounded-full border border-blush-200 bg-cream-50 hover:bg-blush-50 py-3 text-sm font-semibold text-ink inline-flex items-center justify-center gap-2.5 transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12z"
            />
          </svg>
          Continue with Google
        </button>

        {/* Helpful Quick Fill Demo Credentials */}
        <div className="rounded-2xl bg-lavender-50 border border-lavender-200 p-3.5 text-xs space-y-2">
          <p className="font-bold text-ink flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-blush-600" /> Quick Demo Access
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("priya@example.com");
                setPassword("ShraLove@2026");
              }}
              className="px-3 py-1.5 rounded-full bg-white border border-blush-200 font-semibold text-ink hover:bg-blush-50"
            >
              Fill Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("admin@shraart.in");
                setPassword("ShraAdmin@2026");
              }}
              className="px-3 py-1.5 rounded-full bg-white border border-lavender-300 font-semibold text-blush-600 hover:bg-lavender-100"
            >
              Fill Owner Admin
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-ink-secondary">
          New to Shra Art?{" "}
          <Link href="/signup" className="font-bold text-blush-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
