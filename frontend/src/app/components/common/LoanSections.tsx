import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router';
import { ArrowRight, Calculator, Check, ChevronRight } from 'lucide-react';
import { PageHero, SectionHeading, serif } from './PageHero';
import { findLoan, type LoanStat } from '../../pages/loans/loanDirectory';
import { usePublicInterestRates } from '../../hooks/usePublicInterestRates';
import { LoanApplicationSections } from './LoanApplicationSections';

export function LoanProductHighlights({ annualRate, maximumAmount, tenure }: { annualRate?: string; maximumAmount?: string; tenure?: string }) {
  return <LoanStats stats={[
    { label: 'Annual interest rate', value: annualRate?.trim() || 'Ask the branch' },
    { label: 'Maximum amount', value: maximumAmount?.trim() || 'Ask the branch' },
    { label: 'Tenure', value: tenure?.trim() || 'Ask the branch' },
  ]} />;
}

/** Key figures in a white card that floats over the bottom edge of the hero */
export function LoanStats({ stats, note }: { stats: LoanStat[]; note?: string }) {
  if (stats.length === 0) return null;
  return (
    <section className="relative z-20 max-w-7xl mx-auto px-4 md:px-8 -mt-8 md:-mt-14">
      <div className="relative bg-white rounded-sm overflow-hidden shadow-[0_30px_70px_-30px_rgba(10,35,66,0.45)]">
        <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
        <div
          className={`grid grid-cols-1 divide-y sm:divide-y-0 sm:divide-x divide-brand-navy/10 ${
            stats.length === 1 ? '' : stats.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
          }`}
        >
          {stats.map((stat) => (
            <div key={stat.label} className="px-6 py-5 md:px-8 md:py-9 text-center">
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-dark mb-2 md:mb-3">
                {stat.label}
              </h3>
              <p className={`${serif} text-2xl md:text-4xl font-medium text-brand-navy tabular-nums`}>{stat.value}</p>
            </div>
          ))}
        </div>
        {note && <p className="border-t border-brand-navy/10 px-6 py-3 text-center text-sm text-slate-500">{note}</p>}
      </div>
    </section>
  );
}

interface LoanChecklistProps {
  title: string;
  items: string[];
  eyebrow?: string;
  description?: ReactNode;
}

