import { SITE } from "./site.js";

/**
 * Constructeurs de donnees structurees JSON-LD (schema.org).
 * Utilises par src/seo/head.ts, qui les injecte dans le head natif TanStack Start :
 * le HTML pre-rendu et le DOM rendu a l'execution portent donc exactement les
 * memes donnees structurees.
 *
 * Les donnees de routes sont recues en parametre (et non importees ici) pour que
 * ce module reste utilisable par Node en ESM pur, sans attributs d'import.
 */

const businessId = `${SITE.origin}/#business`;
const websiteId = `${SITE.origin}/#website`;

export function localBusiness(routes) {
  return {
    "@context": "https://schema.org",
    "@type": "HealthAndBeautyBusiness",
    "@id": businessId,
    name: SITE.name,
    description:
      "Cabinet de bien-être holistique à Roppe : naturopathie, réflexologie plantaire, palmaire et crânio-faciale, Reiki, fleurs de Bach et massage des 5 continents.",
    url: `${SITE.origin}/`,
    telephone: SITE.phone,
    email: SITE.email,
    logo: SITE.logo,
    image: routes.home.ogImage,
    priceRange: "€€",
    currenciesAccepted: "EUR",
    address: {
      "@type": "PostalAddress",
      postalCode: SITE.address.postalCode,
      addressLocality: SITE.address.locality,
      addressRegion: SITE.address.region,
      addressCountry: SITE.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.geo.latitude,
      longitude: SITE.geo.longitude,
    },
    areaServed: SITE.areaServed.map((name) => ({
      "@type": "City",
      name,
    })),
    founder: {
      "@type": "Person",
      name: SITE.practitioner.name,
      jobTitle: SITE.practitioner.jobTitle,
    },
    employee: {
      "@type": "Person",
      name: SITE.practitioner.name,
      jobTitle: SITE.practitioner.jobTitle,
      worksFor: { "@id": businessId },
    },
  };
}

export function person() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE.origin}/about-story/#delphine`,
    name: SITE.practitioner.name,
    jobTitle: SITE.practitioner.jobTitle,
    description:
      "Praticienne en naturopathie et réflexologie à Roppe, près de Belfort, formée à l'école Plantasanté.",
    url: `${SITE.origin}/about-story`,
    worksFor: { "@id": businessId },
    knowsAbout: [
      "Naturopathie",
      "Réflexologie",
      "Reiki",
      "Fleurs de Bach",
      "Hygiène de vie",
    ],
  };
}

export function service(routes, routeKey) {
  const route = routes[routeKey];
  const info = route.service;
  if (!info) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE.origin}${route.path}#service`,
    name: info.name,
    description: info.description,
    url: `${SITE.origin}${route.path}`,
    serviceType: info.name,
    provider: { "@id": businessId },
    areaServed: SITE.areaServed.map((name) => ({
      "@type": "City",
      name,
    })),
    offers: info.prices.map((offer) => ({
      "@type": "Offer",
      name: offer.name,
      price: offer.price,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: `${SITE.origin}${route.path}`,
    })),
  };
}

export function faqPage(routes, routeKey) {
  const route = routes[routeKey];
  if (!route.faq || route.faq.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE.origin}${route.path}#faq`,
    mainEntity: route.faq.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: entry.answer,
      },
    })),
  };
}

export function webSite() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    name: SITE.name,
    url: `${SITE.origin}/`,
    inLanguage: SITE.lang,
    publisher: { "@id": businessId },
  };
}

/**
 * Retourne la liste des schemas demandes pour une route, dans l'ordre.
 */
export function buildSchemas(routes, routeKey) {
  const route = routes[routeKey];
  const schemas = [];
  for (const type of route.schema || []) {
    if (type === "LocalBusiness") schemas.push(localBusiness(routes));
    if (type === "Person") schemas.push(person());
    if (type === "Service") schemas.push(service(routes, routeKey));
    if (type === "FAQPage") schemas.push(faqPage(routes, routeKey));
    if (type === "WebSite") schemas.push(webSite());
  }
  return schemas.filter(Boolean);
}
