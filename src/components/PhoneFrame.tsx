import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PhoneFrameProps {
  children: ReactNode;
  className?: string;
}

/** Mobile-first canvas centered on desktop with a soft device-style frame. */
export const PhoneFrame = ({ children, className }: PhoneFrameProps) => (
  <div className="min-h-screen w-full bg-gradient-hero flex items-center justify-center p-0 md:p-8">
    <div
      className={cn(
        "relative w-full md:max-w-[420px] md:rounded-[2.5rem] md:shadow-elegant md:border md:border-border",
        "bg-background overflow-hidden md:h-[860px]",
        "min-h-screen md:min-h-0",
        className,
      )}
    >
      <div className="h-full w-full overflow-y-auto scrollbar-hide">{children}</div>
    </div>
  </div>
);
