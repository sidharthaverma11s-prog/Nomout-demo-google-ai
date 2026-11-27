import { useMemo, useState } from "react";
import { LocationSheet } from "@/components/LocationSheet";
import { usePermissions } from "@/hooks/usePermissions";
import { Logo } from "@/components/Logo";
import {
  restaurants,
  categories,
  Restaurant,
  offerValue,
  offerLine,
  searchRestaurants,
  feedForLocation,
  heroRestaurant,
  topFlashBoosts,
} from "@/data/restaurants";
import { RestaurantCard } from "@/components/RestaurantCard";
import { HowItWorks } from "@/components/HowItWorks";
import { SponsoredCard } from "@/components/SponsoredCard";
import { FilterBar, SortKey, QuickFilter } from "@/components/FilterBar";
import { toast } from "sonner";
import { OfferPill } from "@/components/OfferPill";
import {
  MapPin,
  Search,
  User,
  Home as HomeIcon,
  Sparkles,
  ChevronRight,
  Crown,
  Zap,
} from "lucide-react";

interface Props {
  onSelectRestaurant: (r: Restaurant) => void;
  onOpenDashboard: () => void;
  onExplorePlus?: () => void;
  isGuest: boolean;
  isPaid?: boolean;
  plan?: "monthly" | "annual" | null;
  userName?: string | undefined;
  locationLabel?: string;
  onLocationChange?: (label: string) => void;
  suppressAutoLocationPrompt?: boolean;
}

