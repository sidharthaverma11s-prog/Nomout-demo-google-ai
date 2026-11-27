import {
  Restaurant,
  offerSavings,
  minSpendRule,
  platformFee,
  PLATFORM_FEE,
  userDiscount,
  SUPPORT_EMAIL,
} from "@/data/restaurants";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CreditCard, Apple, Smartphone, Crown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

interface Props {
  restaurant: Restaurant;
  time: string;
  party: number;
  isPaid: boolean;
  onBack: () => void;
  onConfirm: () => void;
  onUpgrade: () => void;
}

export const CheckoutScreen = ({
  restaurant,
  time,
  party,
  isPaid,
  onBack,
  onConfirm,
  onUpgrade,
}: Props) => {
  // TODO (backend): replace the placeholder payment options with the Stripe payment element.
  const [pay, setPay] = useState<"card" | "apple" | "google">("card");
  const [upsell, setUpsell] = useState(false);
  const fee = isPaid ? 0 : platformFee(restaurant);
  const hasFeeDiscount = !isPaid && fee < PLATFORM_FEE;
  const discount = userDiscount(restaurant, isPaid);
  const savings = offerSavings(restaurant, isPaid);

  return (
    <div className="h-[100dvh] md:h-[860px] flex flex-col">
      <div className="p-5 pt-12 flex items-center gap-3 border-b border-border shrink-0">
        <button
          onClick={onBack}
          aria-label="Back"
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <h2 className="font-display font-bold">Confirm booking</h2>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pb-6">
        <div className="px-5 mt-6">
          <div className="bg-surface border border-border rounded-2xl p-4 flex gap-3">
            <img
              src={restaurant.image}
              alt={restaurant.name}
              className="h-16 w-16 rounded-xl object-cover"
            />
            <div className="flex-1">
              <h3 className="font-display font-bold">{restaurant.name}</h3>
              <p className="text-xs text-muted-foreground">{restaurant.cuisine}</p>
              <p className="text-sm mt-1">
                <span className="text-gold font-semibold">{time}</span> · {party}{" "}
                {party === 1 ? "guest" : "guests"}
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 mt-6">
          <h3 className="font-display font-bold text-base mb-3">Payment method</h3>
          <div className="space-y-2">
            <PayOption
              icon={<CreditCard className="h-5 w-5" />}
              label="•••• 4242 Visa"
              active={pay === "card"}
              onClick={() => setPay("card")}
            />
            <PayOption
              icon={<Apple className="h-5 w-5" />}
              label="Apple Pay"
              active={pay === "apple"}
              onClick={() => setPay("apple")}
            />
            <PayOption
              icon={<Smartphone className="h-5 w-5" />}
              label="Google Pay"
              active={pay === "google"}
              onClick={() => setPay("google")}
            />
          </div>
        </div>

        <div className="px-5 mt-6">
          <div className="bg-surface border border-border rounded-2xl p-4 space-y-2.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {hasFeeDiscount ? "Platform fee (casual dining discount)" : "Platform fee"}
              </span>
              <span className={fee === 0 ? "text-success font-bold" : ""}>
                {hasFeeDiscount && (
                  <span className="line-through text-muted-foreground mr-2">
                    ${PLATFORM_FEE.toFixed(2)}
                  </span>
                )}
                ${fee.toFixed(2)} CAD
              </span>
            </div>
            <Row
              label={`Your discount (${discount}%)`}
              value={`~$${savings.toFixed(2)} est.`}
              highlight
            />
            <p className="text-[11px] text-muted-foreground">
              Estimate based on the average bill for two. Your real saving depends on what you
              order.
            </p>
            <div className="border-t border-border pt-2.5 flex justify-between items-baseline gap-2 font-display font-black text-base sm:text-lg">
              <span>Total today (CAD)</span>
              <span>${fee.toFixed(2)}</span>
            </div>
            <p className="text-[11px] text-muted-foreground">No HST is added to this price.</p>
          </div>
          {isPaid ? (
            <div className="mt-3 w-full rounded-xl bg-gradient-surface border border-gold/30 p-3 flex items-center gap-3">
              <Crown className="h-5 w-5 text-gold flex-shrink-0" />
              <p className="text-xs text-muted-foreground flex-1">
                <span className="text-gold font-semibold">NomOut+ Active.</span> No booking fee on
                this booking.
              </p>
            </div>
          ) : (
            <button
              onClick={() => setUpsell(true)}
              className="mt-3 w-full text-left rounded-xl bg-gradient-surface border border-gold/30 p-3 flex items-center gap-3 hover:border-gold transition-colors"
            >
              <Crown className="h-5 w-5 text-gold flex-shrink-0" />
              <p className="text-xs text-muted-foreground flex-1">
                <span className="text-gold font-semibold">Upgrade to NomOut+</span> - no booking fee
                and the full {restaurant.discount}% discount here.
              </p>
              <ChevronRight className="h-4 w-4 text-gold flex-shrink-0" />
            </button>
          )}
        </div>

        <Sheet open={upsell} onOpenChange={setUpsell}>
          <SheetContent side="bottom" className="rounded-t-3xl border-gold/30 bg-surface">
            <SheetHeader>
              <SheetTitle className="font-display font-black text-2xl flex items-center gap-2">
                <Crown className="h-6 w-6 text-gold" /> NomOut+
              </SheetTitle>
            </SheetHeader>
            <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
              Waive the booking fee and unlock this restaurant's full {restaurant.discount}%
              discount.
            </p>
            <div className="mt-4 space-y-2 text-sm">
              <Row label="Monthly plan" value="$9.99 CAD / month" />
              <Row label="Annual plan" value="Save 30%" highlight />
            </div>
            <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
              Plans renew automatically until you cancel. Cancel anytime in Account Settings. No HST
              is added to this price.
            </p>
            <Button
              variant="hero"
              size="xl"
              className="w-full mt-5"
              onClick={() => {
                setUpsell(false);
                onUpgrade();
              }}
            >
              See NomOut+ plans
            </Button>
            <button
              onClick={() => setUpsell(false)}
              className="w-full text-xs text-muted-foreground py-3"
            >
              Not now, continue with ${fee.toFixed(2)} fee
            </button>
          </SheetContent>
        </Sheet>

        <div className="px-5 mt-6 space-y-2">
          <p className="text-xs text-foreground/80 text-center leading-relaxed">
            Minimum spend of ${minSpendRule(restaurant)} applies (before tax, tip and discount).
            Discounts cover food and non-alcoholic drinks only.
          </p>
          <p className="text-xs text-foreground/80 text-center leading-relaxed">
            NomOut gives you a member code for a discount. It is not a table reservation. If the
            restaurant is full you may join its normal waitlist. The booking fee is non-refundable
            unless the restaurant cannot honour your code.
          </p>
          <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
            Sold by NomOut · {SUPPORT_EMAIL} · Prices in CAD. No HST is added to this price. By
            confirming, you agree to the{" "}
            <a
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold underline underline-offset-2"
            >
              Terms of Service
            </a>
            .
          </p>
        </div>
      </div>

      <div className="shrink-0 p-4 glass border-t border-border">
        <Button variant="hero" size="xl" className="w-full" onClick={onConfirm}>
          {fee === 0 ? "CONFIRM BOOKING" : `PAY $${fee.toFixed(2)} CAD & CONFIRM`}
        </Button>
      </div>
    </div>
  );
};

const PayOption = ({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 p-4 rounded-xl border transition-all ${
      active ? "border-primary bg-primary/5" : "border-border bg-surface hover:border-primary/40"
    }`}
  >
    <div className={active ? "text-primary" : "text-muted-foreground"}>{icon}</div>
    <span className="font-semibold text-sm flex-1 text-left">{label}</span>
    <div
      className={`h-5 w-5 rounded-full border-2 ${active ? "border-primary bg-primary" : "border-border"}`}
    >
      {active && (
        <div className="h-full w-full rounded-full grid place-items-center">
          <div className="h-1.5 w-1.5 bg-primary-foreground rounded-full" />
        </div>
      )}
    </div>
  </button>
);

const Row = ({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) => (
  <div className="flex justify-between text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span className={highlight ? "text-success font-bold" : ""}>{value}</span>
  </div>
);
