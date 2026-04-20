import React from "react";

export const NeonGrid: React.FC = () => {
  return (
    <div className="fixed bottom-0 left-0 w-full h-[50vh] z-0 overflow-hidden pointer-events-none opacity-30">
      <div className="absolute inset-0 perspective-grid animate-grid-scroll" />
      <div className="absolute inset-0 bg-gradient-to-t from-galactic-space via-galactic-space/80 to-transparent" />
    </div>
  );
};
