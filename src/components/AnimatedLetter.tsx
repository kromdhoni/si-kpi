import { motion, MotionValue, useReducedMotion, useTransform } from 'framer-motion';

type AnimatedLetterProps = {
  character: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
};

export function AnimatedLetter({ character, index, total, progress }: AnimatedLetterProps) {
  const shouldReduceMotion = useReducedMotion();
  const charProgress = total <= 1 ? 1 : index / (total - 1);
  const opacity = useTransform(
    progress,
    [Math.max(0, charProgress - 0.1), Math.min(1, charProgress + 0.05)],
    [0.45, 1],
  );

  if (shouldReduceMotion) {
    return <span>{character}</span>;
  }

  return (
    <motion.span style={{ opacity }} aria-hidden="true">
      {character}
    </motion.span>
  );
}
