import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export const CursorBlob: React.FC = () => {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  // Smooth spring configuration to mimic natural physical inertia
  const springConfig = { damping: 30, stiffness: 120, mass: 0.8 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  useEffect(() => {
    // Hide mouse glow on devices without cursors
    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      // Offset by half of the blob width/height (150px) to center it on the cursor
      mouseX.set(e.clientX - 150);
      mouseY.set(e.clientY - 150);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [mouseX, mouseY]);

  return (
    <motion.div
      style={{
        x: smoothX,
        y: smoothY,
      }}
      className="pointer-events-none fixed left-0 top-0 z-40 h-[300px] w-[300px] rounded-full bg-gradient-to-r from-brand-blue/20 via-brand-purple/20 to-brand-cyan/20 opacity-70 blur-[80px]"
    />
  );
};
