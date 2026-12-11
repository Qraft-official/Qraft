import { HomeGate } from "@/components/HomeGate";
import { PublicLanding } from "@/components/PublicLanding";
import { CANONICAL_ORIGIN, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/constants";
import { isHomeRecommendationCandidate } from "@/lib/home-recommendations";
import { fetchOfficialProblemPreviews, fetchPublicProblemPreviews, PUBLIC_HOME_LIMIT } from "@/lib/public-catalog";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

const homeUrl = `${CANONICAL_ORIGIN}/`;
const homeImageUrl = `${CANONICAL_ORIGIN}/icon.png`;

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: homeUrl },
  robots: { index: true, follow: true },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "Qraft",
    type: "website",
    locale: "ja_JP",
    url: homeUrl,
    images: [
      {
        url: homeImageUrl,
        width: 1024,
        height: 1024,
        alt: "Qraft",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [homeImageUrl],
  },
};

const homeStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${homeUrl}#website`,
      url: homeUrl,
      name: "Qraft",
      alternateName: "クラフト",
      description: SITE_DESCRIPTION,
      inLanguage: "ja",
      publisher: { "@id": `${homeUrl}#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${homeUrl}#organization`,
      url: homeUrl,
      name: "Qraft",
      alternateName: "クラフト",
      logo: {
        "@type": "ImageObject",
        url: homeImageUrl,
        width: 1024,
        height: 1024,
      },
    },
  ],
};

export default async function HomePage() {
  const [officialProblems, problems] = await Promise.all([
    fetchOfficialProblemPreviews(),
    fetchPublicProblemPreviews(PUBLIC_HOME_LIMIT * 2),
  ]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homeStructuredData).replace(/</g, "\\u003c"),
        }}
      />
      <HomeGate>
        <PublicLanding officialProblems={officialProblems} problems={problems.filter(isHomeRecommendationCandidate).slice(0, PUBLIC_HOME_LIMIT)} />
      </HomeGate>
    </>
  );
}
