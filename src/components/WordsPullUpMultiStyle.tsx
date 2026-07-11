import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';

type Segment = {
  text: string;
  className?: string;
};

type WordsPullUpMultiStyleProps = {
  segments: Segment[];
  className?: string;
};

const ease = [0.16, 1, 0.3, 1] as const;

export function WordsPullUpMultiStyle({
  segments,
  className = '',
}: WordsPullUpMultiStyleProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-10% 0px' });
  const shouldReduceMotion = useReducedMotion();
  const words = segments.flatMap((segment) =>
    segment.text.split(' ').map((word) => ({
      word,
      className: segment.className ?? '',
    })),
  );

  return (
    <span ref={ref} className={`inline-flex flex-wrap justify-center ${className}`}>
      {words.map(({ word, className: wordClassName }, index) => (
        <span key={`${word}-${index}`} className="overflow-hidden pb-[0.08em]">
          <motion.span
            className={`inline-block ${wordClassName}`}
            initial={shouldReduceMotion ? false : { y: 20 }}
            animate={shouldReduceMotion || isInView ? { y: 0 } : undefined}
            transition={{ duration: 0.8, delay: index * 0.08, ease }}
          >
            {word}
          </motion.span>
          {index < words.length - 1 ? <span>&nbsp;</span> : null}
        </span>
      ))}
    </span>
  );
}
