import { useState } from "react";
import { PlusEstimateSheet } from "@/components/PlusEstimateSheet";
import { Restaurant, minSpendRule, standardDiscount, platformFee, SHOW_RATINGS } from "@/data/restaurants";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Star, MapPin, Phone, Navigation, Heart, ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  restaurant: Restaurant;
  isGuest: boolean;
  isPaid?: boolean;
  onBack: () => void;
  onTakePass: (party?: number) => void;
  /** Opens the NomOut+ plans; receives the party size picked in the estimate. */
  onUpgrade: (party: number) => void;
}


// DEMO ONLY: sample reviews to check the layout. Set to false before launch and load real reviews from the backend.
const SHOW_SAMPLE_REVIEWS = true;
type Review = { name: string; initial: string; stars: number; text: string };
const sampleReviews: Review[] = [
  { name: "Mira K.", initial: "M", stars: 5, text: "Great service and a lovely room. Easy to find and the staff were friendly." },
  { name: "Daniel R.", initial: "D", stars: 5, text: "Good spot for a date night. The food came out quickly and tasted fresh." },
  { name: "Aisha P.", initial: "A", stars: 4, text: "Nice atmosphere. A little slow on a Friday night, but worth the wait." },
  { name: "Liam W.", initial: "L", stars: 5, text: "Host was quick and polite. Everything was smooth from start to finish." },
  { name: "Noor S.", initial: "N", stars: 4, text: "Cozy lighting and warm service. I would come back with friends." },
];
const reviews: Review[] = SHOW_SAMPLE_REVIEWS ? sampleReviews : []; // TODO (backend): real reviews

