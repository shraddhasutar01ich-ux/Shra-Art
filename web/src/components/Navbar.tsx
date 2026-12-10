"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Flower2,
  Frame,
  Gift,
  Heart,
  Instagram,
  Layers,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  PackagePlus,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User as UserIcon,
  UserPlus,
  X,
} from "lucide-react";
import { ShraLogo } from "./ShraLogo";
import { useStore } from "./StoreProvider";
import type { Product } from "@/lib/types";
import {
  OWNER_PHONE,
  TASKBAR_DOMAINS,
  WHATSAPP_URL,
  type TaskbarDomain,
} from "@/lib/navigation-domains";

export const TOP_DROPDOWN_ITEMS = TASKBAR_DOMAINS.map((d) => ({
  num: d.num,
  label: d.name,
  href: `/category/${d.slug}`,
}));

const DOMAIN_ICONS: Record<
  TaskbarDomain["icon"],
  React.ComponentType<{ className?: string }>
> = {
  Flower2,
  Gift,
  Mail,
  Frame,
  Sparkles,
  PackagePlus,
  Layers,
};

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cartCount, wishlist, setCartOpen, logout } = useStore();

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [openDomainSlug, setOpenDomainSlug] = useState<string | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const navRef = useRef<HTMLElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isWelcomeHome = pathname === "/";

  useEffect(() => {
    setOpenDomainSlug(null);
    setLoginOpen(false);
    setMoreOpen(false);
    setSearchFocused(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDomainSlug(null);
        setLoginOpen(false);
        setMoreOpen(false);
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await fetch(
          `/api/products?search=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { products?: Product[] };
          setSearchResults((data.products || []).slice(0, 6));
        }
      } catch {
        // ignore abort
      } finally {
        setSearchLoading(false);
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const matchingSubItems = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    const hits: { domain: TaskbarDomain; letter: string; label: string; slug: string }[] = [];
    for (const d of TASKBAR_DOMAINS) {
      for (const item of d.items) {
        if (
          item.label.toLowerCase().includes(trimmed) ||
          d.name.toLowerCase().includes(trimmed)
        ) {
          hits.push({ domain: d, letter: item.letter, label: item.label, slug: item.slug });
        }
      }
    }
    return hits.slice(0, 6);
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchFocused(false);
    if (!trimmed) {
      router.push("/shop");
      return;
    }
    router.push(`/shop?search=${encodeURIComponent(trimmed)}`);
  };

  const openDomainOnHover = (slug: string) => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setOpenDomainSlug(slug);
    setLoginOpen(false);
    setMoreOpen(false);
  };

  const scheduleDomainClose = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setOpenDomainSlug(null);
    }, 140);
  };

  const activeDomain =
    TASKBAR_DOMAINS.find((d) => d.slug === openDomainSlug) || null;

  return (
    <header ref={navRef} className="sticky top-0 z-40 bg-white border-b border-blush-200/80 shadow-sm">
      {/* Row 1: Flipkart-style Main Search & Account Header */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5 sm:gap-4">
        {/* Brand Logo */}
        <Link href="/" className="shrink-0">
          <ShraLogo compact={isWelcomeHome} />
        </Link>

        {/* Prominent Top Search Bar with Live Suggestions */}
        <div className="order-3 sm:order-2 w-full sm:flex-1 sm:max-w-2xl relative">
          <form onSubmit={handleSearch}>
            <div className="flex items-center gap-2 rounded-xl border-2 border-blush-400 focus-within:border-blush-600 bg-white pl-3.5 pr-1.5 py-1.5 shadow-soft transition-colors">
              <Search className="w-4 h-4 text-blush-600 shrink-0" />
              <input
                type="search"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search Bouquets, Box Hampers, Cards, Photo Frames, Pipe Cleaner Items..."
                aria-label="Search Shra Art products and categories"
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none py-1"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="p-1 text-ink-muted hover:text-ink shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="btn-berry rounded-lg px-3.5 py-1.5 text-xs font-semibold shrink-0 inline-flex items-center gap-1"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search</span>
              </button>
            </div>
          </form>

          {searchFocused && (
            <div className="absolute left-0 right-0 top-full mt-1.5 rounded-2xl bg-white border border-blush-200 shadow-glow overflow-hidden z-50 animate-fadeIn">
              {!query.trim() ? (
                <div className="p-3.5 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    Popular Shra Art Searches
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Photos + Cadbury Bouquet",
                      "Chocolate Bouquet",
                      "Box Hamper for Male",
                      "Box Hamper for Female",
                      "Birthday Cards",
                      "Photo Frame",
                      "Pipe Cleaner Items",
                      "Rakshabandhan Combo",
                    ].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setQuery(term);
                          setSearchFocused(false);
                          router.push(`/shop?search=${encodeURIComponent(term)}`);
                        }}
                        className="rounded-full bg-cream-100 hover:bg-blush-100 border border-blush-200 px-3 py-1 text-xs font-medium text-ink transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto divide-y divide-blush-100">
                  {matchingSubItems.length > 0 && (
                    <div className="p-2.5">
                      <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                        Matching Categories
                      </p>
                      {matchingSubItems.map((hit) => (
                        <Link
                          key={`${hit.domain.slug}-${hit.slug}`}
                          href={`/category/${hit.domain.slug}?subcategory=${encodeURIComponent(
                            hit.slug
                          )}`}
                          onClick={() => setSearchFocused(false)}
                          className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs hover:bg-blush-50 transition-colors"
                        >
                          <span className="font-semibold text-ink">
                            {`${hit.letter}. ${hit.label}`}
                          </span>
                          <span className="text-[11px] text-blush-600 font-medium">
                            {`${hit.domain.num}. ${hit.domain.name}`}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="p-2.5">
                    <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                      {searchLoading ? "Searching creations..." : "Matching Creations"}
                    </p>
                    {searchResults.length === 0 && !searchLoading ? (
                      <p className="px-2 py-2 text-xs text-ink-muted">
                        No exact matches — press Search to explore all items or call{" "}
                        <strong className="text-blush-600">{OWNER_PHONE}</strong>.
                      </p>
                    ) : (
                      searchResults.map((prod) => (
                        <Link
                          key={prod.id}
                          href={`/product/${prod.slug}`}
                          onClick={() => setSearchFocused(false)}
                          className="flex items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-blush-50 transition-colors"
                        >
                          <img
                            src={prod.images[0] || "/images/shra-art-logo.png"}
                            alt={prod.name}
                            className="w-10 h-10 rounded-lg object-cover border border-blush-100 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-ink truncate">{prod.name}</p>
                            <p className="text-[11px] text-ink-muted truncate">
                              {prod.subcategory_name || prod.category_name} • Enquire {OWNER_PHONE}
                            </p>
                          </div>
                        </Link>
                      ))
                    )}
                    <Link
                      href={`/shop?search=${encodeURIComponent(query.trim())}`}
                      onClick={() => setSearchFocused(false)}
                      className="mt-1 block w-full rounded-xl bg-cream-50 hover:bg-blush-50 px-3 py-2 text-xs font-semibold text-blush-600 text-center"
                    >
                      {`See all search results for "${query.trim()}" →`}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Utilities: 8830218613, Login ▾, More ▾, Cart */}
        <div className="order-2 sm:order-3 flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Contact Phone Pill */}
          <a
            href={`tel:${OWNER_PHONE}`}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-blush-50 hover:bg-blush-100 border border-blush-200 px-3 py-1.5 text-xs font-semibold text-blush-700 transition-colors"
            title={`Call Shraddha Sutar: ${OWNER_PHONE}`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{OWNER_PHONE}</span>
          </a>

          {/* Login Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => {
              setLoginOpen(true);
              setMoreOpen(false);
              setOpenDomainSlug(null);
            }}
            onMouseLeave={() => setLoginOpen(false)}
          >
            <button
              type="button"
              onClick={() => {
                setLoginOpen((v) => !v);
                setMoreOpen(false);
                setOpenDomainSlug(null);
              }}
              aria-expanded={loginOpen}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-blush-50 border border-transparent hover:border-blush-200 transition-colors"
            >
              <UserIcon className="w-4 h-4 text-blush-600" />
              <span className="max-w-[72px] truncate">
                {user ? user.name.split(" ")[0] : "Login"}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-ink-muted transition-transform ${
                  loginOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {loginOpen && (
              <div className="absolute right-0 mt-1 w-60 rounded-2xl bg-white border border-blush-200 shadow-glow overflow-hidden z-50 animate-fadeIn">
                {!user ? (
                  <div className="p-3 bg-gradient-to-r from-blush-600 to-rosegold-600 text-white">
                    <Link
                      href="/login"
                      onClick={() => setLoginOpen(false)}
                      className="block w-full text-center font-bold text-sm py-2 rounded-xl bg-white text-blush-600 hover:bg-blush-50 transition-colors"
                    >
                      Login
                    </Link>
                    <p className="mt-2 text-[11px] text-center text-white/95">
                      New to Shra Art?{" "}
                      <Link
                        href="/signup"
                        onClick={() => setLoginOpen(false)}
                        className="font-bold underline"
                      >
                        Sign Up
                      </Link>
                    </p>
                  </div>
                ) : (
                  <div className="px-4 py-3 bg-blush-50/70 border-b border-blush-100">
                    <p className="text-xs font-bold text-ink truncate">{user.name}</p>
                    <p className="text-[11px] text-ink-muted truncate">{user.email}</p>
                  </div>
                )}

                <div className="py-1.5 text-sm text-ink-secondary">
                  <Link
                    href="/account"
                    onClick={() => setLoginOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 hover:bg-blush-50 hover:text-blush-700"
                  >
                    <Package className="w-4 h-4 text-blush-500" />
                    My Profile &amp; Orders
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setLoginOpen(false)}
                    className="flex items-center justify-between px-4 py-2 hover:bg-blush-50 hover:text-blush-700"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Heart className="w-4 h-4 text-blush-500" />
                      Wishlist
                    </span>
                    {wishlist.length > 0 && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blush-100 text-blush-700">
                        {wishlist.length}
                      </span>
                    )}
                  </Link>
                  {!user && (
                    <Link
                      href="/signup"
                      onClick={() => setLoginOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-blush-50 hover:text-blush-700"
                    >
                      <UserPlus className="w-4 h-4 text-blush-500" />
                      Create Account
                    </Link>
                  )}
                  {user?.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setLoginOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-blush-700 font-semibold hover:bg-blush-50"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Admin Dashboard
                    </Link>
                  )}
                  {user && (
                    <button
                      type="button"
                      onClick={() => {
                        setLoginOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-left text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* More Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => {
              setMoreOpen(true);
              setLoginOpen(false);
              setOpenDomainSlug(null);
            }}
            onMouseLeave={() => setMoreOpen(false)}
          >
            <button
              type="button"
              onClick={() => {
                setMoreOpen((v) => !v);
                setLoginOpen(false);
                setOpenDomainSlug(null);
              }}
              aria-expanded={moreOpen}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-blush-50 border border-transparent hover:border-blush-200 transition-colors"
            >
              <span>More</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-ink-muted transition-transform ${
                  moreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {moreOpen && (
              <div className="absolute right-0 mt-1 w-60 rounded-2xl bg-white border border-blush-200 shadow-glow py-1.5 text-sm text-ink-secondary z-50 animate-fadeIn">
                <Link
                  href="/shop"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 hover:bg-blush-50 hover:text-blush-700"
                >
                  <Sparkles className="w-4 h-4 text-blush-500" />
                  Browse Full Collection
                </Link>
                <Link
                  href="/instagram"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 hover:bg-blush-50 hover:text-blush-700"
                >
                  <Instagram className="w-4 h-4 text-blush-500" />
                  Instagram Feed (24 Posts)
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 hover:bg-blush-50 hover:text-blush-700"
                >
                  <Heart className="w-4 h-4 text-blush-500" />
                  Saved Wishlist ({wishlist.length})
                </Link>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 hover:bg-blush-50 text-emerald-700 font-medium"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp: {OWNER_PHONE}
                </a>
                <a
                  href={`tel:${OWNER_PHONE}`}
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 hover:bg-blush-50 hover:text-blush-700 font-medium"
                >
                  <Phone className="w-4 h-4 text-blush-500" />
                  Call: {OWNER_PHONE}
                </a>
              </div>
            )}
          </div>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open Cart"
            className="relative inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-blush-50 border border-transparent hover:border-blush-200 transition-colors"
          >
            <ShoppingBag className="w-4 h-4 text-blush-600" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="h-5 min-w-[20px] px-1 rounded-full bg-blush-600 text-white text-[11px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Row 2: Flipkart-style 7-Domain Horizontal Icon Taskbar with Sub-Item Dropdowns */}
      <div
        className="border-t border-blush-100 bg-gradient-to-b from-white to-cream-50/70 relative"
        onMouseLeave={scheduleDomainClose}
      >
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
          <ul className="flex items-stretch justify-start lg:justify-between gap-1 sm:gap-2 overflow-x-auto lg:overflow-visible no-scrollbar py-1.5">
            {TASKBAR_DOMAINS.map((domain) => {
              const IconComponent = DOMAIN_ICONS[domain.icon];
              const isActive =
                pathname === `/category/${domain.slug}` ||
                openDomainSlug === domain.slug;
              return (
                <li
                  key={domain.slug}
                  className="relative shrink-0 lg:flex-1"
                  onMouseEnter={() => openDomainOnHover(domain.slug)}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDomainSlug((curr) =>
                        curr === domain.slug ? null : domain.slug
                      )
                    }
                    aria-expanded={openDomainSlug === domain.slug}
                    aria-haspopup="menu"
                    className={`w-full flex flex-col items-center justify-center gap-1 rounded-2xl px-3 py-1.5 transition-all ${
                      isActive
                        ? "bg-blush-50/90 text-blush-700 border-b-2 border-blush-600"
                        : "text-ink hover:bg-blush-50/60"
                    }`}
                  >
                    <span
                      className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center border transition-colors ${
                        isActive
                          ? "bg-blush-100 border-blush-300 text-blush-700"
                          : "bg-cream-100 border-blush-200/70 text-blush-600"
                      }`}
                    >
                      <IconComponent className="w-5 h-5" />
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold whitespace-nowrap">
                      <span>{`${domain.num}. ${domain.name}`}</span>
                      <ChevronDown
                        className={`w-3 h-3 text-ink-muted transition-transform ${
                          openDomainSlug === domain.slug ? "rotate-180" : ""
                        }`}
                      />
                    </span>
                  </button>

                  {/* Desktop Dropdown anchored right below this Domain */}
                  {openDomainSlug === domain.slug && (
                    <div
                      role="menu"
                      onMouseEnter={() => openDomainOnHover(domain.slug)}
                      className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-full pt-1.5 w-72 z-50 animate-fadeIn"
                    >
                      <div className="rounded-2xl bg-white border border-blush-200/90 shadow-glow p-2">
                        <div className="flex items-center justify-between px-3 py-2 mb-1 rounded-xl bg-gradient-to-r from-blush-50 to-lavender-50 border border-blush-100">
                          <span className="text-xs font-bold text-blush-700">
                            {`${domain.num}. ${domain.name}`}
                          </span>
                          <Link
                            href={`/category/${domain.slug}`}
                            onClick={() => setOpenDomainSlug(null)}
                            className="text-[11px] font-semibold text-blush-600 hover:underline"
                          >
                            View All →
                          </Link>
                        </div>
                        <div className="max-h-80 overflow-y-auto space-y-0.5">
                          {domain.items.map((sub) => (
                            <Link
                              key={sub.slug}
                              href={`/category/${domain.slug}?subcategory=${encodeURIComponent(
                                sub.slug
                              )}`}
                              onClick={() => setOpenDomainSlug(null)}
                              role="menuitem"
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs sm:text-sm text-ink hover:bg-blush-50 hover:text-blush-700 transition-colors"
                            >
                              <span className="h-5 w-5 rounded-md bg-cream-100 border border-blush-200 text-blush-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                                {`${sub.letter}.`}
                              </span>
                              <span className="font-medium truncate">{sub.label}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Tablet/Mobile Unclipped Dropdown Panel right beneath the Taskbar */}
        {activeDomain && (
          <div className="lg:hidden absolute left-0 right-0 top-full bg-white border-b border-blush-200 shadow-glow z-50 px-4 py-3 animate-fadeIn">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-blush-100">
                <span className="font-display text-base font-bold text-ink">
                  {`${activeDomain.num}. ${activeDomain.name}`}
                </span>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/category/${activeDomain.slug}`}
                    onClick={() => setOpenDomainSlug(null)}
                    className="text-xs font-semibold text-blush-600 underline"
                  >
                    View All
                  </Link>
                  <button
                    type="button"
                    onClick={() => setOpenDomainSlug(null)}
                    className="text-xs text-ink-muted hover:text-ink"
                  >
                    Close
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-64 overflow-y-auto">
                {activeDomain.items.map((sub) => (
                  <Link
                    key={sub.slug}
                    href={`/category/${activeDomain.slug}?subcategory=${encodeURIComponent(
                      sub.slug
                    )}`}
                    onClick={() => setOpenDomainSlug(null)}
                    className="flex items-center gap-2 rounded-xl bg-cream-50 hover:bg-blush-50 border border-blush-100 px-2.5 py-2 text-xs font-medium text-ink"
                  >
                    <span className="font-bold text-blush-600">{`${sub.letter}.`}</span>
                    <span className="truncate">{sub.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
