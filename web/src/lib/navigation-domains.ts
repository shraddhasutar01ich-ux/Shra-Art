export interface TaskbarSubItem {
  letter: string;
  label: string;
  slug: string;
}

export interface TaskbarDomain {
  num: number;
  name: string;
  slug: string;
  icon: "Flower2" | "Gift" | "Mail" | "Frame" | "Sparkles" | "PackagePlus" | "Layers";
  description: string;
  imageUrl: string;
  items: TaskbarSubItem[];
}

export const OWNER_PHONE = "8830218613";
export const OWNER_PHONE_DISPLAY = "+91 88302 18613";
export const WHATSAPP_URL = "https://wa.me/918830218613";

export const TASKBAR_DOMAINS: TaskbarDomain[] = [
  {
    num: 1,
    name: "Bouquets",
    slug: "bouquets",
    icon: "Flower2",
    description:
      "Handcrafted photos + Cadbury bouquets, chocolate, cosmetics, cloth, rose, shoes, watch, baby, mini & customized bouquets.",
    imageUrl: "/images/bouquets/photos-cadbury-02.jpg",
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
    icon: "Gift",
    description:
      "Curated box hampers for male & female, chocolate overloaded hampers, mini hampers & customized gift boxes.",
    imageUrl: "/images/instagram/post-06.jpg",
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
    icon: "Mail",
    description:
      "Handmade heart cards, unfolding booklets, square cards, mini cards & customized birthday greeting cards.",
    imageUrl: "/images/instagram/post-23.jpg",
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
    icon: "Frame",
    description:
      "Normal frames, friends photo frames, couple photo frames, mini cards & customized photo keepsake frames.",
    imageUrl: "/images/products/cat-frame.jpg",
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
    icon: "Sparkles",
    description:
      "Forever chenille pipe-cleaner bouquets, flowers, key chains, home decor, hair accessories & customized items.",
    imageUrl: "/images/instagram/post-02.jpg",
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
    icon: "PackagePlus",
    description:
      "Special occasion combos: Rakshabandhan combos, Friendship Day combos & customized gift combos.",
    imageUrl: "/images/instagram/post-10.jpg",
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
    icon: "Layers",
    description:
      "Mobile cover stickers, mini bouquets, mini gift hampers, Polaroid photos & handmade decorative boxes.",
    imageUrl: "/images/instagram/post-19.jpg",
    items: [
      { letter: "A", label: "Mobile Cover Sticker", slug: "mobile-cover-sticker" },
      { letter: "B", label: "Mini Bouquet", slug: "other-mini-bouquet" },
      { letter: "C", label: "Mini Gift Hamper", slug: "other-mini-gift-hamper" },
      { letter: "D", label: "Polaroids Photos", slug: "polaroids-photos" },
      { letter: "E", label: "Decorative Box", slug: "decorative-box" },
    ],
  },
];
