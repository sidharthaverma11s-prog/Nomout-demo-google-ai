import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, X } from "lucide-react";

interface Props {
  open: boolean;
  onAllow: () => void;
  onManual: (label: string) => void;
  onDismiss: () => void;
}

export const LocationSheet = ({ open, onAllow, onManual, onDismiss }: Props) => {
  const [manual, setManual] = useState("");

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-end">
      <button
        aria-label="Close"
        onClick={onDismiss}
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
      />
      <div className="relative w-full rounded-t-3xl bg-surface border-t border-border p-5 pb-8 animate-float-up">
        <button
          onClick={onDismiss}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
          aria-label="Dismiss"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="h-12 w-12 rounded-2xl bg-gradient-coral grid place-items-center shadow-coral">
          <MapPin className="h-6 w-6 text-primary-foreground" />
        </div>

        <h2 className="mt-4 font-display text-xl font-black">Find restaurants near you</h2>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          Allow location access to see accurate distances and nearby offers, or type a location manually.
        </p>

        <Button variant="hero" size="lg" className="w-full mt-5" onClick={onAllow}>
          <Navigation className="h-4 w-4" /> Allow location access
        </Button>

        <div className="mt-4">
          <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
            Or enter it manually
          </span>
          <div className="mt-2 flex gap-2">
            <input
              value={manual}
              onChange={(e) => setManual(e.target.value)}
              placeholder="Neighbourhood, city or postal code"
              className="flex-1 min-w-0 h-12 px-4 rounded-xl bg-background border border-border text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
            <Button
              variant="glass"
              size="lg"
              disabled={manual.trim().length < 2}
              onClick={() => onManual(manual.trim())}
            >
              Set
            </Button>
          </div>
        </div>

        <button
          onClick={onDismiss}
          className="w-full mt-4 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Not now
        </button>
      </div>
    </div>
  );
};
