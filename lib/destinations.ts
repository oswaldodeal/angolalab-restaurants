// Shared destination catalogue. Images remain null until rights and visual accuracy are reviewed.
export type DestinationImage = { src: string; kind: 'photograph' | 'illustration'; credit: string; rights: string };
export type Destination = { id: string; slug: string; pt: string; en: string; countryPt: string; countryEn: string; image: DestinationImage | null };
export const destinations: readonly Destination[] = [
  {
    "id": "ao-luanda",
    "slug": "luanda",
    "pt": "Luanda",
    "en": "Luanda",
    "countryPt": "Angola",
    "countryEn": "Angola",
    "image": null
  },
  {
    "id": "pt-lisboa",
    "slug": "lisbon",
    "pt": "Lisboa",
    "en": "Lisbon",
    "countryPt": "Portugal",
    "countryEn": "Portugal",
    "image": null
  },
  {
    "id": "ao-benguela",
    "slug": "benguela",
    "pt": "Benguela",
    "en": "Benguela",
    "countryPt": "Angola",
    "countryEn": "Angola",
    "image": null
  },
  {
    "id": "ao-lubango",
    "slug": "lubango",
    "pt": "Lubango",
    "en": "Lubango",
    "countryPt": "Angola",
    "countryEn": "Angola",
    "image": null
  },
  {
    "id": "gb-london",
    "slug": "london",
    "pt": "Londres",
    "en": "London",
    "countryPt": "Reino Unido",
    "countryEn": "United Kingdom",
    "image": null
  },
  {
    "id": "nl-amsterdam",
    "slug": "amsterdam",
    "pt": "Amesterdão",
    "en": "Amsterdam",
    "countryPt": "Países Baixos",
    "countryEn": "Netherlands",
    "image": null
  }
];
export function findDestination(id: string) { return destinations.find(d => d.id === id || d.slug === id); }
