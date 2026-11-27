import { useState } from "react";
import { Restaurant, minSpendRule, standardDiscount } from "@/data/restaurants";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Minus, Plus, Info, Crown, CalendarDays } from "lucide-react";

interface Props {
  restaurant: Restaurant;
  isPaid: boolean;
  onBack: () => void;
  onConfirm: (time: string, party: number) => void;
  initialParty?: number;
}

const slots = ["12:00 PM", "1:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM", "10:00 PM"];

// Hide time slots that have already passed (Ontario time).
const torontoHour = () =>
  Number(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", hour: "numeric", hour12: false }).format(new Date())) % 24;
const slotHour = (s: string) => (Number(s.split(":")[0]) % 12) + (s.includes("PM") ? 12 : 0);
// TODO (backend): use each restaurant's real opening hours and remaining passes per hour.

const buildDates = () => {
  const out: { date: Date; label: string; sub: string }[] = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString(undefined, { weekday: "short" });
    const sub = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    out.push({ date: d, label, sub });
  }
  return out;
};

export const TimePartyScreen = ({ restaurant, isPaid, onBack, onConfirm, initialParty = 2 }: Props) => {
  const dates = buildDates();
  const [dateIdx, setDateIdx] = useState(0);
  const [time, setTime] = useState<string | null>(null);
  const [party, setParty] = useState(initialParty);

  const memberDiscount = restaurant.discount;
  const freeDiscount = standardDiscount(restaurant);
  const visibleSlots = dateIdx === 0 ? slots.filter((s) => slotHour(s) > torontoHour()) : slots;


  return (
    <div className="min-h-screen md:h-[860px] flex flex-col pb-28">
      <div className="p-5 pt-12 flex items-center gap-3 border-b border-border">
        <button onClick={onBack} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Member pass for</p>
          <h2 className="font-display font-bold">{restaurant.name}</h2>
        </div>
      </div>

      <div className="px-5 mt-6">
        <h3 className="font-display font-bold text-base mb-3 flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-primary" /> Pick a date
        </h3>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-5 px-5 pb-1">
          {dates.map((d, i) => {
            const active = i === dateIdx;
            return (
              <button
                key={i}
                onClick={() => { setDateIdx(i); setTime(null); }}
                className={`flex-shrink-0 w-16 py-2.5 rounded-xl border text-center transition-all ${
                  active
                    ? "bg-gradient-coral text-primary-foreground border-transparent shadow-coral"
                    : "bg-surface border-border hover:border-primary"
                }`}
              >
                <p className={`text-[10px] uppercase tracking-button font-bold ${active ? "" : "text-muted-foreground"}`}>{d.label}</p>
                <p className="font-display font-bold text-sm mt-0.5">{d.sub}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-5 mt-6">
        <h3 className="font-display font-bold text-base mb-3">
          {time ? "Pick your time" : `Available times for ${dates[dateIdx]!.label}`}
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {visibleSlots.length === 0 && (
            <p className="col-span-3 text-sm text-muted-foreground">No more times today. Please pick another date.</p>
          )}
          {visibleSlots.map((s) => (
            <button
              key={s}
              onClick={() => setTime(s)}
              className={`h-12 rounded-xl border font-semibold text-sm transition-all ${
                time === s
                  ? "bg-gradient-coral text-primary-foreground border-transparent shadow-coral"
                  : "bg-surface border-border hover:border-primary"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 mt-6">
        <h3 className="font-display font-bold text-base mb-3">Party size</h3>
        <div className="flex items-center justify-between bg-surface border border-border rounded-2xl p-3">
          <button
            onClick={() => setParty(Math.max(1, party - 1))}
            className="h-11 w-11 rounded-xl bg-background grid place-items-center hover:bg-surface-elevated"
          >
            <Minus className="h-4 w-4" />
          </button>
          <div className="text-center">
            <p className="font-display font-black text-3xl">{party}</p>
            <p className="text-xs text-muted-foreground">{party === 1 ? "guest" : "guests"}</p>
          </div>
          <button
            onClick={() => setParty(Math.min(6, party + 1))}
            className="h-11 w-11 rounded-xl bg-background grid place-items-center hover:bg-surface-elevated"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">Up to 6 guests. Pick the hour you plan to arrive. If the restaurant is full, you may join its normal waitlist. Call the restaurant for larger groups.</p>
      </div>

      <div className="px-5 mt-6">
        <div className="rounded-2xl bg-gradient-surface border border-gold/30 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-button font-bold text-gold">
                Your discount
              </p>
              <p className="font-display font-black text-4xl">
                {isPaid ? memberDiscount : freeDiscount}%
              </p>
            </div>
            {isPaid ? (
              <div className="text-right">
                <div className="inline-flex items-center gap-1 bg-gradient-gold text-gold-foreground rounded-full px-3 py-1.5 text-xs font-bold">
                  <Crown className="h-3.5 w-3.5" /> NomOut+
                </div>
                <p className="text-xs text-gold font-semibold mt-1.5">NomOut+ discount applied</p>
              </div>
            ) : (
              <div className="text-right">
                <p className="text-xs text-muted-foreground">NomOut+ gets</p>
                <p className="text-sm font-bold text-gold">{memberDiscount}% off</p>
              </div>
            )}
          </div>

          <div className="border-t border-border pt-3 space-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-start gap-2">
              <Info className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
              <span>Minimum spend of ${minSpendRule(restaurant)} (before tax, tip and discount) applies. One offer per visit.</span>
            </div>
            <p className="pl-5">Applies to food and non-alcoholic drinks only. Alcohol, taxes, and tips are excluded.</p>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 left-0 right-0 mt-6 p-4 glass border-t border-border">
        <Button
          variant="hero"
          size="xl"
          className="w-full"
          disabled={!time}
          onClick={() => time && onConfirm(`${dates[dateIdx]!.label}, ${dates[dateIdx]!.sub} · ${time}`, party)}
        >
          {time
            ? `Confirm ${dates[dateIdx]!.label} · ${time} · ${party} ${party === 1 ? "guest" : "guests"}`
            : "SELECT A TIME TO CONTINUE"}

        </Button>
      </div>
    </div>
  );
};
