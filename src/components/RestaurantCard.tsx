import { Restaurant, offerBadge, offerLine, SHOW_RATINGS } from "@/data/restaurants";
import { Star, MapPin } from "lucide-react";
import { OfferPill } from "@/components/OfferPill";

interface Props {
  restaurant: Restaurant;
  onClick: () => void;
  isPaid?: boolean;
}

export const RestaurantCard = ({ restaurant, onClick, isPaid = false }: Props) => (
  <button
    onClick={onClick}
    className="group w-full text-left bg-surface rounded-2xl overflow-hidden border border-border shadow-card hover:shadow-elegant transition-all hover:scale-[1.01] active:scale-[0.99]"
  >
    <div className="relative h-44 overflow-hidden">
      <img
        src={restaurant.image}
        alt={restaurant.name}
        loading="lazy"
        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
      />
      <div className="absolute top-3 right-3 bg-gradient-gold text-gold-foreground text-xs font-display font-black uppercase tracking-button px-3 py-1.5 rounded-full shadow-gold">
        {offerBadge(restaurant, isPaid)}
      </div>
      {SHOW_RATINGS && (
        <div className="absolute bottom-3 left-3 glass rounded-lg px-2.5 py-1 flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" />
          <span className="text-xs font-bold">{restaurant.rating}</span>
          <span className="text-xs text-muted-foreground">({restaurant.reviews})</span>
        </div>
      )}
    </div>
    <div className="p-4 space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display font-bold text-lg leading-tight">{restaurant.name}</h3>
        <span className="text-sm text-muted-foreground whitespace-nowrap">Avg. ${restaurant.priceForTwo} for two</span>
      </div>
      <p className="text-sm text-muted-foreground">{restaurant.cuisine}</p>
      <div className="pt-1"><OfferPill restaurant={restaurant} isPaid={isPaid} /></div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground pt-1">
        <MapPin className="h-3.5 w-3.5" />
        {restaurant.area} · {restaurant.distance}
      </div>
    </div>
  </button>
);
