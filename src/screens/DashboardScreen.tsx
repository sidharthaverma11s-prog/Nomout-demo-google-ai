import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { toast } from "sonner";
import { SUPPORT_EMAIL } from "@/data/restaurants";
import {
  ArrowLeft,
  Crown,
  Ticket,
  Heart,
  Star,
  Settings,
  ChevronRight,
  Receipt,
  Sparkles,
  CreditCard,
  LifeBuoy,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export interface DemoReceipt {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  createdAt: number;
}

interface Props {
  isGuest: boolean;
  isPaid: boolean;
  plan?: "monthly" | "annual" | null;
  subscriptionStatus?: string | null;
  currentPeriodEnd?: number | null;
  cancelAtPeriodEnd?: boolean;
  receipts?: DemoReceipt[];
  userName?: string | undefined;
  phone?: string;
  onLogout?: () => void;
  onBack: () => void;
  onExplorePlus: () => void;
  onOpenSettings: () => void;
}

function formatBillingDate(timestampMs: number | null | undefined): string | null {
  if (!timestampMs || !Number.isFinite(timestampMs)) return null;
  return new Date(timestampMs).toLocaleDateString("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getPaymentStatusInfo(status: string | null | undefined): {
  label: string;
  isHealthy: boolean;
} {
  switch (status) {
    case "active":
    case "trialing":
      return { label: "Payment up to date", isHealthy: true };
    case "past_due":
      return { label: "Payment past due", isHealthy: false };
    case "unpaid":
    case "incomplete":
    case "incomplete_expired":
      return { label: "Payment action needed", isHealthy: false };
    case "canceled":
      return { label: "Subscription canceled", isHealthy: false };
    default:
      return { label: "Payment status unavailable", isHealthy: false };
  }
}

// TODO (backend): connect each of these screens (passes, history, favs, reviews, payments).
const soon = () => toast("Coming soon");

export const DashboardScreen = ({
  isGuest,
  isPaid,
  plan = null,
  subscriptionStatus = null,
  currentPeriodEnd = null,
  cancelAtPeriodEnd = false,
  receipts = [],
  userName,
  phone,
  onLogout,
  onBack,
  onExplorePlus,
  onOpenSettings,
}: Props) => {
  const [receiptsOpen, setReceiptsOpen] = useState(false);
  const formattedDate = formatBillingDate(currentPeriodEnd);
  const paymentStatus = getPaymentStatusInfo(subscriptionStatus);
  const hasBillingIssue =
    !isPaid &&
    (subscriptionStatus === "past_due" ||
      subscriptionStatus === "unpaid" ||
      subscriptionStatus === "incomplete");

  return (
    <div className="min-h-screen md:h-[860px] flex flex-col">
      <div className="p-5 pt-12 flex items-center gap-3">
        <button onClick={onBack} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <h2 className="font-display font-bold">Your account</h2>
      </div>

      <div className="px-5 mt-2">
        <div className="bg-gradient-surface rounded-2xl border border-border p-5 flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-gradient-coral grid place-items-center text-primary-foreground font-display font-black text-2xl shadow-coral">
            {(userName || "G").charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-display font-bold text-lg">{userName ?? "Guest User"}</h3>
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              {isGuest ? "Sign up to unlock passes" : (phone ?? "")}
              {isPaid && (
                <span className="inline-flex items-center gap-1 text-gold font-semibold">
                  <Crown className="h-3 w-3" /> NomOut+ Member
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="px-5 mt-4">
        {isPaid ? (
          <div className="rounded-2xl bg-gradient-surface border border-gold/30 p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-gold" />
                <h3 className="font-display font-black text-lg">Your NomOut+ membership</h3>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Zero booking fees and each restaurant's full discount.
            </p>
            <div className="pt-1 border-t border-border/60 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">
                  {plan === "annual" ? "Annual plan" : "Monthly plan"}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    paymentStatus.isHealthy ? "text-success" : "text-destructive"
                  }`}
                >
                  {paymentStatus.isHealthy ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  )}
                  {paymentStatus.label}
                </span>
              </div>
              <p className="text-muted-foreground">
                {cancelAtPeriodEnd
                  ? formattedDate
                    ? `Cancels on ${formattedDate} (will not renew)`
                    : "Cancellation scheduled (will not renew)"
                  : formattedDate
                    ? `Renews on ${formattedDate}`
                    : "Renewal date pending confirmation"}
              </p>
            </div>
          </div>
        ) : hasBillingIssue ? (
          <div className="rounded-2xl bg-gradient-surface border border-destructive/40 p-5 space-y-2">
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" />
              <h3 className="font-display font-black text-base">{paymentStatus.label}</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your NomOut+ payment could not be completed. Update your subscription to restore full
              member benefits.
            </p>
            <button
              onClick={onExplorePlus}
              className="w-full mt-2 rounded-xl bg-gradient-gold text-gold-foreground py-2.5 font-display font-bold uppercase tracking-button text-xs hover:opacity-90 transition-opacity"
            >
              Manage NomOut+
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-gradient-gold text-gold-foreground p-5 shadow-gold">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-4 w-4" />
              <h3 className="font-display font-black text-lg">Unlock NomOut+</h3>
            </div>
            <p className="text-sm opacity-80">Get up to 50% off dining and zero booking fees.</p>
            <button
              onClick={onExplorePlus}
              className="w-full mt-4 rounded-xl bg-gold-foreground text-gold py-3 font-display font-bold uppercase tracking-button text-sm hover:opacity-90 transition-opacity"
            >
              Explore NomOut+
            </button>
          </div>
        )}
      </div>

      <div className="px-5 mt-5 space-y-2">
        <MenuItem icon={<Ticket className="h-5 w-5" />} label="Active Passes" onClick={soon} />
        <MenuItem
          icon={<Receipt className="h-5 w-5" />}
          label="History & Receipts"
          onClick={() => setReceiptsOpen(true)}
        />
        <MenuItem icon={<Heart className="h-5 w-5" />} label="Favs" onClick={soon} />
        <MenuItem icon={<Star className="h-5 w-5" />} label="My Reviews" onClick={soon} />
        <MenuItem
          icon={<CreditCard className="h-5 w-5" />}
          label="Payment Settings"
          onClick={soon}
        />
        <MenuItem
          icon={<LifeBuoy className="h-5 w-5" />}
          label="Support (FAQ and contact)"
          onClick={() => {
            window.location.href = `mailto:${SUPPORT_EMAIL}`;
          }}
        />
        <MenuItem
          icon={<Settings className="h-5 w-5" />}
          label="Account Settings"
          onClick={onOpenSettings}
        />
      </div>

      <div className="flex-1" />

      <div className="p-5">
        <Button variant="ghost" className="w-full text-muted-foreground" onClick={onLogout}>
          Log out
        </Button>
      </div>

      <Sheet open={receiptsOpen} onOpenChange={setReceiptsOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl border-border bg-surface max-h-[80vh] overflow-y-auto"
        >
          <SheetHeader>
            <SheetTitle className="font-display font-black text-xl flex items-center gap-2">
              <Receipt className="h-5 w-5 text-primary" /> History & Receipts
            </SheetTitle>
          </SheetHeader>
          {receipts.length === 0 ? (
            <p className="text-sm text-muted-foreground mt-4 pb-4">
              No receipts yet. Receipts from your bookings and NomOut+ payments appear here.
            </p>
          ) : (
            <div className="mt-4 space-y-3 pb-4">
              {receipts.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-border bg-background p-4 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display font-bold text-sm text-foreground">{item.title}</p>
                      <p className="text-muted-foreground mt-0.5">{item.subtitle}</p>
                    </div>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {formatBillingDate(item.createdAt)}
                    </span>
                  </div>
                  <div className="border-t border-border pt-2 flex justify-between font-display font-bold text-sm text-foreground">
                    <span>Total paid (CAD)</span>
                    <span>${item.amount.toFixed(2)}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    No HST is added to this price.
                  </p>
                </div>
              ))}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

const MenuItem = ({
  icon,
  label,
  badge,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  badge?: string;
  onClick?: () => void;
}) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-4 bg-surface border border-border rounded-xl p-4 hover:border-primary transition-colors"
  >
    <div className="text-primary">{icon}</div>
    <span className="flex-1 text-left font-semibold text-sm">{label}</span>
    {badge && (
      <span className="text-xs bg-gradient-coral text-primary-foreground px-2 py-0.5 rounded-full font-bold">
        {badge}
      </span>
    )}
    <ChevronRight className="h-4 w-4 text-muted-foreground" />
  </button>
);
