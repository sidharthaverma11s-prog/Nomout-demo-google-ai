import logo from "@/assets/nomout-logo.png";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

const sizes = {
  sm: "h-8 w-8",
  md: "h-12 w-12",
  lg: "h-20 w-20",
};

const text = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-4xl",
};

export const Logo = ({ size = "md", showWordmark = true, className }: LogoProps) => (
  <div className={cn("flex items-center gap-3", className)}>
    <img src={logo} alt="NomOut" className={cn(sizes[size], "object-contain")} />
    {showWordmark && (
      <span className={cn("font-display font-black tracking-tight", text[size])}>
        Nom<span className="text-primary">Out</span>
      </span>
    )}
  </div>
);
