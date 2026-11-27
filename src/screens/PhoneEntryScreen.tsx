import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { ArrowLeft, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { sendOtp } from "@/lib/api";

interface Props {
  onBack: () => void;
  onSent: (phone: string, previewCode?: string) => void;
  notice?: string | undefined;
}

// Ontario launch: Canada / US numbers only (also limits SMS-fraud exposure).
const countries = [{ code: "+1", label: "Canada / US", flag: "CA" }];

export const PhoneEntryScreen = ({ onBack, onSent, notice }: Props) => {
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState(countries[0]!);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const valid = phone.replace(/\D/g, "").length >= 10;

  const fmt = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 10);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  };

  const handleSubmit = async () => {
    if (!valid || loading) return;
    setLoading(true);
    setError(null);
    const formatted = `${country.code} ${fmt(phone)}`;
    try {
      const res = await sendOtp(formatted);
      onSent(res.phone, res.previewCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send verification code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[100dvh] md:h-[860px] overflow-hidden flex flex-col px-5 sm:px-6 pt-10 pb-8">
      <button
        onClick={onBack}
        className="self-start p-2 -ml-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-6 w-6" />
      </button>

      <div className="mt-6">
        <Logo size="sm" showWordmark={false} />
      </div>

      {notice && (
        <div className="mt-5 rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-2.5 text-xs text-gold font-medium">
          {notice}
        </div>
      )}

      <div className="mt-6 space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-black">Enter your phone</h1>
        <p className="text-muted-foreground text-sm">
          We'll text you a 6-digit code to verify your number. Canadian and US numbers only.
        </p>
      </div>

      <div className="mt-8 flex gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="h-14 sm:h-16 px-3 sm:px-4 rounded-2xl bg-surface border border-border flex items-center gap-1 font-display font-bold text-base sm:text-lg hover:border-primary transition-colors flex-shrink-0">
              {country.code}
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="bg-surface border-border z-50 max-w-[calc(100vw-2.5rem)]"
          >
            {countries.map((c) => (
              <DropdownMenuItem
                key={c.code}
                onClick={() => setCountry(c)}
                className="cursor-pointer"
              >
                <span className="font-semibold mr-2">{c.code}</span>
                <span className="text-muted-foreground text-xs">{c.label}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <input
          autoFocus
          inputMode="tel"
          value={fmt(phone)}
          onChange={(e) => {
            setPhone(e.target.value);
            if (error) setError(null);
          }}
          placeholder="(555) 123-4567"
          className="flex-1 min-w-0 h-14 sm:h-16 px-3 sm:px-4 rounded-2xl bg-surface border border-border text-lg sm:text-2xl font-display font-bold tracking-wide focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all"
        />
      </div>

      {error && <p className="mt-3 text-xs text-destructive font-medium">{error}</p>}

      <div className="flex-1 min-h-8" />

      <Button
        variant="hero"
        size="xl"
        className="w-full"
        disabled={!valid || loading}
        onClick={() => void handleSubmit()}
      >
        {loading ? "Sending..." : "Send OTP"}
      </Button>
    </div>
  );
};
