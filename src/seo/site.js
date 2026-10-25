/**
 * Constantes globales du site, utilisées par src/seo/head.ts (métadonnées et
 * JSON-LD) et par src/routes/__root.tsx (balises globales du document).
 * Toute modification ici se répercute automatiquement dans le HTML pré-rendu.
 */
export const SITE = {
  origin: "https://quintessence-naturopathie.fr",
  name: "Quintessence",
  locale: "fr_FR",
  lang: "fr-FR",
  logo: "https://quintessence-naturopathie.fr/image/Logo%281%29.svg",
  practitioner: {
    name: "Delphine",
    jobTitle: "Naturopathe et réflexologue",
    training: "École Plantasanté",
  },
  address: {
    street: "",
    postalCode: "90380",
    locality: "Roppe",
    region: "Bourgogne-Franche-Comté",
    country: "FR",
  },
  geo: {
    latitude: 47.6671103,
    longitude: 6.9107396,
  },
  phone: "+33767728236",
  phoneDisplay: "07 67 72 82 36",
  email: "quintessence.delphine@gmail.com",
  areaServed: [
    "Roppe",
    "Belfort",
    "Belfort et environs",
    "Sundgau",
    "Haute-Saône",
    "Bourgogne-Franche-Comté",
  ],
  services: [
    "Naturopathie",
    "Réflexologie plantaire",
    "Réflexologie palmaire",
    "Réflexologie crânio-faciale",
    "Reiki",
    "Fleurs de Bach",
    "Massage des 5 continents",
  ],
};
