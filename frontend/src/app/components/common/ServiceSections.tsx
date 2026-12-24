import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { PageHero, serif } from './PageHero';
import { LoanCta, RelatedPages } from './LoanSections';
import { findService } from '../../pages/services/serviceDirectory';

interface ServiceCta {
  heading: string;
  description?: string;
  primary: { label: string; to: string };
  secondary?: { label: string; to: string } | null;
}

interface ServicePageProps {
  /** Route of this service, as registered in serviceDirectory */
  path: string;
  children?: ReactNode;
  /** Closing panel; pass false to leave it out */
  cta?: ServiceCta | false;
}

const defaultCta: ServiceCta = {
  heading: 'Need Assistance?',
  description: 'Visit your nearest branch or contact us for assistance',
  primary: { label: 'Contact Us', to: '/contact' },
  secondary: { label: 'Find a Branch', to: '/branches' },
};

/** Common frame of a service page: header from the directory, the page's own
    sections, then sibling services and the closing panel */
export function ServicePage({ path, children, cta = defaultCta }: ServicePageProps) {
  const { group, service } = findService(path);

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={service.heroImage || service.image}
        eyebrow={group.name}
        title={service.title}
        description={service.summary}
        parent={{ label: 'Services', path: '/services' }}
      />
      {children}
      <RelatedPages
        heading={`More ${group.name}`}
        viewAllTo={`/services?category=${group.slug}`}
        entries={group.services.filter((entry) => entry.path !== path)}
      />
      {cta && (
        <LoanCta
          icon={false}
          heading={cta.heading}
          description={cta.description ?? ''}
          primary={cta.primary}
          secondary={cta.secondary ?? null}
        />
      )}
    </div>
  );
}

interface ServiceArticleProps {
  image: string;
  imageAlt: string;
  title: string;
  eyebrow?: string;
  /** First paragraph, set larger as a lead-in */
  lead: ReactNode;
  children?: ReactNode;
}

/** Framed picture beside a short piece of text, for the information pages */
export function ServiceArticle({ image, imageAlt, title, eyebrow = 'Overview', lead, children }: ServiceArticleProps) {
  return (
    <section className="py-16 md:py-28">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-24 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative md:ml-5 md:mt-5"
          >
            <div className="absolute -top-5 -left-5 w-full h-full border border-brand-gold/70 rounded-sm hidden md:block" />
            <img
              src={image}
              alt={imageAlt}
              className="relative w-full h-[240px] md:h-[420px] object-cover rounded-sm shadow-[0_30px_60px_-30px_rgba(10,35,66,0.5)]"
              loading="lazy"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-flex items-center gap-3 text-brand-gold-dark font-semibold uppercase tracking-[0.12em] text-sm">
              <span className="w-10 h-px bg-brand-gold" />
              {eyebrow}
            </span>
            <h2 className={`${serif} text-3xl md:text-[2.6rem] font-medium text-brand-navy mt-5 mb-7 leading-[1.2]`}>{title}</h2>
            <p className={`${serif} text-lg md:text-xl text-brand-navy/85 leading-relaxed border-l-2 border-brand-gold pl-5`}>
              {lead}
            </p>
            {children && <div className="mt-6 space-y-5 text-slate-600 leading-relaxed">{children}</div>}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
