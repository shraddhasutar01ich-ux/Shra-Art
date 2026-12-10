export type InstagramSectionId =
  | "bouquets"
  | "hampers-boxes"
  | "cards-scrapbooks"
  | "budget-festive"
  | "single-blooms-catalog";

export interface InstagramSection {
  id: InstagramSectionId;
  title: string;
  subtitle: string;
  badge: string;
  categorySlug: string;
}

export interface InstagramPostItem {
  id: number;
  postNumber: number;
  title: string;
  description: string;
  date: string;
  type: "Photo" | "Carousel" | "Reel";
  instagramUrl: string;
  imageUrl: string;
  sectionId: InstagramSectionId;
  productSlug: string;
  priceHint: string;
  tags: string[];
}

export const IG_PROFILE = {
  name: "Shraddha Sutar",
  handle: "@shra_art_1610",
  url: "https://www.instagram.com/shra_art_1610/",
  avatarUrl: "/images/shra-art-logo.png",
  followers: "597+",
  following: "10",
  totalPostsOnIg: 76,
  publiclyLoadedCount: 24,
  location: "Ichalkaranji, Kolhapur, Maharashtra",
  bioLines: [
    "Handmade gifts made with Love 🌟",
    "Bouquets • Box surprises • Gift Hampers",
    "DM to Orders 📩",
    "📍 Ichalkaranji, Kolhapur, Maharashtra.",
  ],
  highlights: [
    { label: "📈 Studio Growth", slug: "/shop" },
    { label: "Feedback 🪬", slug: "/#reviews" },
    { label: "Frames 🖼️", slug: "/category/photo-frame" },
    { label: "🌷 Florals", slug: "/category/pipe-cleaner-items" },
    { label: "Bouquet!", slug: "/category/bouquets" },
    { label: "Gift Hamper!", slug: "/category/box-gift-hamper" },
    { label: "Drawing 🌟", slug: "/category/other" },
  ],
};

export const IG_SECTIONS: InstagramSection[] = [
  {
    id: "bouquets",
    title: "1. Pipe-Cleaner, Photo & Custom Bouquets",
    subtitle:
      "Hand-twisted chenille lilies & daisies, Polaroid memory bouquets, Dairy Milk & KitKat bouquets, cosmetic bouquets, and surprise sneaker/watch arrangements.",
    badge: "12 Posts • Signature Bouquets",
    categorySlug: "bouquets",
  },
  {
    id: "hampers-boxes",
    title: "2. Curated Gift Boxes & Luxury Hampers",
    subtitle:
      "Men's luxury perfume & wallet boxes, budget-friendly gifts for him, pink Happy Birthday skincare & jewelry hampers, and Friendship Day jar bundles.",
    badge: "6 Posts • Gift Boxes & Hampers",
    categorySlug: "box-gift-hamper",
  },
  {
    id: "cards-scrapbooks",
    title: "3. Birthday Cards & Handmade Scrapbooks",
    subtitle:
      "Heart-embellished Happy Birthday photo cards and hand-lettered unfolding memory scrapbooks filled with Polaroid snapshots.",
    badge: "2 Posts • Cards & Scrapbooks",
    categorySlug: "birthday-cards",
  },
  {
    id: "budget-festive",
    title: "4. Festive & Occasion Gift Combos",
    subtitle:
      "Handcrafted Rakshabandhan festive hampers & Friendship Day surprise combo packs tailored to your celebration.",
    badge: "2 Posts • Festive Combos",
    categorySlug: "combo",
  },
  {
    id: "single-blooms-catalog",
    title: "5. Single Stems, Custom Menu & Studio Catalog",
    subtitle:
      "Handmade crimson pipe-cleaner hibiscus stems plus our official Shra_art @shra_art_1610 custom gifting menu.",
    badge: "2 Posts • Studio Showcase",
    categorySlug: "other",
  },
];

