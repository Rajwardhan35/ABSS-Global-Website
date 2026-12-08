import { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  centered?: boolean;
  light?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
  light = false,
  className = '',
}: SectionHeadingProps) {
  return (
    <div
      className={`mb-12 ${
        centered
          ? 'text-center max-w-2xl mx-auto'
          : 'flex flex-col md:flex-row md:items-end justify-between gap-8'
      } ${className}`}
    >
      <div className={centered ? '' : 'max-w-2xl'}>
        <p
          className={`eyebrow ${
            light ? 'text-abss-gold' : 'text-abss-amber'
          } ${centered ? 'justify-center' : ''}`}
        >
          {eyebrow}
        </p>
        <h2 className={`${light ? 'text-abss-light' : 'text-abss-text'}`}>
          {title}
        </h2>
      </div>
      {description && (
        <p
          className={`text-sm md:text-base leading-relaxed max-w-md ${
            light ? 'text-abss-light-muted' : 'text-abss-muted'
          } ${centered ? 'mx-auto mt-4' : 'mb-2'}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
