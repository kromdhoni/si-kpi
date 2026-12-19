import type { ReactNode } from 'react';

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
};

export function SectionHeading({ eyebrow, title, accent, description, align = 'center' }: SectionHeadingProps) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl text-left'}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 text-balance text-2xl font-extrabold leading-tight text-primary sm:text-3xl lg:text-4xl">
        {title}
        {accent ? (
          <>
            {' '}
            <span className="font-serif italic text-gold">{accent}</span>
          </>
        ) : null}
      </h2>
      {description ? (
        <p className="mt-4 text-[15px] leading-relaxed text-muted sm:text-base">{description}</p>
      ) : null}
    </div>
  );
}
