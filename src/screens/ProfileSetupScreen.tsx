import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { SUPPORT_EMAIL } from "@/data/restaurants";
import { saveProfile, type PublicUser } from "@/lib/api";

interface Props {
  onSave: (user: PublicUser) => void;
}

export const ProfileSetupScreen = ({ onSave }: Props) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [birth, setBirth] = useState("");
  const [anniv, setAnniv] = useState("");
  const [optIn, setOptIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!name.trim() || !email.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await saveProfile({
        name: name.trim(),
        email: email.trim(),
        ...(birth ? { birth } : {}),
        ...(anniv ? { anniv } : {}),
        optIn,
      });
      onSave(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[100dvh] md:h-[860px] flex flex-col overflow-hidden px-5 sm:px-6 pt-16 pb-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-black">Welcome</h1>
        <p className="text-muted-foreground text-sm">
          Tell us a bit about yourself to unlock personalized recommendations.
        </p>
      </div>

      <div className="mt-7 space-y-4">
        <Field label="Full Name" value={name} onChange={setName} placeholder="Alex Morgan" />
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="alex@email.com"
        />
        <div className="grid grid-cols-2 gap-3 items-end">
          <MonthDay label="Birthday" value={birth} onChange={setBirth} />
          <MonthDay label="Anniversary" value={anniv} onChange={setAnniv} />
        </div>
      </div>

      <p className="mt-3 text-[11px] text-muted-foreground leading-relaxed">
        We use your email for receipts and account recovery. Birthday and anniversary (month and day
        only) are optional and used only for offers.
      </p>

      <button
        onClick={() => setOptIn(!optIn)}
        className="mt-5 flex items-start gap-3 text-left rounded-xl bg-surface border border-border p-3 hover:border-primary/50 transition-colors active:scale-[0.99]"
      >
        <span
          className={`mt-0.5 h-5 w-5 flex-shrink-0 rounded-md border grid place-items-center transition-colors ${
            optIn ? "bg-primary border-primary" : "border-border"
          }`}
        >
          {optIn && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
        </span>
        <span className="text-xs text-muted-foreground leading-relaxed">
          Yes, NomOut may email and text me offers and restaurant drops. I can unsubscribe at any
          time. Sender: NomOut, {SUPPORT_EMAIL}.
        </span>
      </button>

      {error && <p className="mt-3 text-xs text-destructive font-medium">{error}</p>}

      <div className="flex-1 min-h-4" />

      <Button
        variant="hero"
        size="xl"
        className="w-full"
        disabled={!name.trim() || !email.trim() || loading}
        onClick={() => void handleSave()}
      >
        {loading ? "Saving..." : "Save & Continue"}
      </Button>
      <p className="text-[11px] text-muted-foreground text-center mt-3">
        The information you provide is managed in accordance with our{" "}
        <a
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary font-semibold underline"
        >
          Privacy Policy
        </a>
        .
      </p>
    </div>
  );
};

const Field = ({
  label,
  hint,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) => (
  <label className="block min-w-0">
    <span className="flex items-baseline gap-1 h-4">
      <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold truncate">
        {label}
      </span>
      {hint && (
        <span className="text-[10px] text-muted-foreground/70 normal-case flex-shrink-0">
          ({hint})
        </span>
      )}
    </span>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="mt-1.5 w-full min-w-0 h-12 px-3 sm:px-4 rounded-xl bg-surface border border-border text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all appearance-none"
    />
  </label>
);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Month + day only (no year), stored as "MM-DD". */
const MonthDay = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) => {
  const [m = "", d = ""] = value ? value.split("-") : ["", ""];
  const set = (nm: string, nd: string) =>
    onChange(nm && nd ? `${nm}-${nd}` : nm || nd ? `${nm}-${nd}` : "");
  const sel =
    "mt-1.5 h-12 w-full min-w-0 px-2 rounded-xl bg-surface border border-border text-sm focus:outline-none focus:border-primary";
  return (
    <div className="block min-w-0">
      <span className="flex items-baseline gap-1 h-4">
        <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold truncate">
          {label}
        </span>
        <span className="text-[10px] text-muted-foreground/70 flex-shrink-0">(Optional)</span>
      </span>
      <div className="flex gap-1.5">
        <select
          aria-label={`${label} month`}
          className={sel}
          value={m}
          onChange={(e) => set(e.target.value, d)}
        >
          <option value="">Mon</option>
          {MONTHS.map((n, i) => (
            <option key={n} value={String(i + 1).padStart(2, "0")}>
              {n}
            </option>
          ))}
        </select>
        <select
          aria-label={`${label} day`}
          className={sel}
          value={d}
          onChange={(e) => set(m, e.target.value)}
        >
          <option value="">Day</option>
          {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0")).map((n) => (
            <option key={n} value={n}>
              {Number(n)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
