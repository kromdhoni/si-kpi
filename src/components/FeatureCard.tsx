import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, type LucideIcon } from 'lucide-react';
import { useRef } from 'react';

type FeatureCardProps = {
  index: number;
  title: string;
  description: string;
  items: string[];
  icon: LucideIcon;
};

const ease = [0.22, 1, 0.36, 1] as const;

export function FeatureCard({ index, title, description, items, icon: Icon }: FeatureCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const shouldReduceMotion = useReducedMotion();
  const number = String(index + 1).padStart(2, '0');

  return (
    <motion.article
      ref={ref}
      initial={shouldReduceMotion ? false : { scale: 0.98, y: 14 }}
      animate={shouldReduceMotion || isInView ? { scale: 1, y: 0 } : undefined}
      transition={{ duration: 0.7, delay: index * 0.15, ease }}
      className="flex min-h-[24rem] flex-col justify-between rounded-[1.75rem] border border-primary/10 bg-[#102018] p-5 shadow-2xl shadow-black/20 transition hover:border-primary/25 sm:p-6 lg:min-h-[30rem]"
    >
      <div>
        <div className="mb-8 flex items-start justify-between">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Icon aria-hidden="true" className="h-6 w-6" />
          </span>
          <span className="font-serif text-3xl italic text-primary/40">{number}</span>
        </div>

        <h3 className="text-2xl font-bold leading-none text-[#E1E0CC]">{title}</h3>
        <p className="mt-4 text-sm leading-relaxed text-gray-400">{description}</p>

        <ul className="mt-7 space-y-3">
          {items.map((item) => (
            <li key={item} className="flex items-center gap-3 text-sm text-gray-300">
              <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <a
        href="#kontak"
        className="group mt-8 inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-primary transition hover:text-[#F0EEDB]"
      >
        Pelajari
        <ArrowRight
          aria-hidden="true"
          className="h-4 w-4 -rotate-45 transition-transform group-hover:translate-x-1"
        />
      </a>
    </motion.article>
  );
}
