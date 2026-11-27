import restaurant1 from "@/assets/restaurant-1.jpg";
import restaurant1b from "@/assets/restaurant-1b.jpg";
import restaurant1c from "@/assets/restaurant-1c.jpg";
import restaurant2 from "@/assets/restaurant-2.jpg";
import restaurant3 from "@/assets/restaurant-3.jpg";
import restaurant4 from "@/assets/restaurant-4.jpg";

import catRomantic from "@/assets/cat-romantic.jpg";
import catFamily from "@/assets/cat-family.jpg";
import catDrinks from "@/assets/cat-drinks.jpg";
import catBuffet from "@/assets/cat-buffet.jpg";
import catCafe from "@/assets/cat-cafe.jpg";
import catParty from "@/assets/cat-party.jpg";

export interface Restaurant {
  id: string;
  name: string;
  image: string;
  gallery: string[];
  /** Menu photos (up to 10) shown on the restaurant screen. */
  menuImages?: string[];
  rating: number;
  reviews: number;
  area: string;
  distance: string;
  /** Numeric distance in km, used for the 10 km / 15 km radius rules. */
  distanceKm: number;
  cuisine: string;
  /** Cuisine tags used by search. */
  cuisines: string[];
  /** Signature dish tags (10-15), searchable but never displayed. */
  dishes: string[];
  priceForTwo: number;
  discount: number;
  /** "percent" (default) or "cash" for flat dollar-off offers. */
  offerType?: "percent" | "cash";
  /** Flat dollars off, for cash offers. */
  cashOff?: number;
  /** Minimum spend required to use a cash offer. */
  minSpend?: number;
  category: string;
  highlights: string[];
  spotlight?: boolean;
  openNow?: boolean;
  /** Tier 1 = premium sit-down, Tier 2 = casual. Used for hero tie-breaks. */
  tier: 1 | 2;
  /** Temporary stacked discount (30/40/50%) active today. */
  flashBoost?: boolean;
  /** Serves alcohol - triggers ID / liquor-law disclaimers. */
  servesAlcohol?: boolean;
  phone: string;
  address: string;
}

