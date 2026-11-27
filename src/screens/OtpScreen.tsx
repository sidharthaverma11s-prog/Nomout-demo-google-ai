import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { sendOtp, verifyOtp, type PublicUser } from "@/lib/api";

interface Props {
  phone: string;
  previewCode?: string | undefined;
  onBack: () => void;
  onVerify: (user: PublicUser) => void;
}

const COOLDOWN = 60;

export const OtpScreen = ({ phone, previewCode: initialPreviewCode, onBack, onVerify }: Props) => {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [cooldown, setCooldown] = useState(COOLDOWN);
  const [previewCode, setPreviewCode] = useState(initialPreviewCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  useEffect(() => {
    setPreviewCode(initialPreviewCode);
  }, [initialPreviewCode]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const setAt = (i: number, v: string) => {
    const c = v.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[i] = c;
    setCode(next);
    if (error) setError(null);
    if (c && i < 5) refs.current[i + 1]?.focus();
  };

  const filled = code.every((c) => c.length === 1);

  const handleVerify = async () => {
    if (!filled || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await verifyOtp(phone, code.join(""));
      onVerify(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || loading) return;
    setError(null);
    try {
      const res = await sendOtp(phone);
      setPreviewCode(res.previewCode);
      setCooldown(COOLDOWN);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend code.");
    }
  };

  return (
    <div className="h-[100dvh] md:h-[860px] overflow-hidden flex flex-col p-6 pt-10">
      <button
        onClick={onBack}
        className="self-start p-2 -ml-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-6 w-6" />
      </button>

      <div className="mt-8 space-y-2">
        <h1 className="font-display text-3xl font-black">Verify your number</h1>
        <p className="text-muted-foreground text-sm">
          Enter the 6-digit code sent to{" "}
          <span className="text-foreground font-semibold">{phone}</span>
        </p>
      </div>

      {previewCode && (
        <div className="mt-4 rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-2.5 text-xs text-gold">
          Preview verification code:{" "}
          <span className="font-display font-bold tracking-wider">{previewCode}</span>
        </div>
      )}

      <div className="mt-8 grid grid-cols-6 gap-2">
        {code.map((c, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            inputMode="numeric"
            value={c}
            onChange={(e) => setAt(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !c && i > 0) refs.current[i - 1]?.focus();
            }}
            className="aspect-square text-center text-2xl font-display font-black bg-surface border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all"
          />
        ))}
      </div>

      {error && <p className="mt-3 text-xs text-destructive font-medium">{error}</p>}

      <button
        disabled={cooldown > 0}
        onClick={() => void handleResend()}
        className="text-sm font-semibold mt-6 self-start disabled:text-muted-foreground disabled:cursor-not-allowed text-primary hover:underline disabled:hover:no-underline"
      >
        {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
      </button>

      <div className="mt-6 flex items-start gap-2 rounded-xl bg-surface border border-border p-3">
        <ShieldCheck className="h-4 w-4 text-gold flex-shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Your NomOut code is 6 digits. We never include links or promotions in verification texts.
          Do not share your code with anyone.
        </p>
      </div>

      <div className="flex-1" />

      <Button
        variant="hero"
        size="xl"
        className="w-full"
        disabled={!filled || loading}
        onClick={() => void handleVerify()}
      >
        {loading ? "Verifying..." : "Verify"}
      </Button>
    </div>
  );
};
