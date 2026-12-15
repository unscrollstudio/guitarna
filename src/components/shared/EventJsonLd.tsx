import { getTranslations } from "next-intl/server";
import { event, venue, artists, artistCredit } from "@/content/event";
import { siteConfig } from "@/config/site.config";

/** JSON-LD Event schema (start/end with +01:00, offline, free). */
export async function EventJsonLd({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "meta" });
  const url = `${siteConfig.siteUrl}/${locale}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "GuitarNA Expo 2027",
    alternateName: "GuitarNA Expo, 2nd edition",
    description: t("defaultDescription"),
    startDate: event.start,
    endDate: event.end,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    isAccessibleForFree: true,
    inLanguage: locale === "ar" ? "ar-DZ" : locale,
    url,
    image: [`${url}/opengraph-image`],
    location: {
      "@type": "Place",
      name: venue.name,
      address: {
        "@type": "PostalAddress",
        addressLocality: `${venue.district}, ${venue.city}`,
        addressRegion: "Alger",
        addressCountry: venue.country,
      },
    },
    organizer: {
      "@type": "Person",
      name: siteConfig.contacts.organiser.displayName,
      alternateName: siteConfig.contacts.organiser.brand,
      email: siteConfig.contacts.organiser.email,
      telephone: siteConfig.contacts.organiser.phone.replace(/\s/g, ""),
    },
    offers: {
      "@type": "Offer",
      price: 0,
      priceCurrency: "DZD",
      availability: "https://schema.org/LimitedAvailability",
      url: `${url}/register`,
      validThrough: event.end,
    },
    performer: siteConfig.features.showArtists
      ? artists.map((a) => ({ "@type": "PerformingGroup", name: artistCredit(a) }))
      : undefined,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
