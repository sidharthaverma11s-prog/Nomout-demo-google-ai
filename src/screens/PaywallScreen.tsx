import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Crown, Check } from "lucide-react";
import { ApiError, subscribeDemo, type PlanType, type PublicUser } from "@/lib/api";

interface Props {
  isGuest: boolean;
  onBack: () => void;
  onRequireSignIn: () => void;
  onSubscribed: (user: PublicUser) => void;
}

const MONTHLY = 9.99;
const ANNUAL = Number((MONTHLY * 12 * 0.7).toFixed(2));

const benefits = [
  "Up to 50% off, depending on the restaurant's offer",
  "No booking fees on any booking",
];

export const PaywallScreen = ({ isGuest, onBack, onRequireSignIn, onSubscribed }: Props) => {
  const [plan, setPlan] = useState<PlanType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async () => {
    if (isGuest) {
      onRequireSignIn();
      return;
    }
    if (!plan || loading) return;

    setLoading(true);
    setError(null);
    try {
      const res = await subscribeDemo(plan);
      onSubscribed(res.user);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onRequireSignIn();
        return;
      }
      setError(
        err instanceof Error ? err.message : "Could not activate NomOut+. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[100dvh] md:h-[860px] overflow-y-auto flex flex-col">
      <div className="p-5 pt-12 flex items-center gap-3">
        <button onClick={onBack} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <h2 className="font-display font-bold">NomOut+</h2>
      </div>

      <div className="px-5 mt-2">
        <div className="rounded-2xl bg-gradient-gold text-gold-foreground p-6 shadow-gold">
          <Crown className="h-6 w-6 mb-2" />
          <h3 className="font-display font-black text-2xl leading-tight">
            Dine like a VIP every night
          </h3>
          <p className="text-sm opacity-80 mt-2">Cancel anytime, no lock in.</p>
        </div>
      </div>

      <div className="px-5 mt-5 grid grid-cols-2 gap-3">
        <PlanCard
          label="Monthly"
          price={`$${MONTHLY.toFixed(2)}`}
          sub="CAD per month"
          active={plan === "monthly"}
          onClick={() => {
            setPlan("monthly");
            setError(null);
          }}
        />
        <PlanCard
          label="Annual"
          price={`$${ANNUAL.toFixed(2)}`}
          sub="CAD per year, save 30%"
          badge="Best value"
          active={plan === "annual"}
          onClick={() => {
            setPlan("annual");
            setError(null);
          }}
        />
      </div>

      <div className="px-5 mt-5 space-y-3">
        {benefits.map((b) => (
          <div key={b} className="flex items-start gap-3">
            <div className="mt-0.5 h-5 w-5 rounded-full bg-gradient-gold grid place-items-center flex-shrink-0">
              <Check className="h-3 w-3 text-gold-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">{b}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="mx-5 mt-4 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
          {error}
        </div>
      )}

      <div className="flex-1" />

      <div className="p-5 space-y-2">
        <Button
          variant="gold"
          size="lg"
          className="w-full"
          disabled={(!plan && !isGuest) || loading}
          onClick={() => void handleSubscribe()}
        >
          {isGuest
            ? "SIGN IN TO SUBSCRIBE"
            : loading
              ? "ACTIVATING NOMOUT+..."
              : !plan
                ? "CHOOSE A PLAN"
                : plan === "annual"
                  ? `SUBSCRIBE FOR $${ANNUAL.toFixed(2)}/YR`
                  : `SUBSCRIBE FOR $${MONTHLY.toFixed(2)}/MO`}
        </Button>
        <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
          {plan === "annual"
            ? "Renews every year"
            : plan === "monthly"
              ? "Renews every month"
              : "Renews automatically"}{" "}
          at the price shown until you cancel. Prices are in CAD. No HST is added to this price.
          Cancel anytime in Account Settings. Demo mode: activates NomOut+ immediately without
          charging a card.
        </p>
      </div>
    </div>
  );
};

const PlanCard = ({
  label,
  price,
  sub,
  badge,
  active,
  onClick,
}: {
  label: string;
  price: string;
  sub: string;
  badge?: string;
  active: boolean;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className={`relative rounded-2xl border p-4 text-left transition-all ${
      active ? "border-gold bg-gold/10" : "border-border bg-surface hover:border-gold/40"
    }`}
  >
    {badge && (
      <span className="absolute -top-2 right-3 rounded-full bg-gradient-gold text-gold-foreground text-[10px] font-bold uppercase tracking-button px-2 py-0.5">
        {badge}
      </span>
    )}
    <p className="text-[10px] uppercase tracking-button font-bold text-muted-foreground">{label}</p>
    <p className="font-display font-black text-xl mt-1">{price}</p>
    <p className="text-[11px] text-muted-foreground mt-0.5">{sub}</p>
  </button>
);