export const restaurants: Restaurant[] = [
  {
    id: "r1",
    name: "Maison Lumière",
    image: restaurant1,
    gallery: [restaurant1, restaurant1b, restaurant1c, restaurant2],
    menuImages: [restaurant1b, restaurant1c, restaurant2, restaurant3],
    rating: 4.8,
    reviews: 1240,
    area: "Downtown",
    distance: "0.6 km",
    distanceKm: 0.6,
    cuisine: "French · Steakhouse",
    cuisines: ["French", "Steakhouse"],
    dishes: ["Truffle Filet", "Lobster Bisque", "Crème Brûlée", "Duck Confit", "Steak Frites", "Cheese Board", "Escargot", "Beef Tartare", "Ratatouille", "Chocolate Soufflé"],
    priceForTwo: 95,
    discount: 40,
    category: "Romantic Dining",
    highlights: ["Truffle Filet", "Lobster Bisque", "Crème Brûlée", "Sommelier Wine Pairing", "Tasting Menu", "Cheese Board"],
    spotlight: true,
    openNow: true,
    tier: 1,
    flashBoost: true,
    servesAlcohol: true,
    phone: "+14165550142",
    address: "128 King St W, Toronto",
  },
  {
    id: "r2",
    name: "Trattoria Sera",
    image: restaurant2,
    gallery: [restaurant2, restaurant1c, restaurant1b, restaurant3],
    menuImages: [restaurant2, restaurant1c, restaurant3],
    rating: 4.6,
    reviews: 870,
    area: "West Village",
    distance: "1.4 km",
    distanceKm: 1.4,
    cuisine: "Italian · Pasta",
    cuisines: ["Italian", "Pasta", "Pizza"],
    dishes: ["Pappardelle", "Osso Buco", "Tiramisu", "Burrata", "Wood-Fired Pizza", "Aperol Spritz", "Gnocchi", "Carbonara", "Arancini", "Panna Cotta"],
    priceForTwo: 65,
    discount: 30,
    category: "Family Dining",
    highlights: ["Hand-rolled Pappardelle", "Osso Buco", "Tiramisu", "Burrata Plate", "Wood-Fired Pizza", "Aperol Spritz"],
    spotlight: true,
    openNow: true,
    tier: 1,
    servesAlcohol: true,
    phone: "+14165550188",
    address: "51 Ossington Ave, Toronto",
  },
  {
    id: "r3",
    name: "Ember & Oak Café",
    image: restaurant3,
    gallery: [restaurant3, restaurant1c, restaurant4, restaurant1b],
    menuImages: [restaurant3, restaurant1c],
    rating: 4.7,
    reviews: 540,
    area: "Arts District",
    distance: "1.9 km",
    distanceKm: 1.9,
    cuisine: "Café · Brunch",
    cuisines: ["Cafe", "Brunch"],
    dishes: ["Honey Latte", "Sourdough Toast", "Avocado Bowl", "Maple Pancakes", "Pour-over", "Croissant", "Shakshuka", "Cold Brew", "Granola Bowl", "Breakfast Burrito"],
    priceForTwo: 35,
    discount: 30,
    category: "Cozy Cafes",
    highlights: ["Honey Latte", "Sourdough Toast", "Avocado Bowl", "Maple Pancakes", "Pour-over Flight", "Croissant"],
    openNow: true,
    tier: 2,
    phone: "+14165550119",
    address: "300 Queen St E, Toronto",
  },
  {
    id: "r4",
    name: "Kuro Sushi House",
    image: restaurant4,
    gallery: [restaurant4, restaurant1b, restaurant1c, restaurant1],
    menuImages: [restaurant4, restaurant1b, restaurant1c, restaurant1, restaurant2],
    rating: 4.9,
    reviews: 2100,
    area: "Midtown",
    distance: "2.9 km",
    distanceKm: 2.9,
    cuisine: "Japanese · Omakase",
    cuisines: ["Japanese", "Omakase", "Sushi"],
    dishes: ["Toro Nigiri", "Wagyu Roll", "Uni Bowl", "Sake Flight", "Omakase", "Yuzu Sorbet", "Chirashi", "Miso Black Cod", "Gyoza", "Tempura"],
    priceForTwo: 140,
    discount: 50,
    category: "Drink & Dine",
    highlights: ["Toro Nigiri", "Wagyu Roll", "Uni Bowl", "Sake Flight", "Chef's Omakase", "Yuzu Sorbet"],
    spotlight: true,
    openNow: false,
    tier: 1,
    flashBoost: true,
    servesAlcohol: true,
    phone: "+14165550171",
    address: "2100 Yonge St, Toronto",
  },
  {
    id: "r5",
    name: "Marlowe Coffee Room",
    image: restaurant3,
    gallery: [restaurant3, restaurant1b, restaurant1c, restaurant2],
    menuImages: [restaurant3, restaurant1b],
    rating: 4.5,
    reviews: 410,
    area: "Queen West",
    distance: "2.2 km",
    distanceKm: 2.2,
    cuisine: "Cafe - Bakery",
    cuisines: ["Cafe", "Bakery"],
    dishes: ["Cardamom Bun", "Cold Brew", "Almond Croissant", "Matcha Latte", "Seasonal Tart", "Breakfast Sandwich", "Flat White", "Banana Bread", "Quiche", "Espresso"],
    priceForTwo: 28,
    discount: 30,
    category: "Cozy Cafes",
    highlights: ["Cardamom Bun", "Cold Brew", "Almond Croissant", "Matcha Latte", "Seasonal Tart", "Breakfast Sandwich"],
    openNow: true,
    tier: 2,
    phone: "+14165550166",
    address: "788 Queen St W, Toronto",
  },
  {
    id: "r6",
    name: "Hearth & Hops Grill",
    image: restaurant2,
    gallery: [restaurant2, restaurant4, restaurant1, restaurant1c],
    menuImages: [restaurant2, restaurant4],
    rating: 4.4,
    reviews: 630,
    area: "Mississauga",
    distance: "12.4 km",
    distanceKm: 12.4,
    cuisine: "Burgers · Grill",
    cuisines: ["Burgers", "Grill", "Casual"],
    dishes: ["Smash Burger", "Buttermilk Wings", "Loaded Fries", "Brisket Sandwich", "Craft Ale", "Mac & Cheese", "Caesar Salad", "Onion Rings", "Pulled Pork", "Brownie Sundae"],
    priceForTwo: 45,
    discount: 30,
    category: "Family Dining",
    highlights: ["Smash Burger", "Buttermilk Wings", "Loaded Fries", "Brisket Sandwich", "Craft Ale", "Mac & Cheese"],
    openNow: true,
    tier: 2,
    servesAlcohol: true,
    phone: "+19055550133",
    address: "45 Lakeshore Rd E, Mississauga",
  },
];

/** Standard (free tier) discount cap. */
export const FREE_TIER_DISCOUNT = 15;

/** Set to true only when ratings come from real reviews (backend). */
export const SHOW_RATINGS = false;

/** TODO: replace with the real support address. */
export const SUPPORT_EMAIL = "support@nomout.ca";

/** Standard users get the restaurant's deal minus 5%, capped at 15%. */
export const standardDiscount = (r: Restaurant) =>
  Math.max(0, Math.min(FREE_TIER_DISCOUNT, r.discount - 5));