export const RestaurantScreen = ({ restaurant, isGuest, isPaid = false, onBack, onTakePass, onUpgrade }: Props) => {
  const [imgIdx, setImgIdx] = useState(0);
  const [estimateOpen, setEstimateOpen] = useState(false);
  const gallery = restaurant.gallery?.length ? restaurant.gallery : [restaurant.image];
  const menuPhotos = (restaurant.menuImages?.length ? restaurant.menuImages : gallery).slice(0, 10);

  const prev = () => setImgIdx((i) => (i - 1 + gallery.length) % gallery.length);
  const next = () => setImgIdx((i) => (i + 1) % gallery.length);

  return (
    <div className="flex flex-col pb-32">
      {/* Hero gallery */}
      <div className="relative h-72">
        {gallery.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={`${restaurant.name} ${i + 1}`}
            className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-500 ${i === imgIdx ? "opacity-100" : "opacity-0"}`}
          />
        ))}

        <Button variant="secondary" size="icon" aria-label="Back to restaurants" title="Back to restaurants" onClick={onBack} className="absolute top-5 left-5 rounded-full z-10">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <Button variant="secondary" size="icon" aria-label="Save restaurant" title="Save restaurant" className="absolute top-5 right-5 rounded-full z-10">
          <Heart className="h-5 w-5" />
        </Button>

        {gallery.length > 1 && (
          <>
            <Button variant="secondary" size="icon" aria-label="Previous gallery photo" title="Previous photo" onClick={prev} className="absolute top-1/2 -translate-y-1/2 left-3 h-9 w-9 rounded-full z-10">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button variant="secondary" size="icon" aria-label="Next gallery photo" title="Next photo" onClick={next} className="absolute top-1/2 -translate-y-1/2 right-3 h-9 w-9 rounded-full z-10">
              <ChevronRight className="h-5 w-5" />
            </Button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-secondary text-secondary-foreground rounded-full px-2.5 py-1 text-xs font-semibold z-10 pointer-events-none">
              {imgIdx + 1} / {gallery.length}
            </div>
          </>
        )}

      </div>
        <div className="px-5 pt-5">
          <div className="inline-flex items-center gap-1.5 bg-gradient-gold text-gold-foreground rounded-full px-3 py-1 text-xs font-display font-black uppercase tracking-button shadow-gold mb-3">
            {isPaid ? `${restaurant.discount}% OFF Unlocked` : `You get ${standardDiscount(restaurant)}% OFF`}
          </div>
          {!isPaid && (
            <p className="text-xs text-gold font-semibold mb-2">{restaurant.discount}% off with NomOut+</p>
          )}

          <h1 className="font-display font-black text-3xl">{restaurant.name}</h1>
          <p className="text-muted-foreground text-sm">{restaurant.cuisine}</p>
        </div>

      {/* Thumbnails */}
      {gallery.length > 1 && (
        <div className="px-5 pt-4 flex gap-2 overflow-x-auto scrollbar-hide">
          {gallery.map((src, i) => (
            <Button
              variant="ghost"
              key={i}
              aria-label={`Show restaurant photo ${i + 1}`}
              aria-pressed={i === imgIdx}
              onClick={() => setImgIdx(i)}
              className={`flex-shrink-0 h-14 w-20 p-0 rounded-lg overflow-hidden border-2 ${i === imgIdx ? "border-primary" : "border-border"}`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </Button>
          ))}
        </div>
      )}

      {/* Quick stats */}
      <div className={`px-5 pt-4 grid gap-3 ${SHOW_RATINGS ? "grid-cols-3" : "grid-cols-2"}`}>
        {SHOW_RATINGS && <Stat icon={<Star className="h-4 w-4 fill-gold text-gold" />} value={restaurant.rating.toString()} label={`${restaurant.reviews} reviews`} />}
        <Stat icon={<MapPin className="h-4 w-4 text-primary" />} value={restaurant.distance} label={restaurant.area} />
        <Stat value={`Avg. $${restaurant.priceForTwo}`} label="for two" />
      </div>

      {/* Menu photos */}
      <Section title="Menu">
        <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-5 px-5 pb-1">
          {menuPhotos.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`${restaurant.name} menu page ${i + 1}`}
              loading="lazy"
              className="flex-shrink-0 h-40 w-32 rounded-xl object-cover border border-border"
            />
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          Menus and prices are for reference only. The restaurant may update them without notice.
        </p>
      </Section>

      {/* Offer terms */}
      <Section title="Offer details">
        <div className="bg-surface border border-border rounded-xl p-4 space-y-2 text-xs text-muted-foreground leading-relaxed">
          <p>{isPaid ? `${restaurant.discount}% off` : `${standardDiscount(restaurant)}% off (${restaurant.discount}% with NomOut+)`} on eligible items, applied by the restaurant before the bill reaches your table.</p>
          <p>Minimum spend of ${minSpendRule(restaurant)} (before tax, tip and discount) applies. One offer per visit, per table.</p>
          <p>Valid on food and non-alcoholic drinks only. Taxes and tips are excluded.</p>
          {restaurant.servesAlcohol && (
            <p>
              This venue serves alcohol. NomOut discounts do not apply to alcohol. Valid photo ID (19+) may be requested.
            </p>
          )}
        </div>
      </Section>


      {/* Reviews */}
      <Section title="Reviews">
{SHOW_SAMPLE_REVIEWS && (
          <p className="text-[11px] text-gold mb-2">Sample reviews for layout testing only.</p>
        )}
        {reviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet.</p>}
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-5 px-5 pb-1">
          {reviews.map((r) => (
            <div key={r.name} className="snap-start flex-shrink-0 w-72 bg-surface border border-border rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-full bg-gradient-coral grid place-items-center text-primary-foreground font-bold text-sm">{r.initial}</div>
                <div>
                  <p className="font-semibold text-sm">{r.name}</p>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3 w-3 ${i < r.stars ? "fill-gold text-gold" : "text-muted-foreground"}`} />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">&ldquo;{r.text}&rdquo;</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Action bar */}
      <div className="sticky bottom-0 left-0 right-0 mt-6 p-4 glass border-t border-border space-y-2 z-20">
        <div className="flex gap-2">
          <Button
            variant="glass"
            size="lg"
            className="flex-1"
            onClick={() =>
              window.open(
                `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(restaurant.address)}`,
                "_blank",
                "noopener,noreferrer",
              )
            }
          >
            <Navigation className="h-4 w-4" /> Directions
          </Button>
          <Button variant="glass" size="lg" className="flex-1" asChild>
            <a href={`tel:${restaurant.phone}`}>
              <Phone className="h-4 w-4" /> Call
            </a>
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground text-center">
          {isPaid ? "No booking fee with NomOut+" : `Booking fee: $${platformFee(restaurant).toFixed(2)} CAD (waived with NomOut+)`}
        </p>
        <Button
          variant="hero"
          size="xl"
          className="w-full"
          onClick={() => (isGuest || isPaid ? onTakePass() : setEstimateOpen(true))}
        >
          {isGuest ? "Sign in to Get Member Code" : "GET MEMBER CODE"}
        </Button>
        <PlusEstimateSheet
          open={estimateOpen}
          onOpenChange={setEstimateOpen}
          restaurant={restaurant}
          onSkip={(n) => onTakePass(n)}
          onUpgrade={onUpgrade}
        />
      </div>
    </div>
  );
};

const Stat = ({ icon, value, label }: { icon?: React.ReactNode; value: string; label: string }) => (
  <div className="bg-surface border border-border rounded-xl p-3 text-center">
    <div className="flex items-center justify-center gap-1 font-display font-bold">
      {icon} {value}
    </div>
    <p className="text-[11px] text-muted-foreground mt-0.5">{label}</p>
  </div>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="px-5 mt-6">
    <h3 className="font-display font-bold text-base mb-3">{title}</h3>
    {children}
  </div>
);
