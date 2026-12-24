import { Link } from 'react-router-dom';
import headerBanner from '../../assets/headerbanner.jpg';
import { PageHero, SectionHeading } from '../components/common/PageHero';

export function InvestorGrievances() {
  return (
    <>
      <PageHero
        image={headerBanner}
        title="Investor Grievances"
        tagline="Support for members and shareholders"
        parent={{ label: 'Investor Info' }}
      />

      <section className="mx-auto max-w-5xl px-4 py-14 md:px-8 md:py-20">
        <SectionHeading title="Contact the bank’s grievance officer" className="mb-6" />
        <div className="space-y-4 rounded-sm border border-brand-navy/10 border-t-brand-gold bg-white p-6 text-slate-700 md:p-8">
          <p>For questions or complaints about membership, shares, or share certificates, contact the bank’s grievance officer. Include a brief description and a way for the bank to reach you.</p>
          <p>
            <a className="font-semibold text-brand-navy underline" href="mailto:secretary@gandhicub.com">secretary@gandhicub.com</a>
          </p>
          <p>
            <a className="text-brand-navy underline" href="https://gandhicub.com/contact_us">Bank’s published contact details</a>
          </p>
        </div>
        <p className="mt-6 text-slate-700">
          For complaints about banking services, see the <Link className="font-semibold text-brand-navy underline" to="/banking-ombudsman">Banking Ombudsman page</Link>.
        </p>
      </section>
    </>
  );
}
