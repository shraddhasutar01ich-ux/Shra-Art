"use client";

import React from "react";
import { MessageCircle, Phone } from "lucide-react";
import { OWNER_PHONE, WHATSAPP_URL } from "@/lib/navigation-domains";

export function WelcomeHome() {
  return (
    <section className="min-h-[calc(100vh-165px)] flex items-center justify-center px-4 py-14 bg-gradient-to-br from-cream-100 via-blush-50 to-lavender-50">
      <div className="max-w-2xl w-full text-center space-y-6 bg-white/85 backdrop-blur-md rounded-[40px] border border-blush-200/80 shadow-glow px-8 py-14 sm:px-14 sm:py-16 animate-fadeInUp">
        {/* Official Shra Art Emblem */}
        <div className="mx-auto w-24 h-24 rounded-full overflow-hidden border-2 border-rosegold-300 shadow-soft bg-white">
          <img
            src="/images/shra-art-logo.png"
            alt="Shra Art logo"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Welcome Greeting */}
        <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.26em] text-rosegold-600">
          Welcome
        </p>

        {/* Highlighted Brand Name */}
        <div className="space-y-3">
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-ink">
            <span className="inline-block rounded-3xl bg-gradient-to-r from-blush-100 via-lavender-100 to-rosegold-100 border border-blush-200/80 px-7 py-2.5 text-blush-600 shadow-soft">
              Shra Art
            </span>
          </h1>

          {/* Smaller/Short Font Subtitle */}
          <p className="text-xs sm:text-sm font-medium tracking-wide text-ink-secondary">
            Managed by <span className="font-semibold text-ink">Shraddha Sutar</span>
          </p>
        </div>

        {/* Clean Welcome Message */}
        <div className="pt-2 space-y-3 max-w-md mx-auto">
          <p className="font-display italic text-xl sm:text-2xl text-blush-600 font-semibold">
            &ldquo;Made with Love, Gifted with Emotions&rdquo;
          </p>
          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
            Welcome to our studio. Select any domain from the top navigation bar to explore our
            collections and connect with us for custom inquiries.
          </p>
        </div>

        {/* Owner Direct Contact */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <a
            href={`tel:${OWNER_PHONE}`}
            className="inline-flex items-center gap-2 rounded-full bg-blush-50 hover:bg-blush-100 border border-blush-200 px-5 py-2.5 text-xs sm:text-sm font-semibold text-blush-700 transition-colors"
          >
            <Phone className="w-4 h-4" />
            Call {OWNER_PHONE}
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-5 py-2.5 text-xs sm:text-sm font-semibold text-emerald-700 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp {OWNER_PHONE}
          </a>
        </div>
      </div>
    </section>
  );
}