/** A titled grid of ticked points: features, required documents and the like */
export function LoanChecklist({ title, items, eyebrow, description }: LoanChecklistProps) {
  return (
    <section className="py-14 md:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} className="mb-10 md:mb-14" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {items.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(index * 0.05, 0.4) }}
              className="group flex items-start gap-4 bg-white rounded-sm border border-brand-navy/10 p-5 md:p-6 transition-all duration-300 hover:border-brand-gold/50 hover:shadow-[0_24px_50px_-32px_rgba(10,35,66,0.55)]"
            >
              <span className="flex-shrink-0 w-8 h-8 rounded-full border border-brand-gold/60 flex items-center justify-center transition-colors duration-300 group-hover:bg-brand-navy group-hover:border-brand-navy">
                <Check strokeWidth={2} className="w-4 h-4 text-brand-gold-dark transition-colors duration-300 group-hover:text-brand-gold" />
              </span>
              <span className="text-slate-700 text-sm md:text-[15px] leading-relaxed pt-1">{item.trim()}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Side-by-side cards, each a titled bullet list (eligibility, documents, ...) */
export function LoanListCards({ cards }: { cards: { title: string; items: string[] }[] }) {
  return (
    <section className="pb-14 md:pb-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className={`grid grid-cols-1 gap-5 md:gap-8 ${cards.length >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
          {cards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative bg-white rounded-sm border border-brand-navy/10 p-7 md:p-10 shadow-[0_30px_70px_-45px_rgba(10,35,66,0.45)]"
            >
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
              <h3 className={`${serif} text-2xl md:text-3xl font-medium text-brand-navy mb-6`}>{card.title}</h3>
              <ul className="divide-y divide-brand-navy/10">
                {card.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-4 py-3.5 first:pt-0 last:pb-0 text-slate-700 leading-relaxed">
                    <span className="flex-shrink-0 w-1.5 h-1.5 rotate-45 bg-brand-gold mt-2.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface LoanCtaProps {
  heading?: string;
  description?: string;
  primary?: { label: string; to: string };
  secondary?: { label: string; to: string } | null;
  preview?: boolean;
  /** Show the calculator emblem above the heading */
  icon?: boolean;
}

/** Closing panel pointing to the EMI calculator and the contact page */
export function LoanCta({
  heading = 'Calculate Your EMI',
  description = 'Use our EMI calculator to plan your loan repayment',
  primary = { label: 'Calculate EMI', to: '/loans/loan-calculator' },
  secondary = { label: 'Contact Us', to: '/contact' },
  icon = true,
  preview = false,
}: LoanCtaProps) {
  return (
    <section className="pb-16 md:pb-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative bg-brand-navy rounded-sm px-7 py-14 md:px-16 md:py-20 text-center overflow-hidden"
        >
          <div className="absolute -bottom-56 left-1/2 -translate-x-1/2 w-[44rem] h-[28rem] rounded-full bg-brand-gold/10 blur-3xl pointer-events-none" />
          <div className="absolute inset-3 md:inset-4 border border-brand-gold/30 rounded-sm pointer-events-none" />
          <div className="relative z-10">
            {icon ? (
              <div className="w-14 h-14 rounded-full border border-brand-gold/60 flex items-center justify-center mx-auto mb-6">
                <Calculator strokeWidth={1.4} className="w-6 h-6 text-brand-gold" />
              </div>
            ) : (
              <span className="block w-12 h-px bg-brand-gold mx-auto mb-7" />
            )}
            <h2 className={`${serif} text-3xl md:text-4xl font-medium text-white mb-4`}>{heading}</h2>
            <p className="text-base md:text-lg text-slate-300 mb-9 max-w-xl mx-auto leading-relaxed">{description}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {preview ? <span className="px-9 py-4 bg-[#C9A24B] text-[#0A2342] rounded-sm text-xs font-semibold uppercase tracking-[0.16em]">{primary.label}</span> : <Link
                to={primary.to}
                className="px-9 py-4 bg-brand-gold text-brand-navy rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-white transition-colors"
              >
                {primary.label}
              </Link>}
              {secondary && (preview ? <span className="px-9 py-4 text-white border border-white/40 rounded-sm text-xs font-semibold uppercase tracking-[0.16em]">{secondary.label}</span> :
                <Link
                  to={secondary.to}
                  className="px-9 py-4 bg-transparent text-white border border-white/40 rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-white hover:text-brand-navy transition-colors"
                >
                  {secondary.label}
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

interface RelatedPagesProps {
  heading: string;
  viewAllTo: string;
  entries: { title: string; path: string; image: string }[];
}

/** Photo cards linking to the other pages in the same category */
export function RelatedPages({ heading, viewAllTo, entries: siblings }: RelatedPagesProps) {
  if (siblings.length === 0) return null;

  // With three or more pages the cards move as a carousel; fewer sit in a plain row
  const moving = siblings.length >= 3;

  const card = (entry: RelatedPagesProps["entries"][number], duplicate = false) => (
    <Link
      to={entry.path}
      tabIndex={duplicate ? -1 : undefined}
      className="group relative block h-40 md:h-56 rounded-sm overflow-hidden bg-brand-navy"
    >
      <img
        src={entry.image}
        alt=""
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-deep via-brand-navy/60 to-brand-navy/20" />
      <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
        <span className="block h-px w-8 bg-brand-gold mb-3 transition-all duration-500 group-hover:w-14" />
        <div className="flex items-end justify-between gap-3">
          <h3 className={`${serif} text-base md:text-xl font-medium text-white leading-snug`}>{entry.title}</h3>
          <ArrowRight className="w-4 h-4 flex-shrink-0 text-brand-gold mb-1 transition-transform duration-300 group-hover:translate-x-1" />
        </div>
      </div>
    </Link>
  );

  return (
    <section className="pb-14 md:pb-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center gap-6 mb-8 md:mb-12">
          <h2 className={`${serif} text-2xl md:text-3xl font-medium text-brand-navy`}>{heading}</h2>
          <div className="h-px flex-grow bg-brand-navy/10" />
          <Link
            to={viewAllTo}
            className="group hidden sm:flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-brand-navy hover:text-brand-gold-dark transition-colors whitespace-nowrap"
          >
            View all <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {moving ? (
          /* Moving carousel: drifts left in a seamless loop, pauses on hover or keyboard focus */
          <div className="group/track relative overflow-hidden motion-reduce:overflow-x-auto">
            <style>{`@keyframes related-drift { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
            <div
              className="flex w-max animate-[related-drift_linear_infinite] group-hover/track:[animation-play-state:paused] group-focus-within/track:[animation-play-state:paused] motion-reduce:animate-none"
              style={{ animationDuration: `${siblings.length * 9}s` }}
            >
              {[0, 1, 2, 3].map((copy) =>
                siblings.map((entry) => (
                  <div
                    key={`${copy}-${entry.path}`}
                    aria-hidden={copy > 0}
                    className={`w-60 md:w-80 flex-shrink-0 mr-3 md:mr-6 ${copy > 0 ? "motion-reduce:hidden" : ""}`}
                  >
                    {card(entry, copy > 0)}
                  </div>
                ))
              )}
            </div>
            <div className="absolute inset-y-0 left-0 w-10 md:w-16 bg-gradient-to-r from-brand-cream-100 to-transparent pointer-events-none motion-reduce:hidden" />
            <div className="absolute inset-y-0 right-0 w-10 md:w-16 bg-gradient-to-l from-brand-cream-100 to-transparent pointer-events-none motion-reduce:hidden" />
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
            {siblings.map((entry) => (
              <div key={entry.path}>{card(entry)}</div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** A titled stack of "Label : detail" rows, for a loan's terms */
export function LoanDetailList({ title, rows }: { title: string; rows: { label: string; text: string }[] }) {
  return (
    <div>
      <h2 className={`${serif} text-xl md:text-2xl text-brand-navy mb-4`}>{title}</h2>
      <ul className="space-y-2.5">
        {rows.map((row) => (
          <li
            key={row.label}
            className="bg-white rounded-sm border border-brand-navy/10 border-l-2 border-l-brand-gold px-4 py-3 md:px-5 text-sm md:text-[15px] leading-relaxed text-slate-700"
          >
            <span className="font-semibold text-brand-navy">{row.label} : </span>
            {row.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A titled, bordered list of plain points (documents, conditions, ...) */
export function LoanBulletList({ title, items, intro }: { title: string; items: string[]; intro?: string }) {
  return (
    <div>
      <h2 className={`${serif} text-xl md:text-2xl text-brand-navy mb-4`}>{title}</h2>
      {intro && <p className="mb-3 text-sm leading-relaxed text-slate-600">{intro}</p>}
      <ul className="bg-white rounded-sm border border-brand-navy/10 divide-y divide-brand-navy/10">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3.5 px-4 py-3 md:px-5 text-sm leading-relaxed text-slate-700">
            <span className="flex-shrink-0 w-1.5 h-1.5 rotate-45 bg-brand-gold mt-2" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

interface LoanDetailLayoutProps {
  /** Route of this loan, as registered in loanDirectory */
  path: string;
  /** Short line under "Start Your Journey" */
  applyNote: string;
  children: ReactNode;
}

/** A loan's detail sections beside a sidebar with the apply panel and the
    other loans of the same category */
export function LoanDetailLayout({ path, applyNote, children }: LoanDetailLayoutProps) {
  const otherLoans = findLoan(path).group.loans.filter((loan) => loan.path !== path);

  return (
    <section className="py-10 md:py-14">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-8 space-y-9">{children}</div>

          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
            <div className="relative bg-brand-navy rounded-sm p-6 md:p-7 overflow-hidden">
              <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-brand-gold/15 pointer-events-none" />
              <h3 className={`${serif} relative text-xl text-white`}>Start Your Journey</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-slate-300">{applyNote}</p>
              <Link
                to="#product-enquiry"
                className="relative mt-5 block w-full py-3 bg-brand-gold text-brand-navy text-center rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-white transition-colors"
              >
                Apply Now
              </Link>
              <Link
                to="/branches"
                className="relative mt-2.5 block w-full py-3 border border-white/40 text-white text-center rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-white hover:text-brand-navy transition-colors"
              >
                Find a Branch
              </Link>
            </div>

            {otherLoans.length > 0 && (
              <div className="bg-white rounded-sm border border-brand-navy/10 p-6">
                <h3 className={`${serif} text-lg text-brand-navy pb-3 border-b border-brand-navy/10`}>Other Loans</h3>
                <ul className="mt-1 divide-y divide-brand-navy/[0.07]">
                  {otherLoans.map((loan) => (
                    <li key={loan.path}>
                      <Link to={loan.path} className="group flex items-center justify-between gap-3 py-3 text-sm font-medium text-brand-navy transition-colors hover:text-brand-gold-dark">
                        {loan.title}
                        <ChevronRight className="w-4 h-4 flex-shrink-0 text-brand-navy/30 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}

interface LoanPageProps {
  /** Route of this loan, as registered in loanDirectory */
  path: string;
  children?: ReactNode;
  eligibility?: readonly string[];
  documents?: readonly string[];
  /** Financial figures that are published in the product details rather than the directory. */
  terms?: { annualRate?: string; maximumAmount?: string; tenure?: string };
  alternativeRepayment?: string;
  /** Set false for reference pages that aren't loan products. */
  cta?: boolean;
}

const usesRateSchedule = new Set(['/loans/personal-loan', '/loans/home-loan', '/loans/education-loan', '/loans/vehicle-loan']);

function ScheduledLoan({ path, eligibility, documents, terms, alternativeRepayment }: LoanPageProps) {
  const { loan } = findLoan(path);
  const rates = usePublicInterestRates();
  const findStat = (...labels: string[]) => loan.stats?.find(stat => labels.includes(stat.label))?.value;
  const normalize = (value: string) => value.trim().toLowerCase().replace(/s$/, '');
  const annualRate = usesRateSchedule.has(path)
    ? rates?.loanRates?.find(row => normalize(row.type) === normalize(loan.title))?.rate || terms?.annualRate
    : terms?.annualRate ?? findStat('Interest Rate');
  const maximumAmount = terms?.maximumAmount ?? findStat('Loan Amount');
  const tenure = terms?.tenure ?? findStat('Tenure', 'Repayment Period', 'Renewal');

  return <>
    <LoanProductHighlights annualRate={annualRate} maximumAmount={maximumAmount} tenure={tenure} />
    <LoanApplicationSections product={loan.title} annualRate={annualRate} eligibility={eligibility} documents={documents} alternativeRepayment={alternativeRepayment} />
  </>;
}

export function LoanPage({ path, children, cta = true, eligibility, documents, terms, alternativeRepayment }: LoanPageProps) {
  const { group, loan } = findLoan(path);

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={loan.image}
        eyebrow={group.name}
        title={loan.title}
        description={loan.summary}
        parent={{ label: 'Loans', path: '/loans' }}
      />
      {cta ? <ScheduledLoan path={path} eligibility={eligibility} documents={documents} terms={terms} alternativeRepayment={alternativeRepayment} />
        : loan.stats && <LoanStats stats={loan.stats} />}
      {children}
      <RelatedPages
        heading={`More ${group.name}`}
        viewAllTo={`/loans?category=${group.slug}`}
        entries={group.loans.filter((entry) => entry.path !== path)}
      />
    </div>
  );
}