/** The discount THIS user will actually get. */
export const userDiscount = (r: Restaurant, isPaid: boolean) =>
  isPaid ? r.discount : standardDiscount(r);

/** Badge copy: always the discount the user really gets. */
export const offerBadge = (r: Restaurant, isPaid = false) => `${userDiscount(r, isPaid)}% OFF`;

/** One-line offer detail, honest for Standard and Plus users. */
export const offerLine = (r: Restaurant, isPaid = false) =>
  isPaid ? `${r.discount}% off` : `${standardDiscount(r)}% off \u00b7 ${r.discount}% with NomOut+`;

/** Sorting value (restaurant's headline discount). */
export const offerValue = (r: Restaurant) => r.discount;

/** Estimated dollar saving on an average bill. */
export const offerSavings = (r: Restaurant, isPaid = true) =>
  (r.priceForTwo * userDiscount(r, isPaid)) / 100;

/** Minimum spend disclosure, per tier. */
export const minSpendRule = (r: Restaurant) => (r.tier === 1 ? 50 : 30);

/** Booking fee for Standard users (Tier 2 gets a $1.50 casual dining discount). */
export const platformFee = (r: Restaurant) => (r.tier === 2 ? 0.99 : PLATFORM_FEE);

/**
 * Search across restaurant names, areas/places, cuisine tags and hidden dish tags.
 */
export const searchRestaurants = (list: Restaurant[], q: string) => {
  const term = q.trim().toLowerCase();
  if (!term) return list;
  return list.filter((r) =>
    [r.name, r.area, r.address, r.cuisine, ...r.cuisines, ...r.dishes]
      .join(" ")
      .toLowerCase()
      .includes(term),
  );
};

/**
 * Location granted: restaurants within 10 km, widening to 15 km when empty.
 * Location declined: Top Flash Boosts across the GTA, falling back to
 * Tier 2 baseline (30%) then Tier 1 off-peak (25% floor) deals.
 */
export const feedForLocation = (
  hasLocation: boolean,
  list: Restaurant[] = restaurants,
): { list: Restaurant[]; radiusKm?: number; expanded: boolean; declinedMode?: "boosts" | "baseline" | "offpeak" } => {
  if (hasLocation) {
    const near = list.filter((r) => r.distanceKm <= 10);
    if (near.length) return { list: near, radiusKm: 10, expanded: false };
    return { list: list.filter((r) => r.distanceKm <= 15), radiusKm: 15, expanded: true };
  }
  const boosts = list.filter((r) => r.flashBoost && offerValue(r) >= 30);
  if (boosts.length) return { list: boosts, expanded: false, declinedMode: "boosts" };
  const baseline = list.filter((r) => r.tier === 2 && offerValue(r) >= 30);
  if (baseline.length) return { list: baseline, expanded: false, declinedMode: "baseline" };
  return { list: list.filter((r) => offerValue(r) >= 25), expanded: false, declinedMode: "offpeak" };
};

/**
 * Hero banner: highest discount within 10 km, tie-broken by
 * discount % -> tier -> distance -> rating.
 */
export const heroRestaurant = (hasLocation: boolean, list: Restaurant[] = restaurants) => {
  const open = list.filter((r) => r.openNow !== false);
  const pool = hasLocation ? open.filter((r) => r.distanceKm <= 10) : open;
  const source = pool.length ? pool : open.length ? open : list;
  return [...source].sort(
    (a, b) =>
      offerValue(b) - offerValue(a) ||
      a.tier - b.tier ||
      a.distanceKm - b.distanceKm ||
      b.rating - a.rating,
  )[0];
};

/** Top Flash Boosts: active 30-50% boosts within 5-10 km, most boosted first. */
export const topFlashBoosts = (list: Restaurant[] = restaurants) =>
  list
    .filter((r) => r.flashBoost && offerValue(r) >= 30)
    .sort((a, b) => offerValue(b) - offerValue(a))
    .slice(0, 4);

export const categories = [
  { label: "Family", image: catFamily },
  { label: "Romantic", image: catRomantic },
  { label: "Drink & Dine", image: catDrinks },
  { label: "Buffet", image: catBuffet },
  { label: "Cozy Cafes", image: catCafe },
  { label: "Party Vibes", image: catParty },
];

export const sponsoredRestaurant = restaurants[3];

/** NomOut+ pricing: monthly, and annual with a built-in 30% discount. */
export const PLUS_MONTHLY = 9.99;
export const PLUS_ANNUAL = Math.round(PLUS_MONTHLY * 12 * 0.7 * 100) / 100;
export const PLUS_ANNUAL_MONTHLY = Math.round((PLUS_ANNUAL / 12) * 100) / 100;
export const PLATFORM_FEE = 2.49;
