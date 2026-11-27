import { useState } from "react";
import { Restaurant, minSpendRule, platformFee, userDiscount } from "@/data/restaurants";
import { Button } from "@/components/ui/button";
import { Bell, Clock, MapPin, Star, Check, Crown, Info } from "lucide-react";

interface Props {
  restaurant: Restaurant;
  time: string;
  party: number;
  isPaid?: boolean;
  /** Member code created by the backend. */
  code?: string;
  showPassAlertReminder?: boolean;
  onEnablePassAlerts?: () => Promise<void> | void;
  onDone: () => void;
}

export const ActivePassScreen = ({
  restaurant,
  time,
  party,
  isPaid = false,
  code: serverCode,
  showPassAlertReminder = false,
  onEnablePassAlerts,
  onDone,
}: Props) => {
  // TODO (backend): the host app verifies the code; set this from the pass status. Users cannot verify their own pass.
  const verified: boolean = false;
  // TODO (backend): always pass the server-created code. This random value is a demo fallback only.
  const [fallbackCode] = useState(() => String(Math.floor(1000 + Math.random() * 9000)));
  const code = serverCode ?? fallbackCode;
  const discount = `${userDiscount(restaurant, isPaid)}%`;
  const totalPaid = isPaid ? 0 : platformFee(restaurant);

  return (
    <div className="min-h-screen md:h-[860px] overflow-y-auto flex flex-col pb-6 bg-gradient-hero">
      <div className="p-5 pt-12 text-center">
        <div
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-button ${verified ? "bg-success/20 text-success" : "bg-gold/20 text-gold animate-pulse-glow"}`}
        >
          {verified ? (
            <>
              <Check className="h-3.5 w-3.5" /> Verified
            </>
          ) : (
            <>
              <Clock className="h-3.5 w-3.5" /> Active Pass
            </>
          )}
        </div>
        <h1 className="font-display font-black text-2xl mt-3">Your NomOut member pass</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Tell the host:{" "}
          <span className="text-foreground font-semibold">&ldquo;I'm a NomOut member.&rdquo;</span>
        </p>
        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-semibold">
          {isPaid ? (
            <>
              <Crown className="h-3 w-3 text-gold" />{" "}
              <span className="text-gold">NomOut+ Member</span>
            </>
          ) : (
            <span className="text-muted-foreground">NomOut Guest</span>
          )}
        </div>
      </div>

      {/* Ticket */}
      <div className="mx-5 mt-4 bg-surface rounded-3xl border border-gold/40 shadow-elegant overflow-hidden">
        <div className="p-6 text-center bg-gradient-gold">
          <p className="text-xs uppercase tracking-button font-bold text-gold-foreground/80">
            Your member code
          </p>
          <p className="font-display font-black text-5xl text-gold-foreground tracking-[0.3em] mt-1">
            {code}
          </p>
          <p className="text-[11px] text-gold-foreground/80 mt-2">
            The host will ask for your member code. If your discount is not on the bill, ask your
            server to apply it.
          </p>
        </div>

        {/* perforation */}
        <div className="relative h-6 bg-surface">
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-background" />
          <div className="absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-background" />
          <div className="border-t border-dashed border-border absolute left-6 right-6 top-1/2" />
        </div>

        <div className="p-6 space-y-4">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Restaurant</p>
            <p className="font-display font-bold text-lg">{restaurant.name}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="h-3 w-3" /> {restaurant.address}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <Detail label="Arrival" value={time} />
            <Detail label="Guests" value={party.toString()} />
            <Detail label="Discount" value={discount} />
          </div>
          <div className="border-t border-border pt-3 space-y-1.5 text-[11px] text-muted-foreground leading-relaxed">
            <div className="flex items-start gap-2">
              <Info className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
              <span>
                {discount} off on a minimum spend of ${minSpendRule(restaurant)} (before tax, tip
                and discount). One offer per visit, per table.
              </span>
            </div>
            {restaurant.servesAlcohol && (
              <p className="pl-5">
                NomOut discounts do not apply to alcohol. The venue may ask for valid photo ID
                (19+).
              </p>
            )}
          </div>
          <div aria-label="Receipt" className="border-t border-border pt-3 space-y-1.5 text-xs">
            <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">
              Receipt
            </p>
            <div className="flex justify-between text-muted-foreground">
              <span>{isPaid ? "Platform fee (NomOut+)" : "Platform fee"}</span>
              <span>${totalPaid.toFixed(2)} CAD</span>
            </div>
            <div className="flex justify-between font-display font-bold text-foreground">
              <span>Total paid (CAD)</span>
              <span>${totalPaid.toFixed(2)}</span>
            </div>
            <p className="text-[11px] text-muted-foreground">No HST is added to this price.</p>
          </div>
        </div>
      </div>

      {showPassAlertReminder && (
        <div
          aria-label="Pass alerts reminder"
          className="mx-5 mt-4 rounded-2xl border border-border bg-surface p-3.5 flex items-center gap-3"
        >
          <div className="h-9 w-9 rounded-xl bg-primary/15 text-primary grid place-items-center shrink-0">
            <Bell className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-foreground">Pass alerts are off</p>
            <p className="text-[11px] text-muted-foreground leading-snug">
              Turn them on to get confirmation and arrival reminders before you go.
            </p>
          </div>
          {onEnablePassAlerts && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="shrink-0 text-xs"
              onClick={() => void onEnablePassAlerts()}
            >
              Turn on
            </Button>
          )}
        </div>
      )}

      <div className="flex-1 min-h-4" />

      <div className="px-5 mt-4 space-y-3">
        {!verified ? (
          <p className="text-center text-xs text-muted-foreground">
            The restaurant will verify your code when you arrive. If it is full, you may join its
            normal waitlist.
          </p>
        ) : (
          <Button variant="hero" size="xl" className="w-full">
            <Star className="h-4 w-4" /> Write a Review
          </Button>
        )}
        <Button variant="glass" size="lg" className="w-full" onClick={onDone}>
          Back to Home
        </Button>
      </div>
    </div>
  );
};

const Detail = ({ label, value }: { label: string; value: string }) => (
  <div className="bg-background rounded-xl p-2.5 border border-border">
    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
    <p className="font-display font-bold text-sm mt-0.5">{value}</p>
  </div>
);