export const INSTAGRAM_POSTS: InstagramPostItem[] = [
  // Section 1: Bouquets (12 posts)
  {
    id: 2,
    postNumber: 2,
    title: "Pink Pipe-Cleaner Lily & Pastel Ribbon Bouquet",
    description:
      "Pinned Reel showcasing our hand-shaped pink chenille stem lily paired with delicate mini blossoms, cream gold-edged wrapping, white tulle, and hot-pink satin bow.",
    date: "May 17, 2026",
    type: "Reel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/reel/DYcbGaGt6np/",
    imageUrl: "/images/instagram/post-02.jpg",
    sectionId: "bouquets",
    productSlug: "pink-pipe-cleaner-lily-pastel-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["Pipe Cleaner", "Lily", "Everlasting"],
  },
  {
    id: 7,
    postNumber: 7,
    title: "Polaroid Memory & Pastel Hair-Clip Bouquet",
    description:
      "Personalized Polaroid snapshot bouquet styled with a yellow plumeria clip, pastel flower claw clips, tiny love notes, and pink satin bow.",
    date: "Dec 05, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DgmN59aAPK_/",
    imageUrl: "/images/instagram/post-07.jpg",
    sectionId: "bouquets",
    productSlug: "polaroid-memory-hair-clip-photos-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["Photo Bouquet", "Hair Clips", "Best Friend"],
  },
  {
    id: 8,
    postNumber: 8,
    title: "Happy Birthday Daddy — Custom Polaroid Bouquet",
    description:
      "Frosted translucent Korean wrap bouquet brimming with family Polaroids, 'Happy Birthday Daddy' & 'Best Dad' toppers, finished with a blush satin bow.",
    date: "Dec 05, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/Dgl5xHsAI5E/",
    imageUrl: "/images/instagram/post-08.jpg",
    sectionId: "bouquets",
    productSlug: "happy-birthday-daddy-photos-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["Father's Day", "Birthday", "Polaroids"],
  },
  {
    id: 11,
    postNumber: 11,
    title: "Coral Pink Pipe-Cleaner Lily & Heart Stem Bouquet",
    description:
      "Bright coral-pink chenille lily bouquet accented with a twisted pipe-cleaner heart stem and cream-gold paper wrapped in crisp white satin ribbon.",
    date: "Aug 23, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DcYcjH8GeFW/",
    imageUrl: "/images/instagram/post-11.jpg",
    sectionId: "bouquets",
    productSlug: "pink-pipe-cleaner-lily-pastel-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["Pipe Cleaner", "Heart Stem", "Romantic"],
  },
  {
    id: 14,
    postNumber: 14,
    title: "Black & Gold Red Rose Wristwatch Luxury Bouquet",
    description:
      "Statement black-and-gold Korean wrap bouquet featuring eternal crimson roses, dried baby's breath, and a mounted gift wristwatch.",
    date: "Jul 22, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DbGZUk_mT3t/",
    imageUrl: "/images/instagram/post-14.jpg",
    sectionId: "bouquets",
    productSlug: "black-gold-rose-watch-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["For Him", "Wristwatch", "Luxury Wrap"],
  },
  {
    id: 15,
    postNumber: 15,
    title: "Assorted Mini Single-Rose Bouquet Collection",
    description:
      "Batch of 9 petite single-stem forever rose bouquets wrapped in crimson, lilac, peach, blush, and black papers for return gifts & celebrations.",
    date: "Jul 18, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/Da7TET1j41v/",
    imageUrl: "/images/instagram/post-15.jpg",
    sectionId: "bouquets",
    productSlug: "assorted-pastel-mini-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["Mini Bouquet", "Bulk Favors", "Events"],
  },
  {
    id: 16,
    postNumber: 16,
    title: "White Pipe-Cleaner Daisy Sunburst Bouquet",
    description:
      "Hand-crafted white daisies with sunny yellow centers wrapped in cream-gold paper and tied with a butter-yellow satin ribbon.",
    date: "Jul 14, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DayKwmij_A4/",
    imageUrl: "/images/instagram/post-16.jpg",
    sectionId: "bouquets",
    productSlug: "bespoke-customized-theme-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["Daisies", "Friendship", "Sunny"],
  },
  {
    id: 17,
    postNumber: 17,
    title: "Custom Sneaker & Baby's Breath Surprise Bouquet",
    description:
      "Showstopper bespoke bouquet crafted around light-blue sneakers and fresh baby's breath for unforgettable milestone surprises.",
    date: "Jul 12, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/Dashdt2mWQz/",
    imageUrl: "/images/instagram/post-17.jpg",
    sectionId: "bouquets",
    productSlug: "custom-shoes-babys-breath-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["Custom Gift", "Surprise Bouquet", "For Him"],
  },
  {
    id: 18,
    postNumber: 18,
    title: "Pearl-Center Blush Pipe-Cleaner Blossom Bouquet",
    description:
      "6-petal hand-twisted pink chenille flower topped with dainty faux pearls, mini companion blooms, and magenta satin ribbon.",
    date: "Jul 09, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DaktBVCmZye/",
    imageUrl: "/images/instagram/post-18.jpg",
    sectionId: "bouquets",
    productSlug: "bespoke-customized-theme-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["Pearl Accent", "Blush", "Handmade"],
  },
  {
    id: 20,
    postNumber: 20,
    title: "Vintage Newspaper Sunflower, Lily & Tulip Bouquet",
    description:
      "Radiant mix of handmade pipe-cleaner sunflower, pastel lily, tulip, and daisies wrapped in vintage newsprint paper with pink bow.",
    date: "Jul 04, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DaXv6y2mRM-/",
    imageUrl: "/images/instagram/post-20.jpg",
    sectionId: "bouquets",
    productSlug: "newspaper-sunflower-pipe-cleaner-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["Sunflower", "Newspaper Wrap", "Multi-Bloom"],
  },
  {
    id: 21,
    postNumber: 21,
    title: "Black & Gold Polaroid, Dairy Milk & KitKat Bouquet",
    description:
      "Chic black-and-gold double wrap bouquet packed with Dairy Milk & KitKat bars, preserved baby's breath, and custom Polaroid photos.",
    date: "Jul 03, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DaV5QYKk90W/",
    imageUrl: "/images/instagram/post-21.jpg",
    sectionId: "bouquets",
    productSlug: "black-gold-chocolate-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["Chocolate Bouquet", "Cadbury", "Polaroids"],
  },
  {
    id: 24,
    postNumber: 24,
    title: "Polaroid & Glam Cosmetics Bouquet (Fit Me & Lakmé)",
    description:
      "Dreamy customized beauty bouquet featuring foundation, eyeliner, lip gloss, eye palette, baby's breath, and glossy Polaroid memories.",
    date: "Jun 27, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DaGHSnqm9tY/",
    imageUrl: "/images/instagram/post-24.jpg",
    sectionId: "bouquets",
    productSlug: "polaroid-glam-cosmetics-bouquet",
    priceHint: "Enquire: 8830218613",
    tags: ["Cosmetic Bouquet", "Makeup", "Birthday"],
  },

  // Section 2: Curated Gift Boxes & Luxury Hampers (6 posts)
  {
    id: 3,
    postNumber: 3,
    title: "Gentleman's Black Box Hamper (Perfume, Wallet & Shades)",
    description:
      "Pinned luxury black hamper for men packed with Arabian Aroma perfume, sleek wallet, classic sunglasses, mini red rose bouquet & red/white blooms.",
    date: "May 13, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DYSnE86k7Mv/",
    imageUrl: "/images/instagram/post-03.jpg",
    sectionId: "hampers-boxes",
    productSlug: "box-hamper-for-male-luxury",
    priceHint: "Enquire: 8830218613",
    tags: ["For Him", "Perfume & Wallet", "Luxury Box"],
  },
  {
    id: 4,
    postNumber: 4,
    title: "Beige Gold-Window Perfume, Pendant & Chocolate Box",
    description:
      "Warm beige keepsake box housing a delicate gold pendant necklace, Bella Vita perfume, Snickers, Dairy Milk, Ferrero Rocher & purple roses.",
    date: "Dec 07, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DgreVvRgIds/",
    imageUrl: "/images/instagram/post-04.jpg",
    sectionId: "hampers-boxes",
    productSlug: "chocolate-overloaded-hamper-box",
    priceHint: "Enquire: 8830218613",
    tags: ["Jewellery", "Chocolates", "Bella Vita"],
  },
  {
    id: 5,
    postNumber: 5,
    title: "Ribbon-Tied Keepsake Gift Box for Him",
    description:
      "Botanical gold-and-ivory keepsake gift box tied in crisp crimson satin ribbon—curated for thoughtful surprises for him.",
    date: "Dec 06, 2026",
    type: "Reel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/reel/DgnSli4pSY4/",
    imageUrl: "/images/instagram/post-05.jpg",
    sectionId: "hampers-boxes",
    productSlug: "botanical-ribbon-box-hamper-male",
    priceHint: "Enquire: 8830218613",
    tags: ["For Him", "Ribbon Box", "Reel"],
  },
  {
    id: 6,
    postNumber: 6,
    title: "Pink 'Happy Birthday' Skincare, Earrings & Treats Box",
    description:
      "Festive pink birthday hamper with banner bunting, Mamaearth face wash, Bella Vita perfume, Adorea earrings, KitKat, Dairy Milk & Ferrero Rocher.",
    date: "Dec 06, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DgnFAG1kkXk/",
    imageUrl: "/images/instagram/post-06.jpg",
    sectionId: "hampers-boxes",
    productSlug: "box-hamper-for-female-pink",
    priceHint: "Enquire: 8830218613",
    tags: ["Birthday Box", "Skincare", "Chocolates"],
  },
  {
    id: 9,
    postNumber: 9,
    title: "Blush Dot & Key, Bella Vita & Lakmé Self-Care Box",
    description:
      "Pastel pink magnetic-flap hamper curated with Bella Vita mist, Dot & Key face wash, Lakmé compact, lip gloss, nail lacquers, Snickers & peach blooms.",
    date: "Sep 07, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/Dc_p2xYmcnE/",
    imageUrl: "/images/instagram/post-09.jpg",
    sectionId: "hampers-boxes",
    productSlug: "custom-theme-box-hamper",
    priceHint: "Enquire: 8830218613",
    tags: ["Self-Care", "Cosmetics", "Pastel Box"],
  },
  {
    id: 13,
    postNumber: 13,
    title: "Happy Friendship Day Ribbon-Tied Jar Hampers",
    description:
      "Clear keepsake jar hampers topped with glossy pink satin bows, personalized tags, chocolates & friendship trinkets.",
    date: "Jul 25, 2026",
    type: "Reel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/reel/DbN6_KMNljT/",
    imageUrl: "/images/instagram/post-13.jpg",
    sectionId: "hampers-boxes",
    productSlug: "ribbon-tied-mini-gift-hamper-other",
    priceHint: "Enquire: 8830218613",
    tags: ["Friendship Day", "Gift Jar", "Bestie"],
  },

  // Section 3: Birthday Cards & Handmade Scrapbooks (2 posts)
  {
    id: 19,
    postNumber: 19,
    title: "Handmade 'Happy Birthday' Folding Photo & Letter Scrapbook",
    description:
      "Unfolding multi-panel birthday memory spread filled with hand-written messages, doodles, stickers & cherished friend photos.",
    date: "Jul 05, 2026",
    type: "Reel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/reel/DaaUy7_tjx0/",
    imageUrl: "/images/instagram/post-19.jpg",
    sectionId: "cards-scrapbooks",
    productSlug: "unfolding-happy-birthday-booklet",
    priceHint: "Enquire: 8830218613",
    tags: ["Booklet", "Handwritten", "Best Friend"],
  },
  {
    id: 23,
    postNumber: 23,
    title: "Heart-Embellished 'Happy Birthday' Custom Photo Card",
    description:
      "Handmade trifold Happy Birthday greeting card decorated with foam hearts, Polaroid portraits & personal birthday notes.",
    date: "Jul 02, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DaSRK6WDSye/",
    imageUrl: "/images/instagram/post-23.jpg",
    sectionId: "cards-scrapbooks",
    productSlug: "heart-embellished-birthday-card",
    priceHint: "Enquire: 8830218613",
    tags: ["Birthday Card", "Photo Card", "Handmade"],
  },

  // Section 4: Festive & Occasion Gift Combos (2 posts)
  {
    id: 10,
    postNumber: 10,
    title: "Happy Rakshabandhan Festive Hampers",
    description:
      "Festive Rakhi gifting organza pouches & gift trays with nail paint, Dairy Milk, scrunchies, clips & earrings.",
    date: "Aug 23, 2026",
    type: "Photo",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DcYmWUbv_LR/",
    imageUrl: "/images/instagram/post-10.jpg",
    sectionId: "budget-festive",
    productSlug: "rakshabandhan-festive-combo",
    priceHint: "Enquire: 8830218613",
    tags: ["Rakshabandhan", "Combo", "Organza Pouch"],
  },
  {
    id: 12,
    postNumber: 12,
    title: "Celebrate Friendship Day Mini Hampers",
    description:
      "Six adorable Friendship Day packs curated with pearl bracelets, chocolates, keychains, earrings, scrunchies & friendship cards.",
    date: "Jul 30, 2026",
    type: "Photo",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DbafH7OvUX4/",
    imageUrl: "/images/instagram/post-12.jpg",
    sectionId: "budget-festive",
    productSlug: "friendship-day-combo-pack",
    priceHint: "Enquire: 8830218613",
    tags: ["Friendship Day", "Combo", "Mini Gift"],
  },

  // Section 5: Single Stems & Studio Catalog (2 posts)
  {
    id: 22,
    postNumber: 22,
    title: "Handmade Crimson Pipe-Cleaner Hibiscus Stem",
    description:
      "Intricately sculpted velvety red pipe-cleaner hibiscus flower with white stamen detail and lush green chenille stem.",
    date: "Jul 02, 2026",
    type: "Carousel",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DaTSX54jyxc/",
    imageUrl: "/images/instagram/post-22.jpg",
    sectionId: "single-blooms-catalog",
    productSlug: "handmade-hibiscus-pipe-cleaner-flowers",
    priceHint: "Enquire: 8830218613",
    tags: ["Single Stem", "Hibiscus", "Pipe Cleaner"],
  },
  {
    id: 1,
    postNumber: 1,
    title: "Shra_art Official Handmade Gifts Menu & QR Flyer",
    description:
      "Pinned studio showcase listing all bespoke Shra Art categories: Pipe Cleaner Bouquets, Cadbury, Cosmetic, Jewellery & Hot Wheels Bouquets, Photo Magazines, Hampers & Cards.",
    date: "Jun 06, 2026",
    type: "Photo",
    instagramUrl: "https://www.instagram.com/shra_art_1610/p/DZPEznetoUz/",
    imageUrl: "/images/instagram/post-01.jpg",
    sectionId: "single-blooms-catalog",
    productSlug: "customized-pipe-cleaner-items",
    priceHint: "Call 8830218613",
    tags: ["Official Menu", "@shra_art_1610", "Custom Orders"],
  },
];
