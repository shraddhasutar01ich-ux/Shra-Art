"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShraLogo } from "@/components/ShraLogo";
import { useStore } from "@/components/StoreProvider";

export default function SignupPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useStore();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(data.error || "Could not create account", "error");
        return;
      }
      await refreshUser();
      showToast("Welcome to Shra Art! Use WELCOME15 for 15% off.");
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
          <h1 className="font-display text-3xl font-bold text-ink pt-2">Create Your Account</h1>
          <p className="text-xs text-ink-secondary">
            Join Shra Art to save custom gift designs, track orders &amp; unlock exclusive coupons.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">Full Name *</label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Aisha Verma"
              className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">Email Address *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="aisha@example.com"
              className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">Phone / WhatsApp</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98..."
              className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">Password *</label>
            <input
              required
              minLength={6}
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
              className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-berry w-full rounded-full py-3.5 text-sm font-semibold disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create Shra Art Account"}
          </button>
        </form>

        <p className="text-center text-xs text-ink-secondary">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-blush-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
