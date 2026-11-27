import { useState } from "react";
import { Restaurant, sponsoredRestaurant, offerLine, userDiscount } from "@/data/restaurants";
import { ChevronRight } from "lucide-react";
import { OfferPill } from "@/components/OfferPill";

interface Props {
  onSelect: (r: Restaurant) => void;
  restaurant?: Restaurant | undefined;
  isPaid?: boolean;
}

export const SponsoredCard = ({ onSelect, restaurant, isPaid = false }: Props) => {
  const r: Restaurant = restaurant ?? sponsoredRestaurant!;
  const [hover, setHover] = useState(false);
  return (
    <div className="px-5">
      <button
        onClick={() => onSelect(r)}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className="relative w-full text-left rounded-2xl overflow-hidden border border-gold/40 shadow-elegant group"
      >
        <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 bg-background/70 backdrop-blur rounded-full px-2.5 py-1">
          <span className="text-[10px] uppercase tracking-button font-bold text-gold">Featured</span>
        </div>
        <div className="relative h-44">
          <img src={r.image} alt={r.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        </div>
        <div className="px-4 pb-4 -mt-12 relative">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-button font-bold text-primary">Get member code</p>
              <h3 className="font-display font-black text-xl mt-0.5">{r.name}</h3>
              <p className="text-xs text-muted-foreground">{r.cuisine} · {r.area}</p>
            </div>
            <div className="bg-gradient-coral text-primary-foreground rounded-xl px-3 py-2 text-center shadow-coral">
              <>
                <p className="text-[9px] uppercase tracking-button font-bold leading-none">{isPaid ? "Members" : "You get"}</p>
                <p className="font-display font-black text-xl leading-none mt-0.5">{userDiscount(r, isPaid)}%</p>
                <p className="text-[9px] uppercase tracking-button font-bold">OFF</p>
              </>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between bg-surface/80 backdrop-blur rounded-xl px-3 py-2 border border-border">
            <OfferPill restaurant={r} isPaid={isPaid} size="sm" />
            <ChevronRight className={`h-4 w-4 text-primary transition-transform ${hover ? "translate-x-1" : ""}`} />
          </div>
        </div>
      </button>
    </div>
  );
};
