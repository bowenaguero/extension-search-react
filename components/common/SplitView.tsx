import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type { ReactNode } from 'react';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

// On phones the panels are stacked, so there is nothing to slide past.
const offstage = () => ({
  opacity: 0,
  x: matchMedia('(min-width: 48rem)').matches ? 32 : 0,
});

const SECONDARY = {
  hidden: offstage,
  visible: {
    opacity: 1,
    x: 0,
    // Lets the primary panel get out of the way first.
    transition: { duration: 0.4, delay: 0.15, ease: EASE_OUT },
  },
  gone: () => ({ ...offstage(), transition: { duration: 0.15 } }),
};

interface SplitViewProps {
  primary: ReactNode;
  /** Nothing is shown in its place while this is empty. */
  secondary: ReactNode;
}

/** A centered panel that slides aside when there is a second one to show. */
export default function SplitView({ primary, secondary }: SplitViewProps) {
  const split = Boolean(secondary);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-0 flex-1 flex-col gap-6 md:flex-row md:justify-center lg:gap-8">
        {/* As wide alone as beside the other, so that it only has to move. */}
        <motion.div
          layout="position"
          layoutDependency={split}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="min-w-0 shrink-0 md:w-[calc(50%-4rem)] lg:w-[calc(50%-4.5rem)]"
        >
          {primary}
        </motion.div>
        <AnimatePresence initial={false} mode="popLayout">
          {split && (
            <motion.div
              key="secondary"
              variants={SECONDARY}
              initial="hidden"
              animate="visible"
              exit="gone"
              className="flex min-w-0 flex-col gap-6 md:flex-1 md:flex-row lg:gap-8"
            >
              {secondary}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
