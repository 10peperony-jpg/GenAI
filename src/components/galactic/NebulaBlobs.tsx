import React from "react";

export const NebulaBlobs: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-galactic-cyan/10 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-galactic-violet/10 blur-[150px] rounded-full animate-float" />
      <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-galactic-magenta/5 blur-[100px] rounded-full" />
    </div>
  );
};
