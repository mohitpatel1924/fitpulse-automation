"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import type { PointerEvent, ReactNode } from "react";

type MagneticProps = {
  children: ReactNode;
  strength?: number;
  className?: string;
};

export function Magnetic({
  children,
  strength = 0.2,
  className,
}: MagneticProps) {
  const reduceMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, {
    stiffness: 250,
    damping: 20,
    mass: 0.5,
  });

  const springY = useSpring(y, {
    stiffness: 250,
    damping: 20,
    mass: 0.5,
  });

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (reduceMotion || event.pointerType !== "mouse") {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();

    const offsetX =
      event.clientX - bounds.left - bounds.width / 2;

    const offsetY =
      event.clientY - bounds.top - bounds.height / 2;

    x.set(offsetX * strength);
    y.set(offsetY * strength);
  }

  function resetPosition() {
    x.set(0);
    y.set(0);
  }

  return (
    <div
      onPointerMove={handleMove}
      onPointerLeave={resetPosition}
      onPointerCancel={resetPosition}
      className={className}
    >
      <motion.div
        className="inline-flex"
        style={{
          x: reduceMotion ? 0 : springX,
          y: reduceMotion ? 0 : springY,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}