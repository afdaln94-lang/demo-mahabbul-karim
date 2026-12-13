"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";
import { type ReactNode } from "react";

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface FadeInSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Pembungkus animasi scroll-reveal yang tenang & elegan (duration 0.6s, easeOut, once: true).
 * Menghormati prefers-reduced-motion pengguna secara otomatis.
 */
export function FadeInSection({
  children,
  className,
  delay = 0,
  yOffset = 22,
}: FadeInSectionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  /** Gunakan true untuk elemen above-the-fold agar langsung muncul tanpa menunggu scroll */
  immediate?: boolean;
}

export function StaggerContainer({
  children,
  className,
  staggerDelay = 0.1,
  immediate = false,
}: StaggerContainerProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      {...(immediate
        ? { animate: "visible" }
        : { whileInView: "visible", viewport: { once: true, amount: 0.15 } })}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function StaggerItem({ children, className }: StaggerItemProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.6, ease: LUXURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface MotionButtonProps extends HTMLMotionProps<"button"> {
  children: ReactNode;
}

export function MotionButton({
  children,
  className,
  ...rest
}: MotionButtonProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      whileHover={prefersReduced ? undefined : { y: -1.5 }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={className}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

interface AnimatedValueProps {
  valueKey: string | number;
  children: ReactNode;
  className?: string;
}

/**
 * Transisi halus saat angka hasil di Kalkulator Tabungan berubah.
 */
export function AnimatedValue({
  valueKey,
  children,
  className,
}: AnimatedValueProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={className}>{children}</span>;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={String(valueKey)}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className={`inline-block ${className ?? ""}`}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
}
