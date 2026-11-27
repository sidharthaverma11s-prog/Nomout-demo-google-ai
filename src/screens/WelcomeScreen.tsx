import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import heroEggplant from "@/assets/hero-eggplant.jpg";

interface Props {
  onLogin: () => void;
  onSkip: () => void;
}

export const WelcomeScreen = ({ onLogin, onSkip }: Props) => (
  <div className="relative h-[100dvh] md:h-[860px] overflow-hidden flex flex-col text-foreground">
    <img
      src={heroEggplant}
      alt="Eggplant toned candlelit fine dining room"
      width={1024}
      height={1536}
      className="absolute inset-0 h-full w-full object-cover opacity-70"
    />
    <div className="absolute inset-0 bg-gradient-overlay" />

    <div className="relative flex-1 flex flex-col p-8 pt-14 pb-10">
      <Logo size="md" />

      <div className="flex-1 flex flex-col justify-center space-y-5 animate-float-up py-8">
        <div className="inline-flex self-start items-center gap-2 rounded-full border border-gold/40 bg-background/40 backdrop-blur px-3 py-1.5">
          <span className="text-xs font-medium text-gold tracking-wide uppercase">The GTA's Private Dining Network</span>
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-black leading-[1.15]">
          Dine Like a VIP.<br />
          <span className="text-primary">Pay Like an Insider.</span>
        </h1>
        <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
          No coupons. No awkward conversations. Discounts are silently applied before the bill reaches the table.
        </p>
      </div>

      <div className="space-y-3 animate-float-up">
        <Button variant="hero" size="xl" className="w-full" onClick={onLogin}>
          Login / Sign Up
        </Button>
        <Button variant="glass" size="lg" className="w-full" onClick={onSkip}>
          Skip - Browse as Guest
        </Button>
        <p className="text-xs text-muted-foreground text-center pt-1 leading-relaxed">
          By tapping 'Login / Sign Up', you agree to our{" "}
          <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-gold underline underline-offset-2">Terms of Service</a> and{" "}
          <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-gold underline underline-offset-2">Privacy Policy</a>.
        </p>
      </div>
    </div>
  </div>

);

