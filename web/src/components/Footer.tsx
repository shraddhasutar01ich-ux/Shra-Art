"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Mail, MapPin, Phone, Heart, Sparkles, MessageCircle } from "lucide-react";
import { ShraLogo } from "./ShraLogo";
import { useStore } from "./StoreProvider";
import { OWNER_PHONE, TASKBAR_DOMAINS, WHATSAPP_URL } from "@/lib/navigation-domains";

export function Footer() {
  const pathname = usePathname();
  const { settings } = useStore();

  // Keep the 1st Welcome page strictly free of category lists and item mentions
  if (pathname === "/") {
    return (
      <footer className="py-5 px-4 text-center text-xs text-ink-muted border-t border-blush-200/50 bg-cream-100">
        <p>
          © {new Date().getFullYear()} Shra Art • Managed by Shraddha Sutar • Contact:{" "}
          <a href={`tel:${OWNER_PHONE}`} className="font-semibold text-blush-600 hover:underline">
            {OWNER_PHONE}
          </a>
        </p>
      </footer>
    );
  }

  return (
    <footer className="bg-cream-200/80 border-t border-blush-200/70 pt-16 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-blush-200/80">
          <div className="space-y-4">
            <ShraLogo />
            <p className="text-sm text-ink-secondary leading-relaxed">
              &ldquo;Made with Love, Gifted with Emotions.&rdquo; Managed by Shraddha Sutar —
              delivering bespoke handmade creations across India.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://www.instagram.com/shra_art_1610/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram @shra_art_1610"
                className="h-9 w-9 rounded-full bg-white border border-blush-200 flex items-center justify-center text-blush-600 hover:bg-blush-100 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp Shra Art"
                className="h-9 w-9 rounded-full bg-white border border-emerald-200 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${settings.support_email}`}
                aria-label="Email Shra Art"
                className="h-9 w-9 rounded-full bg-white border border-blush-200 flex items-center justify-center text-blush-600 hover:bg-blush-100 transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href={`tel:${OWNER_PHONE}`}
                aria-label="Phone Shra Art"
                className="h-9 w-9 rounded-full bg-white border border-blush-200 flex items-center justify-center text-blush-600 hover:bg-blush-100 transition-colors"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-ink mb-4">7 Gift Domains</h3>
            <ul className="space-y-2 text-sm text-ink-secondary">
              {TASKBAR_DOMAINS.map((domain) => (
                <li key={domain.slug}>
                  <Link
                    href={`/category/${domain.slug}`}
                    className="hover:text-blush-600 transition-colors"
                  >
                    {`${domain.num}. ${domain.name}`}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-ink mb-4">Customer Care</h3>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link href="/shop" className="hover:text-blush-600 transition-colors">
                  Browse Full Catalog
                </Link>
              </li>
              <li>
                <Link href="/instagram" className="hover:text-blush-600 transition-colors">
                  Instagram Gallery (24)
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-blush-600 transition-colors">
                  My Wishlist
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-blush-600 transition-colors">
                  Track Order &amp; Account
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-blush-600 transition-colors">
                  Owner Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 text-sm text-ink-secondary">
            <h3 className="font-display text-lg font-bold text-ink mb-4">Shra Art Studio</h3>
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blush-600 shrink-0 mt-0.5" />
              <span>Shra Art Studio • Ichalkaranji, Kolhapur, Maharashtra, India</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-blush-600 shrink-0" />
              <a href={`tel:${OWNER_PHONE}`} className="font-semibold text-ink hover:text-blush-600">
                +91 {OWNER_PHONE}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-emerald-700 hover:underline"
              >
                WhatsApp: {OWNER_PHONE}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-blush-600 shrink-0" />
              <span>{settings.support_email}</span>
            </p>
            <div className="pt-2 flex flex-wrap gap-1.5">
              {["Custom Orders", "Handcrafted", "Pan-India Delivery", "DM / Call to Enquire"].map(
                (badge) => (
                  <span
                    key={badge}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-blush-200 text-ink-secondary"
                  >
                    {badge}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-muted">
          <p className="inline-flex items-center gap-1">
            © {new Date().getFullYear()} Shra Art. Crafted with{" "}
            <Heart className="w-3.5 h-3.5 fill-blush-500 text-blush-500" /> in India.
          </p>
          <p className="inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-rosegold-500" />
            Made with Love, Gifted with Emotions
          </p>
        </div>
      </div>
    </footer>
  );
}
