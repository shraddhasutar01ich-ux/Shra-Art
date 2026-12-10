import type { Metadata } from "next";
import { InstagramSectionsShowcase } from "@/components/InstagramSectionsShowcase";

export const metadata: Metadata = {
  title: "Instagram Creations by Section (@shra_art_1610)",
  description:
    "Explore all 24 handcrafted creations from @shra_art_1610 organized into Bouquets, Gift Boxes & Hampers, Birthday Cards & Scrapbooks, Festive Budget Hampers, and Single Stems.",
};

export default function InstagramGalleryPage() {
  return (
    <div className="py-12">
      <InstagramSectionsShowcase />
    </div>
  );
}
