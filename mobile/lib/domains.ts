export interface MobileSubItem {
  letter: string;
  label: string;
  slug: string;
}

export interface MobileDomain {
  num: number;
  name: string;
  slug: string;
  icon: "flower-outline" | "gift-outline" | "mail-outline" | "image-outline" | "sparkles-outline" | "cube-outline" | "layers-outline";
  items: MobileSubItem[];
}

export const OWNER_PHONE = "8830218613";
export const WHATSAPP_URL = "https://wa.me/918830218613";

export const MOBILE_DOMAINS: MobileDomain[] = [
  {
    num: 1,
    name: "Bouquets",
    slug: "bouquets",
    icon: "flower-outline",
    items: [
      { letter: "A", label: "Photos + Cadbury Bouquet", slug: "photos-bouquet" },
      { letter: "B", label: "Chocolate Bouquet", slug: "chocolate-bouquet" },
      { letter: "C", label: "Cosmetics Bouquet", slug: "cosmetics-bouquet" },
      { letter: "D", label: "Cloth Bouquet", slug: "cloth-bouquet" },
      { letter: "E", label: "Rose Bouquet", slug: "rose-bouquet" },
      { letter: "F", label: "Shoes Bouquet", slug: "shoes-bouquet" },
      { letter: "G", label: "Watch Bouquet", slug: "watch-bouquet" },
      { letter: "H", label: "Baby Bouquet", slug: "baby-bouquet" },
      { letter: "I", label: "Mini Bouquet", slug: "mini-bouquet" },
      { letter: "J", label: "Customized Bouquet", slug: "customized-bouquet" },
    ],
  },
  {
    num: 2,
    name: "Box Gift Hamper",
    slug: "box-gift-hamper",
    icon: "gift-outline",
    items: [
      { letter: "A", label: "Box Hamper for Male", slug: "box-hamper-for-male" },
      { letter: "B", label: "Box Hamper for Female", slug: "box-hamper-for-female" },
      { letter: "C", label: "Chocolate Overloaded Hamper", slug: "chocolate-overloaded-hamper" },
      { letter: "D", label: "Mini Hamper", slug: "mini-hamper" },
      { letter: "E", label: "Customized Hamper", slug: "customized-hamper" },
    ],
  },
  {
    num: 3,
    name: "Birthday Cards",
    slug: "birthday-cards",
    icon: "mail-outline",
    items: [
      { letter: "A", label: "Heart Card", slug: "heart-card" },
      { letter: "B", label: "Booklet", slug: "booklet" },
      { letter: "C", label: "Square Card", slug: "square-card" },
      { letter: "D", label: "Mini Card", slug: "mini-card" },
      { letter: "E", label: "Customized Cards", slug: "customized-cards" },
    ],
  },
  {
    num: 4,
    name: "Photo Frame",
    slug: "photo-frame",
    icon: "image-outline",
    items: [
      { letter: "A", label: "Normal Frame", slug: "normal-frame" },
      { letter: "B", label: "Friends Photo Frame", slug: "friends-photo-frame" },
      { letter: "C", label: "Couple Photo Frame", slug: "couple-photo-frame" },
      { letter: "D", label: "Mini Cards", slug: "frame-mini-cards" },
      { letter: "E", label: "Customized Photo Frame", slug: "customized-photo-frame" },
    ],
  },
  {
    num: 5,
    name: "Pipe Cleaner Items",
    slug: "pipe-cleaner-items",
    icon: "sparkles-outline",
    items: [
      { letter: "A", label: "Bouquets", slug: "pipe-cleaner-bouquets" },
      { letter: "B", label: "Flowers", slug: "pipe-cleaner-flowers" },
      { letter: "C", label: "Key Chains", slug: "pipe-cleaner-keychains" },
      { letter: "D", label: "Home Decor", slug: "pipe-cleaner-home-decor" },
      { letter: "E", label: "Accessories", slug: "pipe-cleaner-accessories" },
      { letter: "F", label: "Customized Items", slug: "pipe-cleaner-customized-items" },
    ],
  },
  {
    num: 6,
    name: "Combo",
    slug: "combo",
    icon: "cube-outline",
    items: [
      { letter: "A", label: "Rakshabandhan Combo", slug: "rakshabandhan-combo" },
      { letter: "B", label: "Friendship Day Combo", slug: "friendship-day-combo" },
      { letter: "C", label: "Customized Combo", slug: "customized-combo" },
    ],
  },
  {
    num: 7,
    name: "Other",
    slug: "other",
    icon: "layers-outline",
    items: [
      { letter: "A", label: "Mobile Cover Sticker", slug: "mobile-cover-sticker" },
      { letter: "B", label: "Mini Bouquet", slug: "other-mini-bouquet" },
      { letter: "C", label: "Mini Gift Hamper", slug: "other-mini-gift-hamper" },
      { letter: "D", label: "Polaroids Photos", slug: "polaroids-photos" },
      { letter: "E", label: "Decorative Box", slug: "decorative-box" },
    ],
  },
];
