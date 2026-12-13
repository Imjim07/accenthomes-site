export interface Amenity {
  icon: string;
  label: string;
  description?: string;
}

export interface Photo {
  url: string;
}

export interface Listing {
  id: string;
  name: string;
  description?: string;
  location?: string;
  priceNight: number;
  cautionDeposit?: number;
  cautionLarge?: number;
  maxGuests?: number;
  bedrooms?: number;
  amenities?: (string | Amenity)[];
  photos?: (string | Photo)[];
  image?: string;
  status?: "available" | "booked";
  available?: boolean;
}

export interface DateRange {
  checkIn: string;
  checkOut: string;
}

export interface BlockRange {
  startDate: string;
  endDate: string;
}

export const AMENITY_ICON_MAP: Record<string, string> = {
  wifi: "fa-wifi",
  ac: "fa-snowflake",
  tv: "fa-tv",
  kitchen: "fa-kitchen-set",
  parking: "fa-square-parking",
  pool: "fa-water-ladder",
  security: "fa-shield-halved",
  generator: "fa-bolt",
  washer: "fa-soap",
  balcony: "fa-door-open",
  workspace: "fa-laptop",
  gym: "fa-dumbbell",
  "hot-water": "fa-droplet",
  cctv: "fa-video",
  gated: "fa-lock",
  fridge: "fa-box",
};

export function isListingAvailable(listing: Listing): boolean {
  if (listing.status === "booked") return false;
  if (listing.available === false) return false;
  return true;
}

export function listingCoverPhoto(listing: Listing): string {
  const toUrl = (p: string | Photo) => (typeof p === "string" ? p : p?.url ?? "");
  if (listing.photos && listing.photos.length) return toUrl(listing.photos[0]);
  return listing.image || "";
}

export function listingPhotoUrls(listing: Listing): string[] {
  const toUrl = (p: string | Photo) => (typeof p === "string" ? p : p?.url ?? "");
  if (listing.photos && listing.photos.length) return listing.photos.map(toUrl).filter(Boolean);
  return listing.image ? [listing.image] : [];
}
