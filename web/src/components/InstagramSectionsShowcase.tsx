"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  Film,
  Images,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { OWNER_PHONE, WHATSAPP_URL } from "@/lib/navigation-domains";
import {
  IG_PROFILE,
  IG_SECTIONS,
  INSTAGRAM_POSTS,
  type InstagramPostItem,
  type InstagramSectionId,
} from "@/lib/instagram-posts";

export function InstagramSectionsShowcase() {
  const [selectedSection, setSelectedSection] = useState<"all" | InstagramSectionId>("all");
  const [activePost, setActivePost] = useState<InstagramPostItem | null>(null);

  const visibleSections =
    selectedSection === "all"
      ? IG_SECTIONS
      : IG_SECTIONS.filter((sec) => sec.id === selectedSection);

  return (
    <section
      id="instagram-sections"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10"
    >
      {/* 1. Authentic Instagram Profile Card (@shra_art_1610) */}
      <div className="bg-white rounded-[36px] border border-blush-200/80 shadow-soft p-6 sm:p-10 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="relative w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-blush-500 via-rosegold-400 to-lavender-400 shrink-0 self-start">
              <img
                src={IG_PROFILE.avatarUrl}
                alt={IG_PROFILE.name}
                className="w-full h-full rounded-full object-cover border-2 border-white bg-cream-100"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
                  {IG_PROFILE.name}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-blush-100 text-blush-600 px-3 py-1 text-xs font-bold border border-blush-200">
                  <Instagram className="w-3.5 h-3.5" /> {IG_PROFILE.handle}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-ink-secondary pt-0.5">
                <span>
                  <strong className="text-ink">{IG_PROFILE.totalPostsOnIg}</strong> Total Posts (
                  {IG_PROFILE.publiclyLoadedCount} Publicly Featured Below)
                </span>
                <span>
                  <strong className="text-ink">{IG_PROFILE.followers}</strong> Followers
                </span>
                <span>
                  <strong className="text-ink">{IG_PROFILE.following}</strong> Following
                </span>
              </div>

              <div className="text-xs sm:text-sm text-ink-secondary space-y-0.5 pt-1">
                {IG_PROFILE.bioLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p className="font-semibold text-blush-700 pt-0.5">
                  Call / WhatsApp: +91 {OWNER_PHONE}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={IG_PROFILE.url}
              target="_blank"
              rel="noreferrer"
              className="btn-berry rounded-full px-6 py-3 text-xs font-semibold inline-flex items-center gap-2"
            >
              <Instagram className="w-4 h-4" />
              Follow {IG_PROFILE.handle}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Link
              href="/shop"
              className="btn-blush rounded-full px-6 py-3 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              Shop All Gifts <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 7 Instagram Story Highlights */}
        <div className="pt-4 border-t border-blush-100 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted mr-1">
            Story Highlights:
          </span>
          {IG_PROFILE.highlights.map((h) => (
            <Link
              key={h.label}
              href={h.slug}
              className="px-3.5 py-1.5 rounded-full bg-cream-50 hover:bg-blush-100 border border-blush-200/80 text-xs font-semibold text-ink transition-colors"
            >
              {h.label}
            </Link>
          ))}
        </div>
      </div>

      {/* 2. Section Selector Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-rosegold-600 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Recreated From {IG_PROFILE.handle}
          </span>
          <h3 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
            Every Post Organized Into Dedicated Sections
          </h3>
        </div>
        <p className="text-xs text-ink-muted flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-blush-600" />
          Crafted in {IG_PROFILE.location}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedSection("all")}
          className={`rounded-full px-5 py-2.5 text-xs font-semibold border transition-colors ${
            selectedSection === "all"
              ? "bg-blush-600 text-white border-blush-600"
              : "bg-white text-ink-secondary border-blush-200 hover:bg-blush-50"
          }`}
        >
          All 5 Sections ({INSTAGRAM_POSTS.length} Posts)
        </button>
        {IG_SECTIONS.map((sec) => {
          const count = INSTAGRAM_POSTS.filter((p) => p.sectionId === sec.id).length;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setSelectedSection(sec.id)}
              className={`rounded-full px-4 py-2.5 text-xs font-semibold border transition-colors ${
                selectedSection === sec.id
                  ? "bg-blush-600 text-white border-blush-600"
                  : "bg-white text-ink-secondary border-blush-200 hover:bg-blush-50"
              }`}
            >
              {sec.title.replace(/^\d+\.\s*/, "")} ({count})
            </button>
          );
        })}
      </div>

      {/* 3. Render Each Section With Its Own Posts */}
      <div className="space-y-14">
        {visibleSections.map((section) => {
          const sectionPosts = INSTAGRAM_POSTS.filter((p) => p.sectionId === section.id);
          return (
            <div
              key={section.id}
              className="rounded-[32px] bg-white/85 border border-blush-200/70 p-6 sm:p-8 shadow-card space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-blush-100">
                <div className="space-y-1 max-w-2xl">
                  <span className="inline-block rounded-full bg-lavender-100 text-ink px-3 py-1 text-[11px] font-bold">
                    {section.badge}
                  </span>
                  <h4 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                    {section.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-ink-secondary">{section.subtitle}</p>
                </div>

                <Link
                  href={`/category/${section.categorySlug}`}
                  className="btn-blush rounded-full px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 self-start shrink-0"
                >
                  Shop Section <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {sectionPosts.map((post) => (
                  <article
                    key={post.id}
                    className="group bg-cream-50/70 rounded-3xl border border-blush-200/70 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-glow"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setActivePost(post)}
                        className="relative w-full aspect-square overflow-hidden bg-cream-200 block text-left"
                      >
                        <img
                          src={post.imageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="rounded-full bg-white/95 text-blush-600 px-2.5 py-0.5 text-[10px] font-bold border border-blush-200">
                            Post #{post.postNumber}
                          </span>
                          <span className="rounded-full bg-ink/75 text-white px-2.5 py-0.5 text-[10px] font-semibold inline-flex items-center gap-1">
                            {post.type === "Reel" ? (
                              <Film className="w-3 h-3" />
                            ) : post.type === "Carousel" ? (
                              <Images className="w-3 h-3" />
                            ) : null}
                            {post.type}
                          </span>
                        </div>
                        <span className="absolute bottom-3 right-3 rounded-full bg-blush-600 text-white px-3 py-1 text-[11px] font-bold shadow">
                          {post.priceHint}
                        </span>
                      </button>

                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-ink-muted">
                          <span>{post.date}</span>
                          <a
                            href={post.instagramUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-blush-600 hover:underline"
                          >
                            IG <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <h5 className="font-display text-lg font-bold text-ink leading-snug line-clamp-2">
                          {post.title}
                        </h5>
                        <p className="text-xs text-ink-secondary line-clamp-2">
                          {post.description}
                        </p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {post.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white border border-blush-200/70 text-ink-secondary"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0 flex gap-2">
                      <Link
                        href={`/product/${post.productSlug}`}
                        className="flex-1 btn-berry rounded-full py-2.5 px-3 text-center text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Customize &amp; Buy
                      </Link>
                      <button
                        type="button"
                        onClick={() => setActivePost(post)}
                        className="btn-blush rounded-full px-3.5 py-2.5 text-xs font-semibold"
                      >
                        Details
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox Modal for Individual Post */}
      {activePost && (
        <div className="fixed inset-0 z-50 bg-ink/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden border border-blush-200 shadow-glow grid grid-cols-1 sm:grid-cols-2 relative">
            <button
              type="button"
              onClick={() => setActivePost(null)}
              className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full bg-white/95 text-ink flex items-center justify-center shadow border border-blush-200"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <img
              src={activePost.imageUrl}
              alt={activePost.title}
              className="w-full aspect-square object-cover bg-cream-100"
            />

            <div className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-blush-100 text-blush-600 px-2.5 py-0.5 font-bold">
                    Post #{activePost.postNumber} • {activePost.type}
                  </span>
                  <span className="text-ink-muted">{activePost.date}</span>
                </div>
                <h4 className="font-display text-2xl font-bold text-ink">{activePost.title}</h4>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  {activePost.description}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-50 border border-blush-200 px-3 py-1 text-xs font-bold text-blush-700">
                    {activePost.priceHint}
                  </span>
                  <a
                    href={`tel:${OWNER_PHONE}`}
                    className="inline-flex items-center gap-1 rounded-full bg-cream-100 border border-blush-200 px-3 py-1 text-xs font-semibold text-ink hover:bg-blush-50"
                  >
                    <Phone className="w-3.5 h-3.5 text-blush-600" /> Call {OWNER_PHONE}
                  </a>
                  <a
                    href={`${WHATSAPP_URL}?text=${encodeURIComponent(
                      `Hi Shra Art! I saw Instagram Post #${activePost.postNumber} (${activePost.title}) and would like to enquire.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                </div>
              </div>

              <div className="space-y-2.5">
                <Link
                  href={`/product/${activePost.productSlug}`}
                  onClick={() => setActivePost(null)}
                  className="btn-berry w-full rounded-full py-3 text-center text-xs font-semibold inline-flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" /> Customize &amp; Enquire This Gift
                </Link>
                <a
                  href={activePost.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-blush w-full rounded-full py-2.5 text-center text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Instagram className="w-3.5 h-3.5" /> View Original on Instagram{" "}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
