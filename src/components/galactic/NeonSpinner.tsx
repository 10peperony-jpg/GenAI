import React from "react";

export const NeonSpinner: React.FC<{ size?: "sm" | "md" | "lg" }> = ({ size = "md" }) => {
  const dimensions = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-20 h-20",
  }[size];

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className={`${dimensions} relative`}>
        <div className="absolute inset-0 border-4 border-galactic-cyan/20 rounded-full" />
        <div className="absolute inset-0 border-4 border-t-galactic-cyan rounded-full animate-spin neon-border-cyan" />
      </div>
      <span className="font-headline text-galactic-cyan text-xs tracking-widest animate-pulse">
        PROCESSING...
      </span>
    </div>
  );
};
