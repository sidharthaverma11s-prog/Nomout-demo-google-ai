import { useState } from "react";
import { SlidersHorizontal, Percent, Clock, MapPin, Check, ChevronDown } from "lucide-react";

export type SortKey = "offers" | "ratings" | "cost-low" | "cost-high" | "distance";
export type QuickFilter = "30off" | "open" | "near-top";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "offers", label: "Offers (high to low)" },
  { value: "ratings", label: "Ratings (high to low)" },
  { value: "cost-low", label: "Cost (low to high)" },
  { value: "cost-high", label: "Cost (high to low)" },
  { value: "distance", label: "Distance (near to far)" },
];

interface Props {
  sort: SortKey;
  onSortChange: (s: SortKey) => void;
  quick: Set<QuickFilter>;
  onToggleQuick: (q: QuickFilter) => void;
}

export const FilterBar = ({ sort, onSortChange, quick, onToggleQuick }: Props) => {
  const [openSort, setOpenSort] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);

  return (
    <div className="px-5 mt-4 space-y-2">
      {/* Row 1: Sort + Filter */}
      <div className="grid grid-cols-2 gap-2">
        <div className="relative">
          <button
            onClick={() => { setOpenSort(!openSort); setOpenFilter(false); }}
            className="w-full h-11 rounded-xl bg-surface border border-border px-3 flex items-center justify-between gap-1.5 text-xs font-semibold hover:border-primary transition-colors active:scale-[0.98]"
          >
            <span className="truncate">
              {sortOptions.find((o) => o.value === sort)?.label ?? "Sort"}
            </span>
            <ChevronDown className={`h-3.5 w-3.5 flex-shrink-0 transition-transform ${openSort ? "rotate-180" : ""}`} />
          </button>
          {openSort && (
            <div className="absolute z-30 left-0 right-0 mt-2 bg-popover border border-border rounded-xl shadow-elegant overflow-hidden animate-fade-in">
              {sortOptions.map((o) => (
                <button
                  key={o.value}
                  onClick={() => { onSortChange(o.value); setOpenSort(false); }}
                  className="w-full px-3 py-2.5 text-left text-xs flex items-center justify-between gap-2 hover:bg-surface-elevated"
                >
                  <span className="truncate">{o.label}</span>
                  {sort === o.value && <Check className="h-3.5 w-3.5 flex-shrink-0 text-primary" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => { setOpenFilter(!openFilter); setOpenSort(false); }}
            className="w-full h-11 rounded-xl bg-surface border border-border px-3 flex items-center justify-between gap-1.5 text-xs font-semibold hover:border-primary transition-colors active:scale-[0.98]"
          >
            <span className="flex items-center gap-1.5 truncate"><SlidersHorizontal className="h-3.5 w-3.5 flex-shrink-0" /> Filter</span>
            {quick.size > 0 && (
              <span className="h-4 min-w-4 px-1 rounded-full bg-primary text-primary-foreground text-[10px] grid place-items-center flex-shrink-0">
                {quick.size}
              </span>
            )}
          </button>
          {openFilter && (
            <div className="absolute z-30 left-0 right-0 mt-2 bg-popover border border-border rounded-xl shadow-elegant overflow-hidden animate-fade-in">
              {[
                { key: "30off" as const, label: "30% off & above", icon: Percent },
                { key: "open" as const, label: "Open now", icon: Clock },
                { key: "near-top" as const, label: "Near & top rated", icon: MapPin },
              ].map((o) => {
                const Icon = o.icon;
                const active = quick.has(o.key);
                return (
                  <button
                    key={o.key}
                    onClick={() => onToggleQuick(o.key)}
                    className="w-full px-3 py-2.5 text-left text-xs flex items-center justify-between gap-2 hover:bg-surface-elevated"
                  >
                    <span className="flex items-center gap-2 truncate"><Icon className="h-3.5 w-3.5 flex-shrink-0" /> {o.label}</span>
                    {active && <Check className="h-3.5 w-3.5 flex-shrink-0 text-primary" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: quick selections */}
      <div className="grid grid-cols-3 gap-2">
        <QuickToggle
          active={quick.has("30off")}
          onClick={() => onToggleQuick("30off")}
          icon={<Percent className="h-3.5 w-3.5" />}
          label="30%+"
        />
        <QuickToggle
          active={quick.has("open")}
          onClick={() => onToggleQuick("open")}
          icon={<Clock className="h-3.5 w-3.5" />}
          label="Open now"
        />
        <QuickToggle
          active={quick.has("near-top")}
          onClick={() => onToggleQuick("near-top")}
          icon={<MapPin className="h-3.5 w-3.5" />}
          label="Top rated"
        />
      </div>
    </div>
  );
};

const QuickToggle = ({
  active, onClick, icon, label,
}: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button
    onClick={onClick}
    className={`h-11 w-full rounded-xl px-2 flex items-center justify-center gap-1.5 text-[11px] font-semibold border transition-all active:scale-[0.97] ${
      active
        ? "bg-gradient-coral text-primary-foreground border-transparent shadow-coral"
        : "bg-surface border-border hover:border-primary"
    }`}
  >
    <span className="flex-shrink-0">{icon}</span>
    <span className="truncate">{label}</span>
  </button>
);

