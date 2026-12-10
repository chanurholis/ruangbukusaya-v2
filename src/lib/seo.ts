// Data terstruktur schema.org (JSON-LD) untuk hasil pencarian Google.
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/constants";
import { jakartaIso } from "@/lib/utils";
import { authorPath, bookPath, reviewPath } from "@/lib/urls";
import { coverUrl, type Cover } from "@/lib/cdn";
import type { BookDetail } from "@/lib/books";
import type { Review, ReviewSummary } from "@/types/review";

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

/** Ulasan buku → `Review` (bisa tampil dengan bintang di Google); tanpa judul buku → `BlogPosting`.
 *  `cover`: sampul RBS CDN buku yang diulas, dipakai sebagai `image` buku (JPG asli, PRD F5). */
export function reviewLd(review: Review, wordCount: number, cover?: Cover | null) {
  const url = absolute(reviewPath(review.slug));
  const author = {
    "@type": "Person",
    name: review.author,
    ...(review.author_username && { url: absolute(authorPath(review.author_username)) }),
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
      ...(cover && { image: coverUrl(cover) }),
      ...(review.book_slug && { "@id": `${absolute(bookPath(review.book_slug))}#book`, url: absolute(bookPath(review.book_slug)) }),
      ...(review.book_author && { author: { "@type": "Person", name: review.book_author } }),
    },
    ...(review.rating && {
      reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 1 },
    }),
  };
}

export function profileLd(user: { name: string; username: string; status: string | null; createdAt: Date }) {
  const url = absolute(authorPath(user.username));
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

/** Halaman buku → `Book` dengan rating rata-rata dan ulasan-ulasannya; `image` = sampul RBS CDN bila ada. */
export function bookLd(book: BookDetail, reviews: ReviewSummary[], cover?: Cover | null) {
  const url = absolute(bookPath(book.slug));
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    "@id": `${url}#book`,
    name: book.title,
    url,
    image: cover ? [coverUrl(cover), `${url}/opengraph-image`] : `${url}/opengraph-image`,
    ...(book.author && { author: { "@type": "Person", name: book.author } }),
    ...(book.avg_rating &&
      book.rating_count > 0 && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: book.avg_rating,
          ratingCount: book.rating_count,
          reviewCount: book.review_count,
          bestRating: 5,
          worstRating: 1,
        },
      }),
    review: reviews.slice(0, 10).map((r) => ({
      "@type": "Review",
      name: r.title,
      url: absolute(reviewPath(r.slug)),
      datePublished: jakartaIso(r.date),
      author: { "@type": "Person", name: r.author },
      ...(r.rating && { reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 } }),
    })),
  };
}