export const HomeScreen = ({
  onSelectRestaurant,
  onOpenDashboard,
  onExplorePlus,
  isGuest,
  isPaid = false,
  plan = null,
  userName,
  locationLabel: propLocationLabel,
  onLocationChange,
  suppressAutoLocationPrompt = false,
}: Props) => {
  const [sort, setSort] = useState<SortKey>("offers");
  const [quick, setQuick] = useState<Set<QuickFilter>>(new Set());
  const [query, setQuery] = useState("");
  const { requestLocation } = usePermissions();
  const LOC_KEY = "nomout.location";
  const PROMPTED_KEY = "nomout.location.prompted";
  // Ask once per session, and remember the answer when the user comes back to Home.
  const [locationSheet, setLocationSheet] = useState(() =>
    !suppressAutoLocationPrompt && typeof window !== "undefined"
      ? sessionStorage.getItem(PROMPTED_KEY) !== "true"
      : false,
  );
  const [internalLocationLabel, setInternalLocationLabel] = useState(() =>
    typeof window !== "undefined"
      ? (sessionStorage.getItem(LOC_KEY) ?? "Location not set")
      : "Location not set",
  );
  const locationLabel = propLocationLabel ?? internalLocationLabel;
  const hasLocation = locationLabel !== "Location not set";
  const closeSheet = () => {
    if (typeof window !== "undefined") sessionStorage.setItem(PROMPTED_KEY, "true");
    setLocationSheet(false);
  };
  const setLoc = (label: string) => {
    if (typeof window !== "undefined") sessionStorage.setItem(LOC_KEY, label);
    setInternalLocationLabel(label);
    onLocationChange?.(label);
    closeSheet();
  };

  const toggleQuick = (q: QuickFilter) => {
    const next = new Set(quick);
    if (next.has(q)) next.delete(q);
    else next.add(q);
    setQuick(next);
  };

  const feed = useMemo(() => feedForLocation(hasLocation), [hasLocation]);
  const hero = useMemo(() => heroRestaurant(hasLocation), [hasLocation]);
  const spotlight = useMemo(
    () => (hasLocation ? topFlashBoosts() : topFlashBoosts()),
    [hasLocation],
  );
  const filtered = useMemo(() => {
    let list = searchRestaurants(feed.list, query);
    if (quick.has("30off")) list = list.filter((r) => offerValue(r) >= 30);
    if (quick.has("open")) list = list.filter((r) => r.openNow);
    if (quick.has("near-top")) list = list.filter((r) => r.rating >= 4.7 && r.distanceKm <= 2.5);
    return [...list].sort((a, b) => {
      switch (sort) {
        case "offers":
          return offerValue(b) - offerValue(a);
        case "ratings":
          return b.rating - a.rating;
        case "cost-low":
          return a.priceForTwo - b.priceForTwo;
        case "cost-high":
          return b.priceForTwo - a.priceForTwo;
        case "distance":
          return a.distanceKm - b.distanceKm;
      }
    });
  }, [sort, quick, query, feed.list]);

  return (
    <div className="relative h-[100dvh] md:h-[860px] flex flex-col overflow-hidden">
      <LocationSheet
        open={locationSheet}
        onAllow={async () => {
          const ok = await requestLocation();
          if (ok) setLoc("Current location");
          else toast("Location is blocked. Type your area instead.");
        }}
        // TODO (backend): geocode the typed area so distances are recalculated.
        onManual={(label) => setLoc(label)}
        onDismiss={closeSheet}
      />
      {/* Fixed Top Bar */}
      <div className="flex-shrink-0 px-5 pt-12 pb-4 bg-background/90 backdrop-blur-xl border-b border-border z-20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
              Discover near
            </p>
            <button
              onClick={() => setLocationSheet(true)}
              className="flex items-center gap-1 mt-0.5"
            >
              <MapPin className="h-4 w-4 text-primary" />
              <span className="font-display font-bold text-base">{locationLabel}</span>
            </button>
          </div>
          <Logo size="sm" showWordmark={false} />
        </div>

        <div className="mt-4 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cuisines, dishes, places..."
            className="w-full h-12 pl-11 pr-4 rounded-xl bg-surface border border-border text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto overscroll-contain scrollbar-hide pb-6">
        {/* How It Works scrolling steps */}
        <div className="mt-5">
          <HowItWorks />
        </div>

        {/* Featured hero - highest active discount nearby */}
        <div className="mt-6">
          <SponsoredCard restaurant={hero} isPaid={isPaid} onSelect={onSelectRestaurant} />
        </div>

        {/* Membership cards */}
        <div className="px-5 mt-5 space-y-3">
          {!isPaid && (
            <div className="rounded-2xl bg-gradient-surface border border-gold/30 p-5 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="h-9 w-9 rounded-xl bg-gold/15 grid place-items-center flex-shrink-0">
                    <Crown className="h-5 w-5 text-gold" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-button font-bold text-muted-foreground">
                      Your current plan
                    </p>
                    <h3 className="font-display font-bold text-base">NomOut Guest</h3>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-display font-black text-2xl text-gold leading-none">15%</p>
                  <p className="text-[10px] text-muted-foreground mt-1">discount cap</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                NomOut+ unlocks each restaurant's full discount (up to 50%) and waives the booking
                fee.
              </p>
              <button
                onClick={onExplorePlus}
                className="w-full mt-4 rounded-xl bg-gradient-gold text-gold-foreground py-3 font-display font-bold uppercase tracking-button text-xs shadow-gold hover:opacity-90 transition-opacity"
              >
                Upgrade to NomOut+
              </button>
            </div>
          )}
          {isPaid && plan !== "annual" && (
            <div className="rounded-2xl bg-gradient-surface border border-gold/30 p-5 shadow-card">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-gold/15 grid place-items-center flex-shrink-0">
                  <Sparkles className="h-5 w-5 text-gold" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-button font-bold text-muted-foreground">
                    NomOut+ Member
                  </p>
                  <h3 className="font-display font-bold text-base">Save 30% with Annual</h3>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                Switch to yearly billing and keep your full discounts for less.
              </p>
              <button
                onClick={onExplorePlus}
                className="w-full mt-4 rounded-xl border border-gold/40 text-gold py-3 font-display font-bold uppercase tracking-button text-xs hover:bg-gold/10 transition-colors"
              >
                See annual pricing
              </button>
            </div>
          )}
        </div>

        {/* Categories - 3x2 grid with images */}
        <div className="mt-7">
          <SectionTitle>Browse by mood</SectionTitle>
          <div className="grid grid-cols-3 gap-3 px-5 mt-3">
            {categories.map((c) => (
              <button
                key={c.label}
                onClick={() => setQuery(c.label === "Drink & Dine" ? "Drink" : c.label)}
                className="group relative aspect-square rounded-2xl overflow-hidden border border-border hover:border-primary transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <img
                  src={c.image}
                  alt={c.label}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                <span className="absolute bottom-2 left-2 right-2 text-xs font-display font-bold text-foreground text-left leading-tight">
                  {c.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Rotating promo slot */}
        <div className="px-5 pt-6">
          <div className="relative rounded-2xl overflow-hidden bg-gradient-coral p-5 shadow-coral">
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-primary-foreground/10" />
            <div className="absolute -right-2 -bottom-8 h-24 w-24 rounded-full bg-primary-foreground/10" />
            <div className="relative">
              <div className="inline-flex items-center gap-1 bg-background/30 backdrop-blur rounded-full px-2.5 py-1 mb-2">
                <Sparkles className="h-3 w-3 text-primary-foreground" />
                <span className="text-[10px] uppercase tracking-button font-bold text-primary-foreground">
                  NomOut+
                </span>
              </div>
              <h2 className="font-display font-black text-2xl text-primary-foreground leading-tight">
                Up to 50% off
                <br />
                at partner restaurants
              </h2>
              <p className="text-primary-foreground/80 text-sm mt-1">
                Discount varies by restaurant. NomOut Guests get up to 15%.
              </p>
            </div>
          </div>
        </div>

        {/* Top Flash Boosts */}
        <div className="mt-7">
          <div className="flex items-end justify-between px-5">
            <SectionTitle inline>
              {hasLocation ? "In the Limelight" : "Top Flash Boosts in the GTA"}
            </SectionTitle>

            <button className="text-xs text-muted-foreground flex items-center">
              See all <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex gap-4 overflow-x-auto px-5 mt-3 pb-2 scrollbar-hide">
            {spotlight.map((r) => (
              <button
                key={r.id}
                onClick={() => onSelectRestaurant(r)}
                className="flex-shrink-0 w-64 bg-surface rounded-2xl overflow-hidden border border-gold/30 shadow-card hover:shadow-gold transition-all"
              >
                <div className="relative h-36">
                  <img
                    src={r.image}
                    alt={r.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-gradient-gold text-gold-foreground text-[10px] font-black uppercase tracking-button px-2 py-1 rounded-full flex items-center gap-1">
                    {r.flashBoost ? (
                      <>
                        <Zap className="h-2.5 w-2.5" /> Flash Boost
                      </>
                    ) : (
                      "Featured"
                    )}
                  </div>
                </div>
                <div className="p-3 text-left">
                  <h4 className="font-display font-bold text-sm">{r.name}</h4>
                  <p className="text-xs text-muted-foreground">{r.cuisine}</p>
                  <div className="mt-1.5">
                    <OfferPill restaurant={r} isPaid={isPaid} size="sm" />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Avg. ${r.priceForTwo} for two
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* All restaurants with filter bar */}
        <div className="mt-7">
          <SectionTitle>
            {query
              ? `${filtered.length} result${filtered.length === 1 ? "" : "s"} for "${query}"`
              : `${feed.list.length} restaurants near you`}
          </SectionTitle>
          {feed.expanded && (
            <p className="px-5 mt-1 text-xs text-muted-foreground">
              Expanding search... widened to {feed.radiusKm} km to find tables near you.
            </p>
          )}
          {!hasLocation && (
            <p className="px-5 mt-1 text-xs text-muted-foreground">
              Showing the highest active discounts across the GTA. Set your location for accurate
              distances.
            </p>
          )}
          <FilterBar sort={sort} onSortChange={setSort} quick={quick} onToggleQuick={toggleQuick} />
          <div className="space-y-4 mt-4 px-5">
            {filtered.length === 0 ? (
              <div className="text-center text-sm text-muted-foreground py-8 bg-surface rounded-xl border border-border">
                No restaurants match your search or filters.
              </div>
            ) : (
              filtered.map((r) => (
                <RestaurantCard
                  key={r.id}
                  restaurant={r}
                  isPaid={isPaid}
                  onClick={() => onSelectRestaurant(r)}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Fixed Bottom Nav */}
      <nav className="flex-shrink-0 glass border-t border-border px-8 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex justify-around items-center z-20">
        <NavItem active icon={<HomeIcon className="h-5 w-5" />} label="Home" />
        <NavItem icon={<Search className="h-5 w-5" />} label="Search" />
        <NavItem
          icon={<User className="h-5 w-5" />}
          label={isGuest ? "Sign in" : (userName?.split(" ")[0] ?? "You")}
          onClick={onOpenDashboard}
        />
      </nav>
    </div>
  );
};

const SectionTitle = ({ children, inline }: { children: React.ReactNode; inline?: boolean }) => (
  <h3 className={`font-display font-bold text-base ${inline ? "" : "px-5"}`}>{children}</h3>
);

const NavItem = ({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center gap-1 ${active ? "text-primary" : "text-muted-foreground"}`}
  >
    {icon}
    <span className="text-[10px] font-semibold uppercase tracking-wider">{label}</span>
  </button>
);
