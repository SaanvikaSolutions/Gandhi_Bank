import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';

// Heading style: the same system sans-serif as the logo, semi-bold
export const serif = "font-sans font-semibold! tracking-tight";

interface PageHeroProps {
  image: string;
  title: string;
  /** Small gold label above the title */
  eyebrow?: string;
  /** Short line shown beside a gold rule */
  tagline?: string;
  /** Longer introductory paragraph */
  description?: string;
  /** Section the page belongs to, shown in the breadcrumb */
  parent?: { label: string; path?: string };
  /** Extra content shown beside the title on wide screens (below it on phones) */
  aside?: ReactNode;
  preview?: boolean;
}

export function PageHero({ image, title, eyebrow, tagline, description, parent, aside, preview = false }: PageHeroProps) {
  return (
    <section className="page-hero relative min-h-[300px] md:min-h-[440px] flex overflow-hidden bg-brand-navy">
      <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-navy/90 via-brand-navy/65 to-brand-navy/25" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-brand-gold via-brand-gold-pale to-transparent" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16 flex flex-col justify-center text-white">
        <motion.nav
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-white/70 mb-5 md:mb-7"
        >
          {preview ? <span>Home</span> : <Link to="/" className="hover:text-brand-gold-light transition-colors">Home</Link>}
          <ChevronRight className="w-3.5 h-3.5 text-brand-gold" />
          {parent && (
            <>
              {parent.path && !preview ? (
                <Link to={parent.path} className="hover:text-brand-gold-light transition-colors">{parent.label}</Link>
              ) : (
                <span>{parent.label}</span>
              )}
              <ChevronRight className="w-3.5 h-3.5 text-brand-gold" />
            </>
          )}
          <span className="text-brand-gold-light">{title}</span>
        </motion.nav>

        {eyebrow && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-light mb-3"
          >
            {eyebrow}
          </motion.p>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${serif} text-4xl sm:text-5xl md:text-6xl font-medium leading-[1.1] max-w-4xl`}
        >
          {title}
        </motion.h1>

        {tagline && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-4 mt-4 md:mt-5 text-base md:text-xl font-light text-white/85"
          >
            <span className="w-10 md:w-14 h-px bg-brand-gold flex-shrink-0" />
            {tagline}
          </motion.p>
        )}

        {description && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-5 md:mt-6 max-w-2xl text-sm md:text-lg font-light leading-relaxed text-white/85 border-l border-brand-gold pl-4 md:pl-5"
          >
            {description}
          </motion.p>
        )}

        {aside && <div className="mt-8 md:mt-0 md:absolute md:right-8 md:top-1/2 md:-translate-y-1/2">{aside}</div>}
      </div>
    </section>
  );
}

interface SectionHeadingProps {
  title: ReactNode;
  eyebrow?: string;
  description?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeading({ title, eyebrow, description, align = 'left', className = '' }: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div className={`${centered ? 'text-center' : ''} ${className}`}>
      {eyebrow && (
        <span className="inline-flex items-center gap-3 text-brand-gold-dark font-semibold uppercase tracking-[0.12em] text-sm mb-5">
          <span className="w-10 h-px bg-brand-gold" />
          {eyebrow}
          {centered && <span className="w-10 h-px bg-brand-gold" />}
        </span>
      )}
      <h2 className={`${serif} text-3xl md:text-[2.6rem] font-medium text-brand-navy leading-[1.2]`}>{title}</h2>
      {description && (
        <p className={`mt-5 text-base md:text-lg text-slate-600 leading-relaxed max-w-3xl ${centered ? 'mx-auto' : ''}`}>
          {description}
        </p>
      )}
    </div>
  );
}
