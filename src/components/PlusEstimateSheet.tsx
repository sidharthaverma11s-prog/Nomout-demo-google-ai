import { useState } from "react";
import { createPortal } from "react-dom";
import { Crown, Minus, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Restaurant, standardDiscount, platformFee, minSpendRule } from "@/data/restaurants";

const PLUS_MONTHLY = 9.99;
const money = (n: number) => `${n < 0 ? "-" : ""}$${Math.abs(n).toFixed(2)}`;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  restaurant: Restaurant;
  initialParty?: number;
  onSkip: (party: number) => void;
  onUpgrade: (party: number) => void;
}

/** Shown before a Standard user gets a member code: estimates what NomOut+ would save on this visit. */
export const PlusEstimateSheet = ({ open, onOpenChange, restaurant, initialParty = 2, onSkip, onUpgrade }: Props) => {
  const [party, setParty] = useState(initialParty);

  // Average bill is per two guests; scale to the party and never below the minimum spend.
  const bill = Math.max((restaurant.priceForTwo / 2) * party, minSpendRule(restaurant));
  const guestPct = standardDiscount(restaurant);
  const plusPct = restaurant.discount;
  const fee = platformFee(restaurant);
  const guestKeep = (bill * guestPct) / 100 - fee;
  const plusKeep = (bill * plusPct) / 100;
  const extra = plusKeep - guestKeep;
  const visits = extra > 0 ? Math.max(1, Math.ceil(PLUS_MONTHLY / extra)) : null;

  return (
    open ? createPortal(
    <div className="fixed inset-0 z-50 flex items-end overflow-hidden md:inset-auto md:left-1/2 md:top-1/2 md:h-[860px] md:max-h-[calc(100vh-4rem)] md:w-[420px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[2.5rem]">
      <button aria-label="Close" onClick={() => onOpenChange(false)} className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
      <div className="relative w-full max-h-[92%] overflow-y-auto rounded-t-3xl bg-surface border-t border-gold/30 p-5 pb-8 animate-float-up">
        <button onClick={() => onOpenChange(false)} aria-label="Dismiss" className="absolute right-4 top-4 text-muted-foreground hover:text-foreground">
          <X className="h-5 w-5" />
        </button>
        <h2 className="pr-8 font-display font-black text-xl flex items-center gap-2">
          <Crown className="h-6 w-6 text-gold shrink-0" /> What NomOut+ would save you
        </h2>

        <div className="mt-4 flex items-center justify-between rounded-2xl border border-border p-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Guests coming</p>
            <p className="text-xs text-muted-foreground mt-0.5">Est. bill at {restaurant.name}: ~{money(bill)}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              aria-label="Fewer guests"
              onClick={() => setParty(Math.max(1, party - 1))}
              className="h-9 w-9 rounded-full border border-border grid place-items-center"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="font-display font-black text-2xl w-6 text-center">{party}</span>
            <button
              aria-label="More guests"
              onClick={() => setParty(Math.min(6, party + 1))}
              className="h-9 w-9 rounded-full border border-border grid place-items-center"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <Column title="NomOut Guest" pct={guestPct} fee={`${money(fee)} fee`} keep={guestKeep} />
          <Column title="NomOut+" pct={plusPct} fee="No fee" keep={plusKeep} highlight />
        </div>

        {extra > 0 && (
          <div className="mt-3 rounded-xl bg-gradient-surface border border-gold/30 p-3 text-center">
            <p className="text-sm font-semibold">
              You'd keep about <span className="text-gold font-black">{money(extra)} more</span> on this visit.
            </p>
            {visits && (
              <p className="text-xs text-muted-foreground mt-1">
                At this saving, NomOut+ ($9.99 CAD/month) pays for itself in about {visits} {visits === 1 ? "visit" : "visits"}.
              </p>
            )}
          </div>
        )}

        <p className="mt-3 text-[11px] text-muted-foreground leading-relaxed">
          Estimates only, based on the restaurant's average bill for two. Your real saving depends on what you order.
          Minimum spend of ${minSpendRule(restaurant)} applies. Discounts cover food and non-alcoholic drinks. Prices in CAD.
        </p>

        <div className="mt-4 grid gap-2">
          <Button
            variant="hero"
            size="xl"
            className="w-full"
            onClick={() => {
              onOpenChange(false);
              onSkip(party);
            }}
          >
            Continue to member code
          </Button>
          <Button
            variant="gold"
            size="lg"
            className="w-full"
            onClick={() => {
              onOpenChange(false);
              onUpgrade(party);
            }}
          >
            <Crown className="h-4 w-4" /> Upgrade to NomOut+
          </Button>
        </div>
      </div>
    </div>,
    document.body,
    ) : null
  );
};

const Column = ({ title, pct, fee, keep, highlight }: { title: string; pct: number; fee: string; keep: number; highlight?: boolean }) => (
  <div className={`rounded-2xl p-3 border ${highlight ? "border-gold bg-gold/10" : "border-border"}`}>
    <p className={`text-[11px] uppercase tracking-button font-bold ${highlight ? "text-gold" : "text-muted-foreground"}`}>{title}</p>
    <p className="font-display font-black text-3xl mt-1 leading-none">{pct}%</p>
    <p className="text-xs text-muted-foreground mt-2">{fee}</p>
    <div className="mt-2 border-t border-border pt-2">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">You keep (est.)</p>
      <p className={`font-display font-black text-xl ${highlight ? "text-gold" : ""}`}>{money(keep)}</p>
    </div>
  </div>
);
