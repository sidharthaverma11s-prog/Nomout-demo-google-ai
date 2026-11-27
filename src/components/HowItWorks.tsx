import { MapPin, ShieldCheck, Receipt } from "lucide-react";

const steps = [
  {
    icon: MapPin,
    title: "Visit the restaurant",
    desc: "Go at the time you picked. If the restaurant is full, you may join its normal waitlist.",
    accent: "from-primary/30 to-primary/5",
    iconBg: "bg-primary text-primary-foreground",
  },
  {
    icon: ShieldCheck,
    title: "Verify your code",
    desc: "Tell the host you're a NomOut member and give your member code.",
    accent: "from-gold/30 to-gold/5",
    iconBg: "bg-gradient-gold text-gold-foreground",
  },
  {
    icon: Receipt,
    title: "Pay the discounted bill",
    desc: "Enjoy your meal - your discount is already applied.",
    accent: "from-success/30 to-success/5",
    iconBg: "bg-success text-success-foreground",
  },
];

export const HowItWorks = () => (
  <div className="px-5">
    <div className="rounded-2xl border border-border bg-surface/60 overflow-hidden">
      <div className="px-4 pt-4 pb-2 flex items-end justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-button font-bold text-gold">How it works</p>
          <h3 className="font-display font-bold text-base">Three simple steps</h3>
        </div>
        <div className="flex gap-1">
          {steps.map((_, i) => (
            <span key={i} className="h-1 w-5 rounded-full bg-border" />
          ))}
        </div>
      </div>
      <div className="flex gap-3 overflow-x-auto px-4 pb-4 pt-2 snap-x snap-mandatory scrollbar-hide scroll-smooth">
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <div
              key={s.title}
              className={`snap-center flex-shrink-0 w-[78%] rounded-2xl p-4 border border-border bg-gradient-to-br ${s.accent} animate-float-up`}
              style={{ animationDelay: `${i * 0.12}s` }}
            >
              <div className="flex items-center gap-3">
                <div className={`h-12 w-12 rounded-2xl grid place-items-center ${s.iconBg} shadow-card`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="text-xs font-display font-black text-muted-foreground">
                  STEP 0{i + 1}
                </div>
              </div>
              <h4 className="font-display font-bold text-base mt-3">{s.title}</h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{s.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);
