import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useReducedMotion
} from 'motion/react';

export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  amount?: number;
}

export const RevealSection: React.FC<RevealSectionProps> = ({
  children,
  className = '',
  delay = 0,
  yOffset = 16,
  amount = 0.08
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{
        duration: 0.55,
        delay,
        ease: EDITORIAL_EASE
      }}
    >
      {children}
    </motion.div>
  );
};

interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  amount?: number;
}

export const StaggerGrid: React.FC<StaggerGridProps> = ({
  children,
  className = '',
  staggerDelay = 0.06,
  amount = 0.06
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay
          }
        }
      }}
    >
      {children}
    </motion.div>
  );
};

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
  hoverLift?: boolean;
  onClick?: () => void;
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  className = '',
  hoverLift = false,
  onClick
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div className={className} onClick={onClick}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      onClick={onClick}
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.48,
            ease: EDITORIAL_EASE
          }
        }
      }}
      whileHover={
        hoverLift
          ? {
              y: -4,
              transition: { duration: 0.18, ease: EDITORIAL_EASE }
            }
          : undefined
      }
      whileTap={
        onClick
          ? {
              scale: 0.99,
              transition: { duration: 0.12 }
            }
          : undefined
      }
    >
      {children}
    </motion.div>
  );
};

interface AnimatedCounterProps {
  value: string | number;
  className?: string;
  duration?: number;
}

const COUNTER_PATTERN = /^([^0-9-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/;

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  className = '',
  duration = 1.1
}) => {
  const rawString = String(value ?? '').trim();
  const match = rawString.match(COUNTER_PATTERN);
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.25 });

  const prefix = match?.[1] ?? '';
  const numStr = match?.[2] ?? '';
  const suffix = match?.[3] ?? '';
  const isParsable = Boolean(match);
  const useGrouping = numStr.includes(',');
  const decimals = numStr.includes('.') ? numStr.split('.')[1]?.length || 0 : 0;
  const target = isParsable ? parseFloat(numStr.replace(/,/g, '')) : 0;

  const [displayValue, setDisplayValue] = useState<string>(() => {
    if (!isParsable || prefersReducedMotion) return rawString;
    return `${prefix}0${suffix}`;
  });
  const previousTargetRef = useRef<number>(0);

  useEffect(() => {
    if (!isParsable || prefersReducedMotion) {
      setDisplayValue(rawString);
      previousTargetRef.current = target;
      return;
    }

    if (!isInView) {
      return;
    }

    const fromValue = previousTargetRef.current;
    const formatter = new Intl.NumberFormat('en-US', {
      useGrouping,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });

    const controls = animate(fromValue, target, {
      duration: fromValue === 0 ? duration : 0.45,
      ease: EDITORIAL_EASE,
      onUpdate: (latest) => {
        const rounded = decimals > 0 ? latest : Math.round(latest);
        setDisplayValue(`${prefix}${formatter.format(rounded)}${suffix}`);
      },
      onComplete: () => {
        previousTargetRef.current = target;
        setDisplayValue(rawString);
      }
    });

    return () => controls.stop();
  }, [
    isInView,
    isParsable,
    prefersReducedMotion,
    rawString,
    target,
    prefix,
    suffix,
    useGrouping,
    decimals,
    duration
  ]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {displayValue}
    </span>
  );
};

export function useCachedModalValue<T>(value: T | null): T | null {
  const [cached, setCached] = useState<T | null>(value);
  useEffect(() => {
    if (value !== null) {
      setCached(value);
    }
  }, [value]);
  return value ?? cached;
}

interface AnimatedModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabel?: string;
  maxWidthClass?: string;
  overlayClassName?: string;
  panelClassName?: string;
  children: React.ReactNode;
}

export const AnimatedModalShell: React.FC<AnimatedModalShellProps> = ({
  isOpen,
  onClose,
  ariaLabel,
  maxWidthClass = 'max-w-2xl',
  overlayClassName = '',
  panelClassName = '',
  children
}) => {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto ${overlayClassName}`}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.2, ease: 'easeOut' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            className={`w-full ${maxWidthClass} ${panelClassName}`}
            initial={
              prefersReducedMotion
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.97, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: 8 }
            }
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: EDITORIAL_EASE }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
