// Data terstruktur schema.org (JSON-LD) untuk hasil pencarian Google.
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/constants";
import { jakartaIso } from "@/lib/utils";
import type { Review } from "@/types/review";

const publisher = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/icon/512`, width: 512, height: 512 },
};

export const absolute = (path: string) => `${SITE_URL}${path}`;

export const toIso = (d: Date | string | null | undefined) => (d ? new Date(d).toISOString() : undefined);

export function websiteLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      inLanguage: "id-ID",
      publisher: { "@id": publisher["@id"] },
    },
    { "@context": "https://schema.org", ...publisher },
  ];
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

/** Ulasan buku → `Review` (bisa tampil dengan bintang di Google); tanpa judul buku → `BlogPosting`. */
export function reviewLd(review: Review, wordCount: number) {
  const url = absolute(`/reviews/${review.slug}`);
  const author = {
    "@type": "Person",
    name: review.author,
    ...(review.author_username && { url: absolute(`/author/${review.author_username}`) }),
  };
  const common = {
    "@context": "https://schema.org",
    "@id": `${url}#review`,
    headline: review.title,
    name: review.title,
    description: review.excerpt,
    url,
    mainEntityOfPage: url,
    image: `${url}/opengraph-image`,
    datePublished: jakartaIso(review.date),
    dateModified: toIso(review.updated_at) ?? jakartaIso(review.date),
    inLanguage: "id-ID",
    wordCount,
    author,
    publisher: { "@id": publisher["@id"] },
    ...(review.category && { articleSection: review.category }),
  };

  if (!review.book_title) return { ...common, "@type": "BlogPosting" };

  return {
    ...common,
    "@type": "Review",
    itemReviewed: {
      "@type": "Book",
      name: review.book_title,
      ...(review.book_author && { author: { "@type": "Person", name: review.book_author } }),
    },
    ...(review.rating && {
      reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 1 },
    }),
  };
}

export function profileLd(user: { name: string; username: string; status: string | null; createdAt: Date }) {
  const url = absolute(`/author/${user.username}`);
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url,
    dateCreated: toIso(user.createdAt),
    mainEntity: {
      "@type": "Person",
      name: user.name,
      alternateName: user.username,
      url,
      ...(user.status && { description: user.status }),
    },
  };
}
