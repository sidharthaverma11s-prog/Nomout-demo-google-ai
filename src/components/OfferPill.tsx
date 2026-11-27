import { Crown } from "lucide-react";
import { Restaurant, standardDiscount } from "@/data/restaurants";

interface Props {
  restaurant: Restaurant;
  isPaid?: boolean;
  size?: "sm" | "md";
}

/** Prominent offer: the user's own discount first, the NomOut+ discount as a gold pill. */
export const OfferPill = ({ restaurant, isPaid = false, size = "md" }: Props) => {
  const big = size === "md" ? "text-2xl" : "text-xl";
  const pill = size === "md" ? "text-[11px] px-2.5 py-1" : "text-[10px] px-2 py-0.5";

  if (isPaid) {
    return (
      <div className="flex items-center gap-2">
        <span className={`font-display font-black leading-none ${big}`}>{restaurant.discount}%</span>
        <span className="text-[10px] font-bold uppercase tracking-button text-muted-foreground">off</span>
        <span className={`inline-flex items-center gap-1 rounded-full bg-gradient-gold text-gold-foreground font-black ${pill}`}>
          <Crown className="h-3 w-3" /> NomOut+
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-x-2.5 gap-y-1.5 flex-wrap">
      <div className="flex items-baseline gap-1">
        <span className={`font-display font-black leading-none ${big}`}>{standardDiscount(restaurant)}%</span>
        <span className="text-[10px] font-bold uppercase tracking-button text-muted-foreground">off for you</span>
      </div>
      <span className={`inline-flex items-center gap-1 rounded-full bg-gradient-gold text-gold-foreground font-black shadow-gold ${pill}`}>
        <Crown className="h-3 w-3" /> {restaurant.discount}% with NomOut+
      </span>
    </div>
  );
};
