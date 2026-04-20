"use client";

import React, { useEffect, useState } from "react";

export const ShootingStar: React.FC = () => {
  const [stars, setStars] = useState<{ id: number; top: string; left: string }[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const id = Date.now();
      const top = Math.random() * 50 + "%";
      const left = Math.random() * 50 + "%";
      
      setStars((prev) => [...prev, { id, top, left }]);
      
      setTimeout(() => {
        setStars((prev) => prev.filter((star) => star.id !== id));
      }, 2000);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {stars.map((star) => (
        <div
          key={star.id}
          className="fixed w-[100px] h-[2px] bg-gradient-to-r from-transparent via-white to-transparent animate-shooting-star z-10"
          style={{ top: star.top, left: star.left }}
        />
      ))}
    </>
  );
};
