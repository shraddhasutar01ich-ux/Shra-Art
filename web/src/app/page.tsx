import { WelcomeHome } from "@/components/WelcomeHome";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "Shra Art",
    description: "Shra Art — Managed by Shraddha Sutar. Made with Love, Gifted with Emotions.",
    telephone: "+91 8830218613",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <WelcomeHome />
    </>
  );
}
