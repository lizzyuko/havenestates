/**
 * Property photography.
 *
 * Photos are from Unsplash (free to use under the Unsplash License) and are
 * served from Unsplash's CDN, as Unsplash asks. To use local files instead,
 * drop them in /public/images and return "/images/<name>.jpg" from `photo`.
 */
const UNSPLASH = "https://images.unsplash.com";

export function photo(id: string, width = 1600): string {
  return `${UNSPLASH}/${id}?auto=format&fit=crop&w=${width}&q=80`;
}

/** Shown when a listing image fails to load or a listing has none. */
export const FALLBACK_IMAGE = "/images/fallback-property.svg";

export const SITE_IMAGES = {
  hero: photo("photo-1613490493576-7fde63acd811", 2400),
  about: photo("photo-1600607687939-ce8a6c25118c", 1800),
  aboutSecondary: photo("photo-1600566753190-17f0baa2a6c3", 1200),
  cta: photo("photo-1600585154340-be6161a56a0c", 2400),
  contact: photo("photo-1600210492486-724fe5c67fb0", 1600),
  categories: {
    apartment: photo("photo-1545324418-cc1a3fa10c00", 900),
    detached: photo("photo-1600596542815-ffad4c1539a9", 900),
    duplex: photo("photo-1600047509807-ba8f99d2cdde", 900),
    terrace: photo("photo-1628624747186-a941c476b7ef", 900),
    land: photo("photo-1500382017468-9049fed747ef", 900),
  },
} as const;
