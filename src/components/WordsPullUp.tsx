import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';

type WordsPullUpProps = {
  text: string;
  className?: string;
  showAsterisk?: boolean;
};

const ease = [0.16, 1, 0.3, 1] as const;

export function WordsPullUp({ text, className = '', showAsterisk = false }: WordsPullUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-10% 0px' });
  const shouldReduceMotion = useReducedMotion();
  const words = text.split(' ');

  return (
    <span ref={ref} className={`inline-flex flex-wrap ${className}`}>
      {words.map((word, index) => {
        const isLast = index === words.length - 1;

        return (
          <span key={`${word}-${index}`} className="overflow-hidden">
            <motion.span
              className="relative inline-block"
              initial={shouldReduceMotion ? false : { y: 20, opacity: 0 }}
              animate={shouldReduceMotion || isInView ? { y: 0, opacity: 1 } : undefined}
              transition={{ duration: 0.8, delay: index * 0.08, ease }}
            >
              {word}
              {showAsterisk && isLast ? (
                <sup className="absolute -right-[0.3em] top-[0.65em] text-[0.31em] leading-none">
                  *
                </sup>
              ) : null}
            </motion.span>
            {index < words.length - 1 ? <span>&nbsp;</span> : null}
          </span>
        );
      })}
    </span>
  );
}
